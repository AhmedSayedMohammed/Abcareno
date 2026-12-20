---
name: technical-sound-designer
description: >-
  Guides professional Technical Sound Design for games: audio bus architecture (`AudioBusLayout`),
  middleware & RTPC/DSP design (Wwise/FMOD/Godot 4), physics-driven impulse and continuous-loop
  foley, anti-machine-gun randomization, dynamic mixing, LUFS loudness calibration, interactive
  music, voice pooling, and mobile audio optimization.
---

# Professional Technical Sound Designer

An engineering and acoustic playbook for building responsive, dynamic, performant, and broadcast-compliant **game audio systems**—bridging raw sound creation, middleware/engine logic, physics telemetry, and mobile optimization. *(Pairs with `godot-animator` for animation-frame foley sync, `2d-game-designer` & `game-script-writer` for environmental audio cues, and `godot-game-developer` for engine integration.)*

---

## 1. Core Competencies & Role

A **Technical Sound Designer (TSD)** sits between sound designers and gameplay/audio engineers:
- **Audio Systems Architecture**: Owning bus hierarchies, event/data-driven trigger schemas, RTPC/parameter pipelines, and voice virtualization rather than hardcoding raw playback in gameplay scripts.
- **Physics & Telemetry Coupling**: Translating velocity ($\Delta v$), impulse ($J = m \Delta v$), kinetic energy ($E_k = \frac{1}{2} m v^2$), surface material, and environmental zones into expressive, non-repetitive foley.
- **Real-Time DSP & Dynamic Mixing**: Balancing frequency carving, ducking, filters, and reverb zones against CPU/RAM budgets.
- **Profiling, Tooling & Pipeline Automation**: Building deterministic audio preprocessing tools, enforcing asset naming/loudness standards, and eliminating voice starvation or collision-repeat bugs.

---

## 2. Audio Bus Hierarchy, Routing & Naming

Never route all sounds directly to `Master`. Establish a clean hierarchical `AudioBusLayout` (or Wwise/FMOD bus tree) early in pre-production:

```text
Master (Safety Peak Limiter @ -1.0 dBTP)
├── Music (Adaptive stems, score, stingers)
├── Ambience (Wind, water beds, room tone — spatial/duckable)
├── SFX
│   ├── Foley (Footsteps, cloth, climb grip, landing)
│   ├── Physics (Impacts, wood/stone/iron hits, continuous scrape/roll/creak)
│   ├── WorldSFX (Gates, switches, wildlife, portals)
│   └── UISFX (Dry, bypasses world filters/reverb)
└── Voice (Dialogue, effort breaths/grunts — mix anchor, ducks Ambience/Music)
```

- **Logarithmic Volume Sliders**: Human hearing is logarithmic; always convert `0.0–1.0` UI slider values via `linear_to_db(clampf(slider, 0.0001, 1.0))` (and mute cleanly at `<= 0.001`).
- **Standardized Naming Conventions**: Prefix/suffix consistently across banks, events, and files (e.g., `sfx_phy_wood_hit_01..04.wav`, `sfx_loop_scrape_wood.wav`, `amb_meadow_wind_lp.ogg`, `mus_valley_theme_lp.ogg`).
- **Data-Driven Banks**: Expose sound arrays and base mix levels as Inspector `@export` resources/dictionaries or data tables so sound designers can swap/audition variations without code edits.

---

## 3. Physics-Driven Foley & Anti-Machine-Gun Engineering

Static one-shot playback on raw physics contacts causes "machine-gun" repetition, resting-contact spam, and master clipping.

### A. Impact & Impulse Detection ($\Delta v$)
- **Measure Velocity Change, Not Raw Overlap**: Cache `_prev_vel` and `_prev_ang_vel` each `_physics_process` tick and compute actual collision impulse:
  $$\Delta v = \|\mathbf{v}_{\text{now}} - (\mathbf{v}_{\text{prev}} + \mathbf{g}\,\Delta t)\|$$
  Only trigger impacts when `get_contact_count() > 0` (or `is_on_floor()`), `_air_time` / spawn grace has elapsed, and $\Delta v$ exceeds a clear threshold (`> 105–150 px/s`).
- **Scale Gain & Pitch by Energy/Mass**: Map impact impulse/kinetic energy monotonically into clamped gain (`clampf(base_db + ratio * span, min_db, max_db)`) and subtle pitch shifts (lighter objects slightly brighter pitch; heavier objects deeper).
- **Mandatory Guards**:
  1. **Spawn Grace (`0.35–0.55 s`)**: Suppress impacts while bodies settle at scene load.
  2. **Per-Body & Per-Category Cooldowns (`0.24–0.45 s` impacts, `60–190 ms` steps)**: Prevent multi-contact jitter bursts.
  3. **Concurrency Cap (`MAX_SAME_CATEGORY_VOICES = 2`)**: Never let 10 debris hits stack into clipping.

### B. Continuous Physics Loops (Scrape, Roll, Creak, Grind)
- **Seamless Loop Authoring**: Wrap boundaries with zero-crossing alignment and equal-power crossfades, and embed RIFF `smpl` loop chunks (or Godot `AudioStreamWAV.LOOP_FORWARD`) so loops never click or pop.
- **Per-Tick Target + Asymmetric Envelope**: Physics emitters call `set_loop_target(channel, intensity, pitch)` each frame (keeping the max intensity if multiple bodies share a channel). Inside `_physics_process(delta)`:
  - Smooth `gain` quickly on attack (`rate ≈ 14.0`), smoothly on release (`rate ≈ 9.0`), and reset `_loop_targets[channel] = 0.0` at the end of every tick so loops never get stuck playing.
  - Skip idle channels early (`if target <= 0.0 and gain <= 0.002 and not lp.playing: continue`) and stop players once faded out.

### C. Anti-Machine-Gun Randomization & Frame Sync
- **Non-Repeating Pool Selection**: Maintain `3–6+` variations per sound bank and track `_last_variant[sound_name]` so the exact same sample never plays twice in a row.
- **Micro-Modulation**: Jitter `pitch_scale` (`±6–10%`, e.g., `0.92–1.08`) and volume (`±1.5 dB`) per trigger.
- **Animation Contact Sync**: Trigger footsteps, climb pulls, and crouch cloth directly from discrete contact keyframes (e.g., `walk` frames `0, 4` or `climb` frames `0, 2`) rather than blind distance timers, and drive surface switching from ground/body tags (`wood`, `stone`, `iron`, `grass`, `water`).

---

## 4. Digital Signal Processing (DSP), Dynamic Mixing & Loudness

### Loudness & Headroom Targets
| Delivery Target | Integrated Loudness | Max True Peak | Typical Dynamic Range (LRA) |
| :--- | :--- | :--- | :--- |
| **PC / Console** | `-24` to `-20 LUFS` ($\pm 2$ LU) | `-1.0 dBTP` | `8–12 LU` |
| **Mobile / Portable Speakers** | `-18` to `-16 LUFS` | `-1.0 dBTP` | `5–8 LU` |
| **Dialogue / Effort Anchor** | `-23` to `-20 LUFS` (relative priority) | `-2.0 dBTP` | Consistent above bed |

- **Avoid "Volume as Emphasis"**: Fix muddy mixes via **frequency carving (EQ)** (high-pass unnecessary sub-80 Hz rumble off cloth/UI/birds, carve `250–500 Hz` boxiness, give impacts clear transient space) and **sidechain ducking** (`Voice` or heavy `Shatter` briefly ducking `Music`/`Ambience` by `2–4 dB`) instead of endlessly raising sliders.
- **Real-Time DSP vs. Pre-Baked**:
  - **Use Real-Time DSP** for gameplay-driven RTPCs (underwater low-pass filter sweep, line-of-sight wall occlusion cutoff, reverb zones, damage heartbeat filter).
  - **Pre-Bake Effects** into source assets for static character/material coloration (wood resonance, iron ring, room tail) to save mobile CPU.

---

## 5. Interactive Music & Spatial Soundscapes

- **Dual-Player Crossfading**: Alternate two `AudioStreamPlayer` nodes (`A`/`B`) with a `Tween` (`-80 dB` ↔ target dB) for seamless biome/menu transitions.
- **Phase-Locked Stems (`AudioStreamSynchronized` / Synced Players)**: Start equal-length music stems simultaneously so exploration, tension percussion, and puzzle resolution melodies crossfade in perfect beat sync.
- **Spatial Positioning & Culling**:
  - Use explicit attenuation curves (`Inverse Distance` / `max_distance`) on `AudioStreamPlayer2D`/`3D` world emitters, and pause/skip updates when beyond audible range.
  - Anchor diegetic ambient beds (`ambient_meadow`, gentle wind/bird chirps) `-20` to `-28 dB` below foreground gameplay cues so audio supports mood without fatiguing players.

---

## 6. Voice Pooling, Compression & Mobile Performance

- **Pre-Allocated Fixed Pools**: Instantiate `8–12` pooled `AudioStreamPlayer` voices at `_ready()` and cycle round-robin; never `new()` and `queue_free()` audio nodes on every collision or footstep.
- **Voice Stealing & Prioritization**: Prioritize player effort, critical puzzle locks, and close impacts over distant minor foley; throttle rapid repeats with `MIN_INTERVAL_MS`.
- **Format & Streaming Matrix (Godot 4 & Middleware)**:

| Asset Category | Format / Codec | Load Mode | Reason |
| :--- | :--- | :--- | :--- |
| **Short, Frequent SFX** (steps, hits, UI, clicks) | `WAV` (16-bit PCM) or `IMA-ADPCM` | RAM (Preloaded) | Zero seek latency, minimal CPU decode overhead under polyphony |
| **Continuous Short Loops** (scrape, roll, creak) | `WAV` (looped `smpl` / `LOOP_FORWARD`) | RAM | Sample-accurate loop points with zero MP3/Vorbis encoder padding |
| **Long Ambience & Music** (> 10 s stereo) | `OGG Vorbis` (or `MP3`) | Streaming (`loop = true`) | Saves megabytes of mobile RAM (e.g., vs. multi-MB uncompressed WAVs) |

- **Mix Rate & Buffer Latency**: Standardize `44100 Hz` (or `22050 Hz` for strict low-end mobile budgets) and tune output buffer size (`512–1024` frames) to eliminate crackling on Android devices.

---

## 7. Deterministic Tooling & QA Verification Checklist

### Offline Asset Pipeline
- Maintain reproducible generation/mastering scripts (sample rate consistency, DC-offset removal, `-1.0 dB` peak headroom, zero-crossing fades, seamless loop-boundary crossfades) rather than ad-hoc destructive manual edits.
- Track binary audio assets cleanly in Git/LFS and verify `.import` / loop metadata after batch updates.

### Audio Verification Runbook (Run After Every Audio or Physics Change)
1. **Zero Spawn Blast**: Load each scene and let physics settle `1.0 s` — verify `play_counts` has zero collision/impact/splash triggers at spawn.
2. **No Collision Machine-Gunning**: Slide/drop crates, boulders, and trunks — verify `impact`/`thud` respects cooldowns and continuous `scrape`/`roll`/`creak` ramps smoothly and decays to `0.0` upon stopping.
3. **Animation & Input Coverage**: Verify `walk`, `run`, `jump`, `land`, `climb`, `ledge_grab`, `ledge_mantle`, `crouch_cloth`, `crouch_slide`, and heavy `push` strain all emit distinct, non-stacking audio cues.
4. **Mute & Lifecycle Hygiene**: Confirm `set_muted(true)` silences one-shots, physics loops, ambient wind, AND music (`stream_paused = true`), and headless scene runs exit `0` with zero audio resource/stream errors.
5. **Mix & Headroom Audit**: Peak-check chaotic moments (boulder shatter + scream + sliding debris) to ensure `Master` stays below `-1.0 dBTP` with zero digital clipping.
