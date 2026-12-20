---
name: godot-game-developer
description: >-
  Guides professional Godot 4 game engineering, GDScript/C# architecture, physics simulation, collision layers,
  @tool editor workflows, audio pooling, Android/mobile export setup, and headless CLI verification. Use when
  building, debugging, optimizing, or exporting Godot 4 projects, scenes, scripts, or physics mechanics.
---

# Professional Godot 4 Game Developer

An engineering runbook for building clean, deterministic, editor-friendly, and mobile-ready games in **Godot 4**. *(See `godot-animator` for character rigging/locomotion and `2d-game-designer` for level metrics and game feel.)*

---

## 1. Scene Architecture & GDScript Engineering

- **Signal-Up, Call-Down**: Child nodes emit `signal` events (`died`, `shattered`, `player_reached`) upward; parent level managers connect signals and inject shared dependencies (`sfx`, config) down into children.
- **Editor-First `.tscn` Scenes**: Place level platforms, props, triggers, and portals as real nodes inside `.tscn` scenes with `@export` properties rather than spawning everything invisibly in code—designers should see and tweak every object directly in the 2D/3D viewport and Inspector.
- **`@tool` Live Preview Discipline**: Always guard runtime-only logic in `@tool` scripts so the editor stays fast and side-effect free:
  ```gdscript
  func _physics_process(delta: float) -> void:
  	if Engine.is_editor_hint():
  		return
  ```
- **Explicit Typing & Safe References**:
  - Avoid GDScript type-inference errors on dynamic `.get()` calls or cross-script `class_name` resolution during headless reloads: use `const MyScript = preload("res://scripts/...")` where reliable, or explicit type annotations (`var rb: RigidBody2D = body`, `var val: float = float(rb.get("density"))`).
  - Use groups (`add_to_group("player")`, `body.is_in_group("player")`) instead of brittle cross-file class checks in triggers.

---

## 2. Godot 4 Physics Discipline

### Clean Bitmask Collision Layers
Assign explicit bitmask layers and masks so players, static terrain, rigid bodies, and sensors never interfere unexpectedly:

Layer / Entity | `collision_layer` | `collision_mask` | Notes
:--- | :--- | :--- | :---
**Static World / Gates** | `1` (bit 0) | `0` | Platforms, walls, `AnimatableBody2D` gates
**Player (`CharacterBody2D`)** | `2` (bit 1) | `1 \| 4` (`5`) | Collides with terrain and pushable props
**Dynamic Props (`RigidBody2D`)** | `4` (bit 2) | `1 \| 2 \| 4` (`7`) | Crates, boulders, weights; raycast probes target mask `4`
**Sensors (`Area2D`)** | `0` | `2` or `4` | Portals/hazards mask `2`; weight switches mask `4`

### Reliable Solver & Interaction Rules
- **`CharacterBody2D` ↔ `RigidBody2D`**: Standing on a `RigidBody2D` (`normal.y < -0.5`) applies zero weight by default—explicitly apply `rb.apply_impulse(Vector2(0.0, player_mass * gravity * delta), contact_offset)` so levers and floating rafts react physically.
- **Moving Platforms & Gates**: Use `AnimatableBody2D` with `sync_to_physics = true` so physics velocity is transmitted accurately to resting bodies.
- **High-Speed Momentum & Breakables**: Set `continuous_cd = RigidBody2D.CCD_MODE_CAST_SHAPE` on fast spheres/projectiles, cache `prev_velocity = linear_velocity` in `_physics_process`, and read `prev_velocity` in `Area2D` sensors or `body_entered`—because Godot resolves the impact impulse *before* firing `body_entered`.
- **Framerate-Independent Damping**: Never write `vel *= 0.92` per tick; always use `vel *= exp(-drag * delta)`.
- **Smooth Camera & Safe Triggers**:
  - Update `Camera2D.position` inside `_physics_process` (not `_process`) to eliminate 1-frame physics jitter.
  - For mass-sensitive `Area2D` plates, track overlapping `RigidBody2D` nodes in an array and prune invalid references (`is_instance_valid(rb)`) every physics step instead of relying on an integer `_overlap_count` that can desync if a body is freed.

---

## 3. Audio & Runtime Resource Hygiene

- **Pooled SFX Voices**: Create a fixed round-robin pool of `8–12` `AudioStreamPlayer` nodes at startup so overlapping footsteps, impacts, and splashes never cut each other off.
- **Seamless Looping Ambience & Music**: Put background wind and music on dedicated `AudioStreamPlayer` channels (`loop_mode = AudioStreamWAV.LOOP_FORWARD` with boundary crossfades) and expose a single `set_muted(bool)` method that pauses ambient streams (`stream_paused = muted`) alongside gating SFX.
- **Deferred Physics Mutations**: Inside `body_entered` / collision callbacks, never mutate collider state directly—always use `col.set_deferred("disabled", true)` or `sensor.set_deferred("monitoring", false)`.
- **Clean Restarts**: Prefer `get_tree().reload_current_scene()` for `.tscn`-driven levels so every joint, rigid body, and timer resets deterministically.

---

## 4. Android & Mobile Production Setup

Configure `project.godot` early for smooth mobile performance and clean APK/AAB exports:

- **Renderer**: `rendering/renderer/rendering_method="gl_compatibility"` and `.mobile="gl_compatibility"`, with `textures/vram_compression/import_etc2_astc=true`.
- **Responsive Scaling**: `window/stretch/mode="canvas_items"`, `window/stretch/aspect="expand"`, and `window/handheld/orientation=0` (Landscape).
- **Touch Ergonomics**: Enable `pointing/emulate_touch_from_mouse=true` to test mobile touch buttons with a mouse during desktop development.
- **Export Requirements Checklist**:
  1. Matching Godot **Export Templates** installed (`Editor → Manage Export Templates`).
  2. **OpenJDK 17** + **Android SDK** paths configured in `Editor Settings → Export → Android`.
  3. **arm64-v8a** architecture enabled in the Android export preset.

---

## 5. Godot CLI Verification & Debugging Runbook

Always validate project integrity from the command line after editing scripts, scenes, or assets:

1. **Windows / Non-ASCII Path Rule**: In PowerShell, if the workspace root contains non-ASCII characters (e.g., Arabic folder names), pass a **relative `--path`** (e.g. `.\godot_project`) rather than a full absolute path, and use the `*_console.exe` Godot binary so stdout/stderr logs appear and daemon windows stay open.
2. **Import New or Updated Textures**:
   ```powershell
   & "<godot_console.exe>" --headless --path ".\<project_dir>" --import --quit
   ```
   Confirm every texture has both a `.import` sidecar and a compiled `.godot/imported/*.ctex` file.
3. **Headless Scene Smoke Test** (run on every `.tscn` level):
   ```powershell
   & "<godot_console.exe>" --headless --path ".\<project_dir>" res://scenes/level_1.tscn --quit-after 10
   ```
   Verify `EXIT=0` and zero `SCRIPT ERROR`, `Parse Error`, or missing resource warnings.
4. **Live Editor Control (`AGY Editor Bridge` plugin on `127.0.0.1:6060`)**:
   When the Godot Editor is open with `addons/agy_editor_bridge` enabled, inspect and edit scenes live (with Undo/Redo) or capture a 2D viewport screenshot using `addons/agy_editor_bridge/agy_godot.ps1`:
   - `status`, `tree`, `open`, `save`, `reload`, `create`, `update`, `delete`, `screenshot`, `play`, `stop`.
