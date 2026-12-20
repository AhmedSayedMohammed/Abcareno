// Five handcrafted physics puzzle levels for Abqareno
// Coordinate system: origin top-left, standard ground around y=600.

const LEVELS = [
  // =========================================================================
  // LEVEL 1: SEESAW & LEVERS (الميزان والروافع)
  // =========================================================================
  {
    id: 1,
    emoji: '⚖️',
    title: 'الميزان والروافع',
    hint: 'ادفع الصندوق الخشبي على الطرف الأيسر للميزان ليصنع لك منحدراً للصعود، ثم ضع الصندوق العلوي على الزر لفتح البوابة.',
    worldWidth: 1920,
    worldHeight: 820,
    spawn: { x: 130, y: 530 },
    gravityFlipEnabled: false,
    theme: {
      skyTop: '#24344d',
      skyBottom: '#4b6587',
      hillFar: '#314663',
      hillNear: '#233247',
      ground: '#1b2432',
      groundTop: '#3e5673',
      accent: '#f4a261'
    },
    platforms: [
      // Left main ground
      { x: 300, y: 690, w: 620, h: 180 },
      // Pit floor under seesaw
      { x: 760, y: 730, w: 340, h: 180 },
      // High right platform (top y = 440)
      { x: 1420, y: 620, w: 1000, h: 360 },
      // Left boundary wall
      { x: -30, y: 400, w: 60, h: 900 },
      // Right boundary wall
      { x: 1950, y: 400, w: 60, h: 900 }
    ],
    seesaws: [
      // Pivot at (760, 562), plank length 340, slightly tilted left so crate slides smoothly onto it
      { x: 760, y: 562, w: 340, h: 20, angle: -0.22, pivotRadius: 14 }
    ],
    crates: [
      // Crate 1 on left ground to weigh down left end of seesaw
      { x: 360, y: 550, w: 54, h: 54, kind: 'wood' },
      // Crate 2 on upper platform for pressure plate
      { x: 1120, y: 390, w: 54, h: 54, kind: 'wood' }
    ],
    switches: [
      { id: 'sw1', x: 1350, y: 434, w: 80, h: 12, orientation: 'floor', targetGate: 'gate1' }
    ],
    gates: [
      { id: 'gate1', x: 1560, y: 360, w: 26, h: 160, openOffsetY: -155 }
    ],
    portal: { x: 1730, y: 392, r: 34 }
  },

  // =========================================================================
  // LEVEL 2: PENDULUM & MOMENTUM (البندول والزخم)
  // =========================================================================
  {
    id: 2,
    emoji: '⛓️',
    title: 'البندول والزخم',
    hint: 'اسحب كرة البندول الحديدية للخلف (بمفتاح E) ثم اتركها لتحطيم حاجز الصناديق، وبعدها حرر الصخرة لتتدحرج فوق الزر.',
    worldWidth: 1960,
    worldHeight: 820,
    spawn: { x: 110, y: 530 },
    gravityFlipEnabled: false,
    theme: {
      skyTop: '#2d2542',
      skyBottom: '#5e4b75',
      hillFar: '#3d3359',
      hillNear: '#2b2340',
      ground: '#1d182b',
      groundTop: '#4e3f69',
      accent: '#e9c46a'
    },
    platforms: [
      // Main ground (top y = 600)
      { x: 980, y: 690, w: 2000, h: 180 },
      // Ceiling over the stacked barrier so player must smash through it
      { x: 700, y: 245, w: 180, h: 350 },
      // Elevated shelf for the rolling boulder (top y = 490)
      { x: 1050, y: 510, w: 170, h: 36 },
      // Ramp leading down from shelf to the pressure plate
      { x: 1245, y: 545, w: 230, h: 24, angle: 0.36 },
      // Small stopper curb on the right of the pressure plate so boulder stops on it
      { x: 1475, y: 575, w: 26, h: 50 },
      // Boundaries
      { x: -30, y: 400, w: 60, h: 900 },
      { x: 1990, y: 400, w: 60, h: 900 }
    ],
    pendulums: [
      // Anchor at (520, 210), bob at (520, 495)
      { anchorX: 520, anchorY: 210, length: 285, bobRadius: 34 }
    ],
    crates: [
      // Stacked fragile wooden barrier under the tunnel (x = 700)
      { x: 695, y: 576, w: 46, h: 46, kind: 'fragile' },
      { x: 695, y: 528, w: 46, h: 46, kind: 'fragile' },
      { x: 695, y: 480, w: 46, h: 46, kind: 'fragile' },
      { x: 695, y: 432, w: 46, h: 46, kind: 'fragile' },
      // Small stopper crate holding the boulder on the shelf
      { x: 1110, y: 466, w: 40, h: 40, kind: 'wood' }
    ],
    boulders: [
      // Heavy rolling boulder on the elevated shelf
      { x: 1035, y: 458, r: 30 }
    ],
    switches: [
      { id: 'sw2', x: 1410, y: 594, w: 84, h: 12, orientation: 'floor', targetGate: 'gate2' }
    ],
    gates: [
      { id: 'gate2', x: 1640, y: 510, w: 26, h: 180, openOffsetY: -175 }
    ],
    portal: { x: 1800, y: 552, r: 34 }
  },

  // =========================================================================
  // LEVEL 3: WATER & BUOYANCY (المياه والطفو)
  // =========================================================================
  {
    id: 3,
    emoji: '💧',
    title: 'المياه والطفو',
    hint: 'الصناديق الخشبية تطفو على الماء لتساعدك في العبور، أما المكعب الحديدي فيغوص ليضغط على الزر المغمور تحت الماء!',
    worldWidth: 1960,
    worldHeight: 840,
    spawn: { x: 110, y: 430 },
    gravityFlipEnabled: false,
    theme: {
      skyTop: '#193545',
      skyBottom: '#3c6e7a',
      hillFar: '#264f61',
      hillNear: '#1c3b4a',
      ground: '#162833',
      groundTop: '#3a6678',
      accent: '#2ec4b6'
    },
    platforms: [
      // Left dock (top y = 500)
      { x: 240, y: 670, w: 480, h: 340 },
      // Basin floor (top y = 740)
      { x: 860, y: 790, w: 820, h: 100 },
      // Underwater funnel slopes guiding sinking iron cube onto the switch at x=1090
      { x: 960, y: 710, w: 140, h: 20, angle: 0.38 },
      { x: 1215, y: 705, w: 140, h: 20, angle: -0.42 },
      // Right dock (top y = 500)
      { x: 1610, y: 670, w: 720, h: 340 },
      // Boundaries
      { x: -30, y: 400, w: 60, h: 900 },
      { x: 1990, y: 400, w: 60, h: 900 }
    ],
    waterZones: [
      // Water basin from x=480 to x=1250, surface y=520 to floor y=740
      { x: 480, y: 520, w: 770, h: 220 }
    ],
    crates: [
      // Two buoyant wooden crates on the left dock
      { x: 270, y: 462, w: 68, h: 48, kind: 'wood', buoyancy: 1.85 },
      { x: 380, y: 462, w: 68, h: 48, kind: 'wood', buoyancy: 1.85 },
      // Heavy iron cube on the right dock (sinks in water!)
      { x: 1380, y: 468, w: 48, h: 48, kind: 'iron', buoyancy: 0.25 }
    ],
    switches: [
      // Underwater switch at bottom of funnel
      { id: 'sw3', x: 1090, y: 734, w: 84, h: 12, orientation: 'floor', targetGate: 'gate3' }
    ],
    gates: [
      { id: 'gate3', x: 1610, y: 410, w: 26, h: 180, openOffsetY: -175 }
    ],
    portal: { x: 1790, y: 452, r: 34 }
  },

  // =========================================================================
  // LEVEL 4: PULLEY & COUNTERWEIGHTS (البكرة والأوزان)
  // =========================================================================
  {
    id: 4,
    emoji: '🏗️',
    title: 'البكرة والأوزان',
    hint: 'ضع المكعب الحديدي الثقيل على منصة البكرة اليسرى لترفع المنصة اليمنى، ثم اصعد إلى الجرف العلوي وافتح البوابة.',
    worldWidth: 1960,
    worldHeight: 820,
    spawn: { x: 100, y: 530 },
    gravityFlipEnabled: false,
    theme: {
      skyTop: '#272d3b',
      skyBottom: '#4b556b',
      hillFar: '#353e52',
      hillNear: '#262d3d',
      ground: '#1b202b',
      groundTop: '#4c5770',
      accent: '#f4a261'
    },
    platforms: [
      // Main ground (top y = 600)
      { x: 540, y: 690, w: 1120, h: 180 },
      // Mid-step platforms to climb up to Platform B when it is lifted
      { x: 745, y: 525, w: 115, h: 24 },
      { x: 745, y: 425, w: 115, h: 24 },
      // High right cliff (top y = 320)
      { x: 1520, y: 560, w: 920, h: 480 },
      // Overhead steel beam for pulleys
      { x: 745, y: 120, w: 540, h: 24 },
      // Boundaries
      { x: -30, y: 400, w: 60, h: 900 },
      { x: 1990, y: 400, w: 60, h: 900 }
    ],
    pulleys: [
      {
        id: 'pulley1',
        beamY: 132,
        leftX: 540,
        rightX: 950,
        platformW: 144,
        platformH: 22,
        minY: 330,
        maxY: 575,
        startLeftY: 485,
        startRightY: 495,
        ratio: 1.8
      }
    ],
    // Gentle ramp on the left so player can easily push the heavy iron crate onto the left pulley platform
    extraRamps: [
      { x: 345, y: 548, w: 280, h: 22, angle: -0.36 }
    ],
    crates: [
      // Heavy iron crate on left ground to push up the ramp onto Left Pulley Platform
      { x: 205, y: 560, w: 50, h: 50, kind: 'iron', pulleyWeight: 2.6 },
      // Wooden crate on the high right cliff for the pressure plate
      { x: 1210, y: 280, w: 50, h: 50, kind: 'wood', pulleyWeight: 1.2 }
    ],
    switches: [
      { id: 'sw4', x: 1410, y: 314, w: 82, h: 12, orientation: 'floor', targetGate: 'gate4' }
    ],
    gates: [
      { id: 'gate4', x: 1620, y: 230, w: 26, h: 180, openOffsetY: -175 }
    ],
    portal: { x: 1790, y: 272, r: 34 }
  },

  // =========================================================================
  // LEVEL 5: GRAVITY FLIP (انعكاس الجاذبية)
  // =========================================================================
  {
    id: 5,
    emoji: '🔄',
    title: 'انعكاس الجاذبية',
    hint: 'اضغط مفتاح (G) لعكس الجاذبية! تفادَ الأشواك بالسير على السقف، ثم ارفع الصندوق نحو الزر المثبت في السقف لفتح البوابة النهائية.',
    worldWidth: 1960,
    worldHeight: 820,
    spawn: { x: 110, y: 560 },
    gravityFlipEnabled: true,
    theme: {
      skyTop: '#1a1b3a',
      skyBottom: '#393266',
      hillFar: '#272452',
      hillNear: '#1e1b40',
      ground: '#14122b',
      groundTop: '#564c94',
      accent: '#a78bfa'
    },
    platforms: [
      // Floor (top y = 620)
      { x: 980, y: 710, w: 2000, h: 180 },
      // Ceiling (bottom y = 140)
      { x: 980, y: 70, w: 2000, h: 140 },
      // Guiding lip on ceiling next to switch so crate stays aligned
      { x: 1415, y: 168, w: 24, h: 56 },
      // Boundaries
      { x: -30, y: 400, w: 60, h: 900 },
      { x: 1990, y: 400, w: 60, h: 900 }
    ],
    spikes: [
      // Floor spikes — must flip to ceiling to pass!
      { x: 420, y: 620, w: 280, direction: 'up' },
      // Ceiling spikes — must flip back to floor to pass!
      { x: 860, y: 140, w: 240, direction: 'down' }
    ],
    crates: [
      // Wooden crate on floor; push under ceiling switch & press G!
      { x: 1210, y: 580, w: 54, h: 54, kind: 'wood' }
    ],
    switches: [
      // Upside-down ceiling switch!
      { id: 'sw5', x: 1340, y: 146, w: 92, h: 12, orientation: 'ceiling', targetGate: 'gate5' }
    ],
    gates: [
      // Full-height energy gate
      { id: 'gate5', x: 1560, y: 380, w: 26, h: 480, openOffsetY: -470 }
    ],
    portal: { x: 1760, y: 205, r: 36 }
  }
];
