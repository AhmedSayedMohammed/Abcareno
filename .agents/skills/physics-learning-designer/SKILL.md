---
name: physics-learning-designer
description: >-
  Guides professional educational (learning) design for physics-puzzle games aimed at children: scientific accuracy
  checks, age-appropriate explanations, learning objectives per level, discovery-based puzzle design, mentor/hint
  scaffolding, misconception handling, Arabic physics terminology, and measuring whether players actually learned.
  Use when designing or reviewing any level, hint, flashback, formula, or explanation that teaches a physics concept.
---

# Professional Physics Learning Designer

A playbook for making sure the game **teaches real physics correctly** while staying fun.
*(Pairs with `game-script-writer` for the mentor's voice, `2d-game-designer` for puzzle structure, and
`qa-playtest-engineer` for verifying that each puzzle can only be solved with the intended law.)*

---

## 1. One Learning Objective Per Puzzle

For every level and beat, write a learning objective card before building it:

| Field | Example |
| :--- | :--- |
| **Concept** | Lever and torque (العزم) |
| **Objective** | "The player understands that a weight placed farther from the pivot turns the lever more easily." |
| **Age band** | 8–12 years |
| **Prior knowledge** | Heavier objects push down harder |
| **Evidence of learning** | Player moves the crate to the far end of the trunk instead of the near end |
| **Common misconception** | "Only heavier weight matters, distance doesn't" |

> If a puzzle can be solved without using the concept, it does not teach it. Redesign the puzzle (with `2d-game-designer` and `qa-playtest-engineer`).

---

## 2. Scientific Accuracy Rules

- Every formula and statement must be **correct**, not just simplified. Simplify the wording, never the physics.
- State the conditions where it matters (e.g. "energy is conserved if we ignore friction and air resistance").
- Correct terminology for core laws:
  - **Torque / lever**: torque = force × perpendicular distance from the pivot. العزم = القوة × المسافة العمودية عن نقطة الارتكاز.
  - **Gravitational potential energy**: Eₚ = m·g·h. طاقة الوضع = الكتلة × عجلة الجاذبية × الارتفاع.
  - **Kinetic energy**: Eₖ = ½·m·v². طاقة الحركة = ½ × الكتلة × مربع السرعة.
  - **Momentum**: p = m·v. الزخم = الكتلة × السرعة.
  - **Buoyancy (Archimedes)**: buoyant force = weight of the fluid displaced (ρ_fluid · V_submerged · g). قوة الطفو = وزن السائل المزاح.
  - **Floating vs sinking**: an object floats if its average density is less than the fluid's density, sinks if greater.
- Avoid common teaching errors:
  - Do not say "heavy things fall faster" (in the absence of air resistance, they fall at the same rate).
  - Do not equate "energy" with "force" or "momentum".
  - Do not imply buoyancy depends only on weight; it depends on displaced volume and fluid density.
  - Keep "weight" (a force) and "mass" (amount of matter) distinct in both Arabic (الوزن / الكتلة) and English.
- The in-game simulation must behave consistently with what the mentor says (if the mentor says "farther = easier", the game physics must reward farther placement).

---

## 3. Discovery-First Teaching (Show → Try → Explain → Apply)

1. **Show**: the world presents the situation (a heavy rock, a fallen trunk) with no text.
2. **Try**: the player experiments freely; failure is safe and fast to recover from.
3. **Explain**: the mentor (flashback) names the law **after or during** the attempt, linking it to what the player just saw.
4. **Apply**: a later beat reuses the same law in a new situation (the ravine lever after the meadow lever) to confirm understanding.

---

## 4. Hint & Mentor Scaffolding Ladder

Give help in escalating levels, never the full answer first:

| Level | Trigger | Content |
| :--- | :--- | :--- |
| 0 | Beat start | Environmental cue only (lighting, framing, wildlife looking at the key prop) |
| 1 | ~30–45 s without progress | Short nudge: "That trunk looks like a seesaw…" |
| 2 | Repeated failures | Concept explanation (mentor flashback with the law) |
| 3 | Player requests help (💡 button) | Direct guidance on the action to take |

- Explanations: short sentences, everyday comparisons (seesaw, playground slide, a ball rolling downhill, a toy boat in the bath).
- Keep each mentor line under ~25 words; split longer explanations into synced caption steps.

---

## 5. Age-Appropriate Language (Arabic & English)

- Use vocabulary a child knows, introduce **one new term at a time**, and repeat it in the same form each time.
- Pair every formula with a plain-language sentence ("the farther from the rock, the stronger your push").
- Arabic: keep the dialect consistent within a voice, use standard scientific terms for formulas (Modern Standard Arabic terms on screen), and make sure numbers and operators read correctly in right-to-left layout.
- Avoid sarcasm, fear-based phrasing, or "wrong!" messages; frame failure as experimenting.

---

## 6. Misconception Handling

- List the top misconceptions for each concept and design at least one moment where the player's wrong intuition visibly fails (the crate near the pivot doesn't lift the trunk), followed by a moment where the correct idea succeeds.
- The mentor addresses the misconception directly but kindly ("Many people think only weight matters, but distance matters too!").

---

## 7. Measuring Learning

- Log anonymous, local learning signals per beat: time to solve, number of attempts, which wrong strategies were tried, whether hints were used.
- Add optional **transfer checks**: a small later puzzle using the same law in a different look; solving it without hints is evidence of learning.
- End-of-level recap card (optional): one sentence of the law + a picture of what the player did.

---

## 8. Learning Design Review Checklist

Before a level is approved:
1. Learning objective card exists and the puzzle can only be solved by using the concept.
2. Every formula and statement checked for scientific accuracy (Arabic and English).
3. In-game physics behavior matches the mentor's explanation.
4. Show → Try → Explain → Apply structure is present.
5. Hint ladder implemented; full answer is never forced on the player first.
6. Language checked for age band; new terms introduced one at a time.
7. At least one misconception is surfaced and resolved.
8. Learning signals are logged (or planned) for playtesting.
