---
name: 2d-game-designer
description: >-
  Guides professional 2D game design, level architecture, physics puzzle balancing, player metrics, visual hierarchy,
  onboarding, pacing, and game feel. Use when designing, structuring, balancing, or auditing 2D platformers,
  physics-puzzle levels, player movement envelopes, input ergonomics, or scene readability.
---

# Professional 2D Game Designer

A structured playbook for designing crisp, readable, physically honest, and satisfying 2D games (inspired by *Planet of Lana*, *Inside*, *Limbo*, and *Celeste*).

---

## 1. Metric-First Level Engineering

Never place platforms, gaps, or puzzle obstacles by guesswork. Compute the player's exact physical movement envelope first and build geometry strictly inside those bounds:

Metric | Formula / Rule | Design Margin
:--- | :--- | :---
**Max Jump Height** | $H_{\max} = \dfrac{v_{\text{jump}}^2}{2g}$ | Keep required jumps **$\le 80\%$** of $H_{\max}$; make unbypassable walls/ledges **$\ge 125\%$** of $H_{\max}$
**Max Horizontal Reach** | $D_{\max} = v_{\text{run}} \cdot \dfrac{2 v_{\text{jump}}}{g}$ | Keep standard gaps **$\le 75\%$** of $D_{\max}$ so jumps feel fair, not pixel-perfect
**Safe Landing Width** | Minimum platform width | **$\ge 2.5\times$** player collider width for comfortable landings
**Weight & Push Speed** | $v_{\text{push}} \propto \dfrac{1}{m + m_0}$ | Light objects push briskly; heavy iron/stone objects slow the player noticeably and justify puzzle effort

- **Water / Fluid Cap**: In water, cap surface hop height far below shoreline/exit ledge heights so buoyant rafts or submerged mechanisms remain strictly necessary.

---

## 2. Pacing & Puzzle Structure (Introduce → Develop → Twist → Payoff)

Design levels as clean, readable lessons rather than cluttered obstacle courses:

1. **Introduce (Safe Zone)**: Present **one core mechanic or law of physics** per early level in a zero-penalty setup where the player immediately sees cause and effect (e.g., a single crate + lever, or a buoyant raft + sinking iron weight).
2. **Develop**: Require applying the same law with a small constraint (e.g., maximizing torque arm distance $\tau = F \times d$, or freeing a rolling mass down a slope to build momentum $p = mv$).
3. **Twist**: Combine two known mechanics only after both are mastered individually.
4. **Payoff**: Reward the solution with an unmistakable, satisfying physical outcome (shattering a barricade, opening a heavy gate, lighting an exit portal).

> **Zero Filler Rule**: Every platform, crate, switch, and prop must be strictly necessary to solve or frame the level. If an obstacle can be jumped over or ignored without engaging the puzzle, remove it or raise the physical barrier.

---

## 3. Visual Hierarchy & Silent Signifiers

Players should understand what is solid, what is interactive, and where to go within **1 second**—without reading tutorials:

- **Three-Plane Separation**:
  1. **Background Plane**: Soft contrast, atmospheric haze, slow parallax (`0.10–0.35×`), warm sky/god-rays—never competes with foreground silhouettes.
  2. **Playable Midground Plane**: Crisp contrast, distinct walkable top rims (sunlit grass/stone edge), clear interactive props.
  3. **Foreground Plane**: Subtle dark vignette/silhouettes at the screen edges (`0.6–0.7×` parallax) that frame depth without obstructing the player or controls.
- **Honest Material Language**:
  - **Wood / Cedar** (warm grain, slats, moss): lighter, floats in water, breakable when cracked/reinforced.
  - **Cast Iron / Granite** (dark cool slate, rivets, etched marks): heavy, sinks in water, depresses high-mass plates, generates high momentum.
  - **Conduits & Thresholds**: Connect switches visually to their gates (dashed wire/conduit lines) and paint distance/balance ticks on levers so physics rules read visually.

---

## 4. Game Feel, Audio & Input Ergonomics

- **Forgiving Platformer Timing**:
  - **Coyote Time**: `100–120 ms` grace window after stepping off a ledge.
  - **Jump Buffering**: `120–140 ms` pre-land input buffer so jumps never feel dropped.
  - **Variable / Responsive Inertia**: Crisp grounded stop, moderate mid-air steering, and proportional deceleration when pushing heavy bodies.
- **Tactile Impact Juice**: Pair physical events with grounded camera shake (e.g., `150–220 ms` on barricade shatter), dust bursts at feet, and splash droplets scaled by entry speed.
- **Cohesive Soundscape**:
  - Prefer organic material Foley (grass/earth footsteps, wood/iron scrapes, bubbly splashes, damped thuds) over harsh pure-sine arcade beeps.
  - Anchor the scene with a **low-volume ambient bed** (gentle meadow wind + calm, sparse background music around `-14` to `-22 dB`) and ensure a single mute toggle silences SFX, ambience, and music together.
- **Mobile / Touch Ergonomics**: Place directional buttons in the bottom-left thumb zone and jump/primary action in the bottom-right thumb zone; eliminate redundant action buttons whenever context-sensitive interaction (like walking into an object to push it with both hands) is cleaner.

---

## 5. Professional Design Audit & Anti-Softlock Checklist

Before signing off on any 2D level or mechanic, audit against every failure mode below:

1. **Zero Soft-Locks**: Can a key crate, boulder, or weight fall into an unreachable pit or get wedged past a one-way ledge? If yes, add curbs/funnels, make the hazard non-trapping, or provide an instant one-tap restart (`< 1 s`).
2. **Zero Cheese / Bypasses**: Verify every puzzle gate has an overhead ceiling or cliff taller than $1.25 \times H_{\max}$, and test whether small props can falsely trigger heavy switches (enforce `total_mass >= required_mass`).
3. **Zero Blind Jumps**: Ensure the camera lead and level framing always show landing platforms, hazards, and water surfaces before the player commits to a jump.
4. **Immediate Goal Sightline**: Keep the exit or intermediate objective visually clear through warm lighting, landmarks, or leading terrain lines.
5. **Fast Iteration Loop**: Keep restart/death recovery under `0.6–1.0 s` so experimentation feels playful rather than punishing.
