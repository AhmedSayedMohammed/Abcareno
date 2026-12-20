---
name: 2d-art-director
description: >-
  Guides professional 2D art direction for cinematic painterly platformers (Planet of Lana, Inside, Limbo, Ori):
  art bible creation, color scripts, palette and value control, lighting direction, character/prop scale, parallax
  layer planning, AI image-generation prompt consistency, sprite sheet standards, and visual QA in Godot 4. Use when
  creating, generating, reviewing, or integrating any character, prop, background, or environment art.
---

# Professional 2D Art Director

A playbook for making every character, prop and background look like it belongs to **one hand-crafted world**.
*(Pairs with `godot-animator` for sprite sheets and rigs, `2d-game-designer` for readability, and
`godot-game-developer` for import settings and layering.)*

---

## 1. The Art Bible (Single Source of Truth)

Create and maintain `docs/art_bible.md` before generating new assets. It must define:

| Section | Contents |
| :--- | :--- |
| **Style statement** | One paragraph (e.g. "hand-painted gouache storybook, soft brush edges, warm golden-hour light, gentle outlines, no hard vector shapes, no 3D render look"). |
| **Master palette** | 12–20 named swatches with hex codes: sky, far hills, mid foliage, playable ground, rock, wood, iron, water, character skin/clothing, UI accents. |
| **Value ranges** | Background `20–45%` contrast, playable midground `60–85%`, foreground silhouettes darkest. |
| **Light direction** | One fixed key-light direction and time of day per level (e.g. "sun upper-left, warm rim on right edges"). |
| **Scale chart** | Player height in px, and the size of every prop relative to the player (crate ≈ `0.8×` player height, boulder ≈ `1.1×`, etc.). |
| **Line & edge rules** | Outline weight and color (darker local color, never pure black), edge softness per depth layer. |
| **Material language** | How wood, stone, iron, water, moss and cloth are painted, so material reads as physics (wood light/warm, iron dark/cool). |
| **Do / Don't sheet** | Side-by-side examples of on-style vs off-style assets. |

---

## 2. Color Script & Level Mood

- Plan a **color script** for every level: a row of small thumbnails showing how palette and light change beat by beat (calm green meadow → shaded root tunnel → golden overlook → dusky ravine → glowing portal).
- Each level gets a **dominant hue**, a **secondary hue**, and **one accent** reserved for interactive or goal elements (e.g. warm amber for checkpoints and the portal).
- Interactive props must never share the exact color/value of the ground behind them.

---

## 3. Depth Layering & Parallax Plan

| Layer | Parallax | Contrast / Saturation | Purpose |
| :--- | :--- | :--- | :--- |
| Sky | `0.0–0.05` | Lowest | Time of day, mood |
| Far background | `0.10–0.20` | Low, hazy, cooler | Scale, landmarks |
| Near background | `0.30–0.50` | Medium | Depth, framing |
| **Playable midground** | `1.0` | **Highest clarity** | Ground, props, characters |
| Foreground | `1.1–1.4` | Dark silhouettes, soft blur | Framing; must never hide the player or hazards |

- Apply **atmospheric perspective**: farther layers are lighter, bluer, lower contrast.
- The walkable top edge of the ground must always have a clear readable rim (grass lip, sunlit stone edge).

---

## 4. Character & Prop Consistency

- **Turnaround first**: for each character, lock a reference sheet (front, 3/4, side, key expressions) before generating animation frames.
- Every new frame or pose must match the reference in **proportions, costume, colors, line weight and lighting**.
- **Prop families**: all wooden props share grain style and color range; all stones share the same rock painting style.
- Characters must stay readable as a silhouette at gameplay zoom: test by filling the sprite black and checking the pose still reads.

---

## 5. AI Image Generation Standards

When generating art with an image model:
1. **Reusable prompt template**: start every prompt with the same locked style block from the art bible, then add the subject.
2. **Always include**: style, palette keywords, light direction, camera angle, scale cue, background requirement.
3. **Sprites/props**: flat solid chroma-key background (`#FF00FF` or `#00FF00`), no shadows on the background, no text, no borders, generous margin, consistent grid layout.
4. **Negative constraints**: "no 3D render, no photorealism, no harsh black outlines, no text, no watermark".
5. **Reference continuity**: when possible, supply the previous approved asset as a reference image.
6. **Review every output** against the art bible before importing; regenerate off-style results rather than fixing them in-engine.

---

## 6. Sprite & Texture Technical Standards (Godot 4)

- Consistent canvas size per character animation set (e.g. `256×256`), same foot anchor/baseline across all frames.
- Clean alpha: remove the chroma key and despill fringes; check for halos on light and dark backgrounds.
- Import filtering: painterly art usually uses linear filtering with mipmaps for scaled backgrounds; keep consistent across assets.
- Keep texture sizes powers-of-two friendly where practical, and watch total VRAM for mobile.
- Name files predictably: `character_action_frame.png`, `prop_material_variant.png`, `bg_level_layer.png`.

---

## 7. Readability Rules (Gameplay First)

- The player and every interactive prop must be identifiable within **1 second** at the gameplay zoom.
- Hazards (pits, water depth, breakable barriers) must be visually distinct from safe surfaces.
- Collision must match the painted art: if it looks solid, it is solid; if it looks walkable, the collider top matches the painted rim.
- Decoration (grass, leaves, birds) must never be mistaken for platforms or interactive objects.

---

## 8. Visual QA Review Checklist

Before an asset or level is approved:
1. Matches the style statement, palette and light direction.
2. Correct scale relative to the player per the scale chart.
3. Value separation: midground props stand out from the background.
4. No chroma halos, cut-off edges, or inconsistent outlines.
5. Silhouette test passes at gameplay zoom.
6. Painted surfaces line up with collision shapes.
7. Screenshot the level at gameplay zoom and compare against the color script.
