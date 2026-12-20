---
name: godot-animator
description: >-
  Guides 2D character animation, rigging, locomotion, physics-coupled poses, and sprite/cutout pipelines in Godot 4.
  Use when designing, rigging, or polishing walk/run/jump/push cycles, secondary motion, SpriteFrames, Skeleton2D,
  AnimationPlayer, AnimationTree state machines, or procedural cutout character rigs in Godot 4.
---

# Godot 4 2D Animator

A practical runbook for building fluid, physically grounded 2D animations in Godot 4 (suited for painterly physics-platformers inspired by *Planet of Lana*, *Ori*, and *Limbo*).

---

## 1. Choosing the Right Godot 4 Animation Architecture

Pick the simplest architecture that preserves smooth motion and art fidelity:

Architecture | Best When | Key Godot 4 Nodes / APIs | Watch Out For
:--- | :--- | :--- | :---
**`AnimatedSprite2D` + `SpriteFrames`** | Multi-frame hand-drawn/pixel sprite sheets with distinct poses (6–12 FPS+ per cycle) | `AnimatedSprite2D`, `SpriteFrames`, `flip_h`, `speed_scale` | Frame size/baseline mismatch causes jittery feet; scale `speed_scale` by `absf(velocity.x)`
**`Skeleton2D` + `Bone2D` + `Polygon2D`** | Deformable painted limbs, organic creatures, smooth 60 FPS keyframed bends | `Skeleton2D`, `Bone2D`, `Polygon2D` (weights), `AnimationPlayer` | Needs clean UV/bone weight painting and `IK` or rotation limits
**Cutout Hybrid Rig (`Node2D` / `_draw()`)** | Painted head/props + 60 FPS articulated limbs with zero-latency physics blending | `@tool`, `draw_set_transform_matrix()`, `draw_texture_rect()`, `lerpf()` | Keep joint proportions consistent; anchor transforms at feet
**`AnimationTree` State Machine** | Complex locomotion graphs with crossfades (`Idle ↔ Walk ↔ Push ↔ Jump ↔ Fall`) | `AnimationTree`, `AnimationNodeStateMachine`, `advance_expression` | Sync state parameters every `_physics_process`, not `_process`

---

## 2. Locomotion & Physics-Coupled Animation Rules

### Zero-Skating Distance-Driven Cycles
Never advance walk/run cycles solely by elapsed time (`_time`). Drive stride phase from real horizontal ground displacement so footsteps lock 1:1 to the floor:

```gdscript
if is_on_floor() and absf(velocity.x) > 8.0:
	_walk_dist += absf(velocity.x) * delta
	var stride := _walk_dist * STRIDE_FREQ # radians traveled
```

- When pushing a heavy crate slowly (`70 px/s`), the stride automatically slows down to match the ground speed instead of moonwalking.
- Add subtle vertical torso bob (`-absf(sin(stride)) * bob_amp`) peaking mid-passing and settling cleanly at foot-plant.

### Foot-Pivot Transforms (Never Sink or Float)
Anchor all `squash` (`Vector2`), `lean` (rotation), and horizontal facing flips (`scale.x = facing`) around the **foot contact point** (`foot_y`, bottom of the collider):

```gdscript
var foot_pivot := Vector2(0.0, FOOT_Y)
var xform := Transform2D(0.0, foot_pivot + Vector2(0.0, bob)) \
	* Transform2D(_lean_angle, Vector2.ZERO) \
	* Transform2D(0.0, Vector2(_squash.x * float(facing), _squash.y), 0.0, Vector2.ZERO) \
	* Transform2D(0.0, -foot_pivot)
```

- **Takeoff stretch**: `_squash = Vector2(0.86, 1.16)` when jumping.
- **Landing squash**: Scale intensity by pre-impact `absf(last_vy)`, e.g. `Vector2(1.0 + 0.22 * impact, 1.0 - 0.18 * impact)`, then recover smoothly with `_squash = _squash.lerp(Vector2.ONE, minf(1.0, delta * 13.0))`.

### Weight-Reactive Interaction Poses (Pushing / Bracing)
- **Eliminate contact flicker**: Combine `get_slide_collision()` with a short forward `PhysicsRayQueryParameters2D` probe (`~24 px` ahead at torso heights) so the push state stays locked smoothly as the `RigidBody2D` moves.
- **Blend smoothly**: Interpolate `_push_blend = lerpf(_push_blend, 1.0 if _is_pushing else 0.0, minf(1.0, delta * 12.0))` so arms raise smoothly from swinging to both palms pressing flat against the object.
- **Mass-driven posture & speed**:
  - Cap pushing speed inversely by target `mass`: `clampf(520.0 / (rb.mass + 1.4), 55.0, 235.0)`.
  - Lean torso deeper into heavy weights: `weight_lean = clampf(rb.mass * 0.045, 0.12, 0.28) * _push_blend`.

### Secondary Motion (Scarves, Hair, Capes, Backpacks)
- Drive trailing cloth/scarf segments with a short damped lag vector (`-velocity * lag + wind_sine`) or smooth angular sway (`sin(_time * 6.5 + _walk_dist * 0.1) * 0.14 - speed_ratio * 0.20`).
- Offset hair/hat/backpack bob by 1–2 frames (`sin(stride - 0.5)`) for natural follow-through.

---

## 3. Painted Sprite & Cutout Asset Pipeline

1. **Consistent Proportions & Baseline**: Normalize all frames of a character (Idle, Run, Jump, Push) to the same visual height (`SPRITE_TARGET_HEIGHT`) and anchor their bottom sole to the exact same `FOOT_Y` relative to the `CollisionShape2D`.
2. **Clean Alpha & Edge Despill**: When cutting sprites from a flat chroma-key background (`#FF00FF` or `#00FF00`), apply soft alpha feathering on boundary pixels **and despill** residual key-color channels (`R`/`B` or `G`) so painted outlines never show colored halos against sunlit backgrounds.
3. **Zero-Artifact Cutout Parts**: When extracting modular rig pieces (head, scarf tail, backpack) from a base painting, visually inspect each trimmed PNG to confirm no stray adjacent pixels remain before importing.
4. **Editor Preview (`@tool`)**: Gate physics simulation behind `if Engine.is_editor_hint(): return` so characters and animated props render live inside the Godot 2D Editor without running gameplay code.
5. **CLI Texture Import**: After adding or replacing PNG/JPG assets, run Godot's importer before testing scenes:
   ```powershell
   & "<godot_console.exe>" --headless --path "<project_dir>" --import --quit
   ```

---

## 4. Audio-Visual Sync (Animation Events)

Trigger Foley audio and particle bursts at exact biomechanical moments—never on arbitrary timers that drift out of sync with the feet:

Event | Trigger Condition | Visual + Audio Pairing
:--- | :--- | :---
**Footstep** | `int(floor(stride / PI))` changes while `is_on_floor()` | Randomized natural step variant (`-11 dB`, slight pitch jitter `0.90–1.12`) + 2 small heel dust puffs
**Jump Takeoff** | Jump impulse fires (`_coyote_timer > 0`) | Takeoff stretch + 5 ground dust puffs + soft cloth/grass rustle
**Landing Impact** | `!_was_on_floor` transitions to `is_on_floor()` (`_last_vy > 130`) | Squash scaled by `_last_vy` + radial dust burst + earthy thud scaled in volume by `_last_vy`
**Push Scrape** | `_is_pushing` and `absf(pushed_body.linear_velocity.x) > 15` (throttled `~0.24 s`) | Foot traction dust puffs + material-matched scrape (`wood` vs `iron`/`stone` by `density`)

*(In `AnimationPlayer`-driven rigs, call these via Method Call Tracks keyed directly on the foot-contact frames.)*

---

## 5. Verification Checklist

Before finishing any Godot 4 animation change, verify all of the following:

1. **Asset Import**: Confirm `.import` sidecars and `.godot/imported/*.ctex` cache files exist for every new sprite or cutout texture.
2. **Headless Scene Boot**: Run each affected scene headlessly and confirm `EXIT=0` with zero script, resource, or null-texture errors:
   ```powershell
   & "<godot_console.exe>" --headless --path "<project_dir>" res://scenes/<level>.tscn --quit-after 10
   ```
3. **Visual & Physical Sanity**:
   - Feet rest flush on the top edge of floor colliders (no floating or sinking).
   - Walk stride matches ground speed with zero foot skating at both full speed and slow heavy-push speed.
   - Facing flip (`+1` / `-1`) mirrors rig, scarf, and arm reach cleanly without clipping into pushed bodies.
   - Idle → Walk → Push → Jump → Land transitions are smooth with no single-frame pose popping.
