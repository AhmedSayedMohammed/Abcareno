---
name: qa-playtest-engineer
description: >-
  Guides professional QA and automated playtesting for 2D physics-puzzle platformers in Godot 4: permanent headless
  regression suites, soft-lock and bypass detection, scripted input bots, physics determinism, sightline checks,
  bug reporting, and release sign-off. Use when testing levels, verifying a fix, auditing a scene for soft-locks or
  cheese routes, or setting up continuous automated tests.
---

# Professional QA & Playtest Engineer (Godot 4)

A playbook for proving a 2D physics game works, **every level, after every change**, without relying on manual replays.
*(Pairs with `2d-game-designer` for player metrics, `godot-game-developer` for engine architecture, and
`physics-learning-designer` for checking that each puzzle teaches its law.)*

---

## 1. Core Principle: Tests Are Permanent Assets

- **Never write a throwaway test and delete it.** Every scenario that once found a bug (a wedge soft-lock, an unreachable vine, a crate snagging on a trunk) becomes a permanent regression test.
- Keep tests in `res://tests/` and exclude that folder from export presets (`exclude_filter="tests/*"`) so tests never ship in the APK.
- One test file per level (`test_level_1.gd`, `test_level_2.gd`, …) plus shared suites (`test_player_movement.gd`, `test_audio.gd`, `test_flashback.gd`).

---

## 2. Framework & Headless Execution

| Option | When to use |
| :--- | :--- |
| **GUT** (Godot Unit Test addon) | Mature, simple `extends GutTest` + `assert_*`, `await wait_physics_frames(n)`; runs headless via its command-line script. |
| **gdUnit4** | Richer scene runner (`scene_runner`) with simulated input and fluent assertions. |
| **Plain `SceneTree` script** | Zero-dependency fallback: `extends SceneTree`, `await physics_frame`, `quit(0 or 1)`. |

- Always run headless from the project root with a **relative** `--path` (important when the workspace path contains Arabic characters).
- The process **must exit non-zero on any failure** so scripts and CI can detect it.
- Print one machine-readable line per scenario: `SCENARIO_NAME ok=true|false key=value …`, then a final `ALL_OK=true|false`.

---

## 3. Scripted Input Bots (Simulating a Player)

Drive the player through the same input flags real controls use (e.g. `touch_left`, `touch_right`, `touch_up`, `touch_crouch`, `touch_jump_held`, `request_jump()`), never by teleporting the player through the puzzle.

- **Reset inputs** between every phase of a scenario.
- **Step by physics frames**, not wall-clock time (`60` frames ≈ `1 s`).
- **Teleporting rigid bodies for setup**: setting `global_position` on an unfrozen `RigidBody2D` is overwritten by the physics server. Freeze it, or set the transform with `PhysicsServer2D.body_set_state(rid, BODY_STATE_TRANSFORM, xform)`, and zero its velocities.
- Prefer **conditional bots** ("jump when on floor and within 42 px of the crate") over fixed frame timings, so tests survive small tuning changes.

---

## 4. The Mandatory Level Audit Matrix

Every puzzle beat needs **both** a positive and a negative test:

| Test type | Question | Example |
| :--- | :--- | :--- |
| **Solve path** | Can the intended solution be completed? | Crate on trunk → lever lifts → player reaches ridge |
| **No-bypass (anti-cheese)** | Is the puzzle impossible to skip without the mechanic? | Bare cliff stays unreachable without the step crate |
| **Soft-lock** | Can any prop or the player end up permanently stuck? | Player wedged between rock and crate can still jump or walk out |
| **Sightline** | When a hint or flashback fires, are the props it mentions on screen? | Crate, cliff and vines all within camera half-width |
| **Trigger wiring** | Do checkpoints, flashbacks, switches and portals fire exactly once and correctly? | Checkpoint activates, plays the right voice clip |
| **Recovery** | Do death, restart and checkpoint respawn work in under 1 s? | Fall into ravine → respawn at last cairn |

> A level is **not done** until every beat has a solve test and a no-bypass test, and there are zero soft-lock failures.

---

## 5. Soft-Lock Hunting Techniques

- **Wedge sweep**: drop the player at a grid of points around every pair of adjacent bodies (rock + crate, boulder + chock, trunk + terrain) and assert they can escape by jump **and** by walking within `2 s`.
- **Prop loss sweep**: push every movable prop in both directions until it stops; assert it never ends up in an unreachable pit or past a one-way ledge (or that restart is offered).
- **Animation-state watchdog**: fail if the player stays in an airborne animation (`jump_air` / `fall`) for more than `1.5 s` while their position barely changes.
- **Collision/visual drift check**: assert that `CollisionPolygon2D` points match the rendered terrain spline and that collision nodes have no stray offsets.

---

## 6. Physics Determinism & Flakiness

- Fix `physics_ticks_per_second` and keep tests frame-based so results repeat.
- Run each critical scenario **3 times**; if results differ, mark it **flaky** and investigate (sleeping bodies, contact jitter, frame-rate–dependent code).
- Never "fix" a flaky test by widening thresholds until it passes; find the physical cause first.

---

## 7. Smoke, Performance & Audio Checks

- **Smoke**: load every scene headless for `90` physics frames and fail on any script error.
- **Performance budget**: record average/max `_process` time and active node count; fail if a change regresses beyond an agreed budget (e.g. `+20%`).
- **Audio**: assert every referenced stream loads, voice plays on the correct bus, music ducks during dialogue, and no sound category exceeds its voice/rate limit.

---

## 8. Bug Report Standard

Every bug reported to the team includes:
1. **Title**: what breaks, where (`Level 1 Beat 1: player stuck in jump_air between FulcrumRock and WoodenCrate`).
2. **Exact repro**: scene, positions, inputs, frame counts (ideally a failing test).
3. **Expected vs actual**, with logged numbers (positions, rotations, flags).
4. **Severity**: Blocker (soft-lock/crash) › Major (bypass, wrong teaching) › Minor (visual/audio polish).
5. **Fix verification**: the test that now passes and stays in the suite.

---

## 9. Release Sign-Off Checklist

1. Full regression suite passes headless (`ALL_OK=true`, exit code `0`), run twice.
2. Every level: all solve, no-bypass, soft-lock, sightline and trigger tests green.
3. Smoke test passes for every scene; zero script errors or warnings introduced.
4. Performance and audio checks within budget.
5. A short human playtest on a real Android device (touch controls, readability, audio levels).
