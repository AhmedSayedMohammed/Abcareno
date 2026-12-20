---
name: game-script-writer
description: >-
  Guides professional game script writing, environmental storytelling, Kishōtenketsu level pacing,
  scene beat sheets, diegetic physics motivation, and minimalist bilingual copy (Arabic + English)
  for cinematic 2D physics-platformers like Planet of Lana, Inside, and Limbo.
---

# Professional Game Script & Narrative Designer

A structured playbook for writing emotionally resonant, visually readable, and tightly paced level scripts for **2D cinematic physics-platformers**. *(Pairs with `2d-game-designer` for jump/reach metrics, `godot-animator` for movement states, and `godot-game-developer` for Editor-first Godot 4 implementation.)*

---

## 1. Wordless & Environmental Storytelling (*Show, Don't Tell*)

Cinematic platformers communicate plot, danger, and player goals through the world itself rather than dialogue boxes:

- **Sightlines & Leading Geometry**: Shape hills, light shafts, and mossy arches so the eye naturally tracks from left (safe entry) toward distant landmarks or glowing goals.
- **Reactive Wildlife Cues**: Use perched songbirds taking flight when approached, rabbits bounding uphill toward hidden tunnels, or fluttering butterflies to draw attention toward ledges and footholds.
- **Light Progression**: Shift emotional tone across a long scene through subtle sky warmth, canopy shadows in tight rock/root tunnels, and golden shafts breaking over the final sanctuary.
- **Weathered History**: Every obstacle tells a story—a fallen oak resting across a mossy boulder, an overgrown stone terrace draped in forest vines, or a rotted timber dam holding back a hillside rockslide.

---

## 2. Pacing & The 4-Beat *Kishōtenketsu* Arc

Structure multi-challenge scenes around the classical **4-beat arc** combined with a **60/40 Tension-to-Breather Rhythm** (open scenic meadows between tight mechanical puzzles):

1. **Beat 1 — *Ki* (Introduction / Safe Awakening)**: Establish the hero, core physics law, and calm tone in a low-risk natural hollow (e.g., an oak lever over a boulder).
2. **Breather Transition**: A sunlit slope or meadow crest giving the camera room to widen, wildlife to react, and movement rhythm to flow.
3. **Beat 2 / 3 — *Shō* (Development & Skill Layering)**: Introduce constrained spatial tests—momentum slides under low roots, climbing stepped crates and hanging vines—rewarded with **diegetic checkpoints** (stone trail cairns).
4. **Beat 4 — *Ten* (Twist / Escalation)**: Raise kinetic stakes with chain-reaction physics (freeing a chocked hillside boulder to smash a reinforced barricade).
5. **Beat 5 — *Ketsu* (Mastery Callback & Payoff)**: Revisit the opening law under grander stakes (a deep ravine balance bridge) culminating at the illuminated exit sanctuary.

> **60/40 Rule**: Never stack back-to-back puzzles with zero breathing room. Follow every intense physics or climbing beat with `300–500 px` of natural traversal or scenic payoff.

---

## 3. Standardized Scene Script & Beat Sheet Template

Draft every long scene as a structured beat sheet before placing Godot nodes:

| Beat | World X Span | Story / Visual Beat | Physics Law / Mechanic | Camera & Audio Cue | Checkpoint |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. *Ki*** | `x0 – x1` | Setting mood & goal landmark | Single foundational law | Base zoom + ambient wind | Start spawn |
| **2. Transition** | `x1 – x2` | Descent / low shelter | Momentum slide / crouch | Lean-in zoom + cloth/slide SFX | **Cairn #1** |
| **3. *Shō*** | `x2 – x3` | Vertical barrier & nature aids | Push step + mantle + vine climb | Smooth Y glide + grip effort | **Cairn #2** |
| **4. *Ten*** | `x3 – x4` | Overlook ridge → kinetic payoff | Potential → momentum shatter | Wide chase zoom + shake | — |
| **5. *Ketsu*** | `x4 – x5` | Ravine callback → sanctuary | Lever mastery finale | Creak loop → `win` chime | Portal |

---

## 4. Diegetic Physics Motivation & Zero-Filler Rule

Every interactive prop must make physical and ecological sense in the setting:
- **No floating arcade blocks**: A heavy obstacle is a weathered oak trunk, mossy granite boulder, supply crate, or timber dam—never an unexplained floating box.
- **No unmotivated tunnels**: A crouch passage exists because giant roots or fallen stone formed a low overhang (`~40–44 px` clearance).
- **Zero Bypass Integrity**: Any barrier meant to be solved via momentum or torque must pair with overhangs (`DamOverhang`) or cliffs taller than $1.25 \times H_{\max}$ so players experience the intended physical breakthrough.

---

## 5. Minimalist Bilingual Micro-Copy (Arabic + English)

When HUD titles or subtle contextual hints are shown:
- **Concise 1-Line Whispers (`<= 14` words)**: State the physical intuition or dramatic stakes cleanly without spoiling button inputs unnecessarily.
- **Consistent Tone**: Poetic, clear, child-friendly adventure voice (e.g., `"حرر الصخرة الكبيرة بإبعاد السدادة الخشبية لتحطم السد القديم أسفل التل!"`).
- **Dynamic Beat Whispers**: Trigger calm HUD hint updates softly as the hero lights each stone cairn checkpoint so long journeys never dump 5 instructions at the start.

---

## 6. Cross-Discipline Handoff Checklist

Before handing a scene script to engineering/design:
1. Verify every vertical cliff, crouch gap, and lever gap fits the exact player envelope (`2d-game-designer`).
2. Confirm every animation state (`walk`, `run`, `push`, `crouch_slide`, `climb`, `ledge_mantle`) has room to play cleanly (`godot-animator`).
3. Ensure every checkpoint, trigger zone, rigid body, and terrain spline is authored as a real Inspector-editable `.tscn` node (`godot-game-developer`).
