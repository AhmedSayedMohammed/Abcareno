# عبقرينو

The active game is in `godot_abqareno/`. Run Godot commands there. The root HTML and JavaScript are separate.

- Godot 4.8, GDScript, Arabic UI. `scenes/boot.tscn` loads three levels in order.
- `scenes/level_1.tscn` covers levers and balance. Level 2 covers momentum and quarry machinery. Level 3 covers buoyancy, cargo and handlines.
- `scripts/main.gd` handles the HUD, checkpoints and completion. See `player.gd` for movement and animation, `mobile_hud.gd` for gestures, and `sfx_manager.gd` for audio.
- River puzzles use `river_reach.gd`, `water_zone.gd` and `handline.gd`.
- Run focused tests with `Godot_v4.8-stable_win64_console.exe --headless --fixed-fps 60 --script _test_mobile.gd`. Substitute the relevant `_test_*.gd` file.
- Android uses the runnable `Android` preset, SDK 36 and JDK 17. Prefer Remote Deploy for USB testing. Use an ASCII-only export path for Windows signing.
