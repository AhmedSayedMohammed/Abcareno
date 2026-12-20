// Main Game Engine & Physics Controller for Abqareno
(() => {
  const { Engine, World, Bodies, Body, Constraint, Query, Events, Vector } = Matter;

  // DOM Elements
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const levelNumEl = document.getElementById('level-num');
  const levelTitleEl = document.getElementById('level-title');
  const levelHintEl = document.getElementById('level-hint');
  const gravityHintEl = document.getElementById('gravity-control-hint');
  const startScreen = document.getElementById('start-screen');
  const winScreen = document.getElementById('win-screen');
  const winTitleEl = document.getElementById('win-title');
  const winDescEl = document.getElementById('win-desc');
  const levelSelectScreen = document.getElementById('level-select-screen');
  const levelGridEl = document.getElementById('level-grid');
  const toastEl = document.getElementById('toast');
  const muteIconEl = document.getElementById('mute-icon');

  // Input state
  const keys = {};
  let jumpBufferTimer = 0;
  let coyoteTimer = 0;
  let gravityCooldown = 0;
  let toastTimeout = null;

  // Game state
  let currentLevelIdx = 0;
  let gameStarted = false;
  let levelWon = false;
  let playerDead = false;
  let engine = null;
  let worldState = null;
  let lastTime = performance.now();
  let elapsedTime = 0;
  let viewWidth = window.innerWidth;
  let viewHeight = window.innerHeight;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewWidth = window.innerWidth;
    viewHeight = window.innerHeight;
    canvas.width = Math.floor(viewWidth * dpr);
    canvas.height = Math.floor(viewHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function showToast(msg, duration = 2000) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.add('hidden'), duration);
  }

  function spawnParticles(x, y, count, color, speed = 3.5, life = 0.6) {
    if (!worldState) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.85) * speed;
      worldState.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        r: 2.5 + Math.random() * 3.5,
        color,
        life,
        maxLife: life
      });
    }
  }

  function buildLevelGrid() {
    levelGridEl.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-card-btn' + (idx === currentLevelIdx ? ' current' : '');
      btn.innerHTML = `
        <span class="lvl-emoji">${lvl.emoji}</span>
        <div class="lvl-num">المرحلة ${lvl.id}</div>
        <div class="lvl-name">${lvl.title}</div>
      `;
      btn.addEventListener('click', () => {
        levelSelectScreen.classList.add('hidden');
        startScreen.classList.add('hidden');
        gameStarted = true;
        loadLevel(idx);
      });
      levelGridEl.appendChild(btn);
    });
  }

  function loadLevel(index) {
    currentLevelIdx = index;
    const level = LEVELS[index];
    levelWon = false;
    playerDead = false;
    jumpBufferTimer = 0;
    coyoteTimer = 0;
    gravityCooldown = 0;

    winScreen.classList.add('hidden');

    // Update HUD
    levelNumEl.textContent = `المرحلة ${level.id} / ${LEVELS.length}`;
    levelTitleEl.textContent = level.title;
    levelHintEl.textContent = level.hint;
    if (level.gravityFlipEnabled) {
      gravityHintEl.classList.remove('hidden');
    } else {
      gravityHintEl.classList.add('hidden');
    }

    // Create fresh Matter.js engine
    engine = Engine.create({
      gravity: { x: 0, y: 1.25, scale: 0.001 }
    });
    const world = engine.world;

    const platforms = [];
    const seesaws = [];
    const pendulums = [];
    const pulleys = [];
    const crates = [];
    const boulders = [];
    const switches = [];
    const gates = [];
    const waterZones = level.waterZones ? level.waterZones.map(w => ({ ...w })) : [];
    const spikes = level.spikes ? level.spikes.map(s => ({ ...s })) : [];

    // Static platforms & extra ramps
    const allStaticPlats = [
      ...(level.platforms || []),
      ...(level.extraRamps || [])
    ];
    for (const p of allStaticPlats) {
      const body = Bodies.rectangle(p.x, p.y, p.w, p.h, {
        isStatic: true,
        angle: p.angle || 0,
        friction: 0.65,
        restitution: 0.05,
        label: 'platform'
      });
      body.renderWidth = p.w;
      body.renderHeight = p.h;
      platforms.push(body);
      World.add(world, body);
    }

    // Seesaws
    for (const s of (level.seesaws || [])) {
      const plank = Bodies.rectangle(s.x, s.y, s.w, s.h, {
        angle: s.angle || 0,
        density: 0.0035,
        friction: 0.85,
        frictionAir: 0.03,
        restitution: 0.05,
        label: 'seesaw'
      });
      plank.renderWidth = s.w;
      plank.renderHeight = s.h;
      const pivot = Constraint.create({
        pointA: { x: s.x, y: s.y },
        bodyB: plank,
        pointB: { x: 0, y: 0 },
        stiffness: 1,
        length: 0
      });
      seesaws.push({ body: plank, pivotX: s.x, pivotY: s.y, constraint: pivot });
      World.add(world, [plank, pivot]);
    }

    // Pendulums
    for (const p of (level.pendulums || [])) {
      const bob = Bodies.circle(p.anchorX, p.anchorY + p.length, p.bobRadius, {
        density: 0.012,
        friction: 0.4,
        frictionAir: 0.004,
        restitution: 0.35,
        label: 'pendulumBob'
      });
      bob.grabbable = true;
      const rope = Constraint.create({
        pointA: { x: p.anchorX, y: p.anchorY },
        bodyB: bob,
        length: p.length,
        stiffness: 0.98
      });
      pendulums.push({ anchorX: p.anchorX, anchorY: p.anchorY, bob, rope });
      World.add(world, [bob, rope]);
    }

    // Pulleys (two linked platforms)
    for (const pl of (level.pulleys || [])) {
      const leftBody = Bodies.rectangle(pl.leftX, pl.startLeftY, pl.platformW, pl.platformH, {
        isStatic: true,
        friction: 0.85,
        label: 'pulleyPlatform'
      });
      leftBody.renderWidth = pl.platformW;
      leftBody.renderHeight = pl.platformH;

      const rightBody = Bodies.rectangle(pl.rightX, pl.startRightY, pl.platformW, pl.platformH, {
        isStatic: true,
        friction: 0.85,
        label: 'pulleyPlatform'
      });
      rightBody.renderWidth = pl.platformW;
      rightBody.renderHeight = pl.platformH;

      pulleys.push({
        ...pl,
        leftBody,
        rightBody,
        ratio: pl.ratio || 1.5
      });
      World.add(world, [leftBody, rightBody]);
    }

    // Crates
    for (const c of (level.crates || [])) {
      const isIron = c.kind === 'iron';
      const isFragile = c.kind === 'fragile';
      const crate = Bodies.rectangle(c.x, c.y, c.w, c.h, {
        density: isIron ? 0.0065 : isFragile ? 0.0014 : 0.0024,
        friction: isIron ? 0.45 : 0.55,
        frictionAir: 0.015,
        restitution: 0.05,
        label: isFragile ? 'fragileCrate' : 'crate'
      });
      crate.renderWidth = c.w;
      crate.renderHeight = c.h;
      crate.crateKind = c.kind || 'wood';
      crate.grabbable = true;
      crate.buoyancy = c.buoyancy !== undefined ? c.buoyancy : (isIron ? 0.25 : 1.7);
      crate.pulleyWeight = c.pulleyWeight !== undefined ? c.pulleyWeight : (isIron ? 2.6 : 1.2);
      crate.inWater = false;
      crates.push(crate);
      World.add(world, crate);
    }

    // Rolling Boulders
    for (const b of (level.boulders || [])) {
      const boulder = Bodies.circle(b.x, b.y, b.r, {
        density: 0.006,
        friction: 0.35,
        frictionAir: 0.006,
        restitution: 0.2,
        label: 'boulder'
      });
      boulder.grabbable = true;
      boulder.buoyancy = 0.3;
      boulder.pulleyWeight = 2.0;
      boulder.inWater = false;
      boulders.push(boulder);
      World.add(world, boulder);
    }

    // Gates
    for (const g of (level.gates || [])) {
      const gateBody = Bodies.rectangle(g.x, g.y, g.w, g.h, {
        isStatic: true,
        label: 'gate'
      });
      gateBody.renderWidth = g.w;
      gateBody.renderHeight = g.h;
      gates.push({
        id: g.id,
        body: gateBody,
        closedX: g.x,
        closedY: g.y,
        openOffsetY: g.openOffsetY,
        isOpen: false
      });
      World.add(world, gateBody);
    }

    // Switches
    for (const sw of (level.switches || [])) {
      switches.push({
        ...sw,
        pressed: false
      });
    }

    // Player
    const player = Bodies.rectangle(level.spawn.x, level.spawn.y, 28, 46, {
      chamfer: { radius: 10 },
      inertia: Infinity,
      friction: 0.02,
      frictionAir: 0.02,
      restitution: 0,
      density: 0.003,
      label: 'player'
    });
    player.buoyancy = 1.18;
    player.pulleyWeight = 1.0;
    player.inWater = false;
    World.add(world, player);

    // Collision listener for smashing fragile blocks with pendulum bob
    Events.on(engine, 'collisionStart', (event) => {
      for (const pair of event.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const isPendulumFragile =
          (a.label === 'pendulumBob' && b.label === 'fragileCrate') ||
          (b.label === 'pendulumBob' && a.label === 'fragileCrate');
        if (isPendulumFragile) {
          const bob = a.label === 'pendulumBob' ? a : b;
          const speed = Vector.magnitude(bob.velocity);
          if (speed > 4.2) {
            const crate = a.label === 'fragileCrate' ? a : b;
            // Smash fragile crate into splinters!
            spawnParticles(crate.position.x, crate.position.y, 14, '#e09f5a', 5.5, 0.7);
            SoundFX.impact(speed);
            World.remove(world, crate);
            const idxC = worldState.crates.indexOf(crate);
            if (idxC !== -1) worldState.crates.splice(idxC, 1);
          }
        }
      }
    });

    worldState = {
      level,
      player,
      platforms,
      seesaws,
      pendulums,
      pulleys,
      crates,
      boulders,
      switches,
      gates,
      waterZones,
      spikes,
      particles: [],
      camera: { x: 0, y: 0 },
      facing: 1,
      grounded: false,
      wasGrounded: false,
      gravityDir: 1,
      grabbedBody: null,
      grabConstraint: null
    };

    buildLevelGrid();
  }

  function releaseGrab() {
    if (!worldState || !worldState.grabConstraint) return;
    World.remove(engine.world, worldState.grabConstraint);
    worldState.grabConstraint = null;
    worldState.grabbedBody = null;
    SoundFX.release();
  }

  function tryGrab() {
    if (!worldState || playerDead || levelWon) return;
    if (worldState.grabConstraint) {
      releaseGrab();
      return;
    }

    const p = worldState.player.position;
    const candidates = [
      ...worldState.crates,
      ...worldState.boulders,
      ...worldState.pendulums.map(pn => pn.bob)
    ];

    let nearest = null;
    let bestDist = 86;
    for (const body of candidates) {
      const d = Vector.magnitude(Vector.sub(body.position, p));
      if (d < bestDist) {
        bestDist = d;
        nearest = body;
      }
    }

    if (nearest) {
      const dist = Math.max(42, Math.min(62, bestDist));
      const c = Constraint.create({
        bodyA: worldState.player,
        bodyB: nearest,
        length: dist,
        stiffness: 0.16,
        damping: 0.25
      });
      World.add(engine.world, c);
      worldState.grabConstraint = c;
      worldState.grabbedBody = nearest;
      SoundFX.grab();
    }
  }

  function triggerGravityFlip() {
    if (!worldState || !worldState.level.gravityFlipEnabled || playerDead || levelWon) return;
    if (gravityCooldown > 0) return;
    if (!worldState.grounded && coyoteTimer <= 0) {
      showToast('يمكنك عكس الجاذبية عند الوقوف على الأرض أو السقف!', 1500);
      return;
    }

    worldState.gravityDir *= -1;
    engine.gravity.y = 1.25 * worldState.gravityDir;
    gravityCooldown = 0.35;
    coyoteTimer = 0;
    worldState.grounded = false;

    // Slight nudge in new gravity direction so bodies detach cleanly
    Body.setVelocity(worldState.player, {
      x: worldState.player.velocity.x,
      y: worldState.gravityDir * 2.5
    });

    SoundFX.gravityFlip(worldState.gravityDir < 0);
    spawnParticles(
      worldState.player.position.x,
      worldState.player.position.y,
      16,
      '#a78bfa',
      4.5,
      0.65
    );
  }

  function killPlayer() {
    if (playerDead || levelWon) return;
    playerDead = true;
    releaseGrab();
    SoundFX.death();
    spawnParticles(worldState.player.position.x, worldState.player.position.y, 24, '#fb7185', 5.5, 0.75);
    setTimeout(() => {
      loadLevel(currentLevelIdx);
    }, 650);
  }

  function completeLevel() {
    if (levelWon || playerDead) return;
    levelWon = true;
    releaseGrab();
    SoundFX.win();
    spawnParticles(worldState.level.portal.x, worldState.level.portal.y, 32, '#fef08a', 6, 0.9);

    const isLast = currentLevelIdx >= LEVELS.length - 1;
    winTitleEl.textContent = isLast ? '🎉 مبروك يا علي! أنهيت جميع المراحل!' : 'أحسنت يا علي!';
    winDescEl.textContent = isLast
      ? 'لقد أتقنت جميع التحديات الفيزيائية في لعبة عبقرينو!'
      : `أكملت تحدي "${worldState.level.title}" بنجاح.`;
    document.getElementById('btn-next-level').textContent = isLast
      ? 'العب من البداية ↻'
      : 'المرحلة التالية ←';

    setTimeout(() => {
      winScreen.classList.remove('hidden');
    }, 450);
  }

  function checkGrounded() {
    const { player, gravityDir } = worldState;
    const footY = player.position.y + 24 * gravityDir;
    const footRegion = {
      min: { x: player.position.x - 11, y: footY - 4 },
      max: { x: player.position.x + 11, y: footY + 4 }
    };

    const solidBodies = [
      ...worldState.platforms,
      ...worldState.seesaws.map(s => s.body),
      ...worldState.pulleys.flatMap(p => [p.leftBody, p.rightBody]),
      ...worldState.crates,
      ...worldState.boulders,
      ...worldState.gates.map(g => g.body)
    ];

    const hits = Query.region(solidBodies, footRegion);
    return hits.length > 0;
  }

  function updateWaterPhysics() {
    const dynamicBodies = [worldState.player, ...worldState.crates, ...worldState.boulders];
    for (const wz of worldState.waterZones) {
      for (const body of dynamicBodies) {
        const b = body.bounds;
        const inX = b.max.x > wz.x && b.min.x < wz.x + wz.w;
        const inY = b.max.y > wz.y && b.min.y < wz.y + wz.h;
        if (inX && inY) {
          if (!body.inWater) {
            body.inWater = true;
            SoundFX.splash();
            spawnParticles(body.position.x, wz.y + 4, 10, '#ccfbf1', 3.2, 0.55);
          }

          const bodyH = Math.max(1, b.max.y - b.min.y);
          const submergedH = Math.min(b.max.y, wz.y + wz.h) - Math.max(b.min.y, wz.y);
          const subRatio = Math.max(0, Math.min(1, submergedH / bodyH));

          const buoy = body.buoyancy !== undefined ? body.buoyancy : 1.0;
          const upwardForce = -body.mass * engine.gravity.y * engine.gravity.scale * subRatio * buoy;
          Body.applyForce(body, body.position, { x: 0, y: upwardForce });

          // Water damping
          Body.setVelocity(body, {
            x: body.velocity.x * 0.94,
            y: body.velocity.y * 0.92
          });

          // Occasional bubbles for sinking iron cube
          if (buoy < 0.5 && Math.random() < 0.25) {
            worldState.particles.push({
              x: body.position.x + (Math.random() - 0.5) * 24,
              y: body.position.y - 10,
              vx: (Math.random() - 0.5) * 0.4,
              vy: -1.4 - Math.random() * 1.2,
              r: 2 + Math.random() * 2.5,
              color: 'rgba(204, 251, 241, 0.75)',
              life: 0.7,
              maxLife: 0.7
            });
          }
        } else if (body.inWater) {
          body.inWater = false;
        }
      }
    }
  }

  function updatePulleys() {
    const riders = [worldState.player, ...worldState.crates, ...worldState.boulders];
    for (const pl of worldState.pulleys) {
      let leftWeight = 0;
      let rightWeight = 0;
      const leftRiders = [];
      const rightRiders = [];

      for (const body of riders) {
        const w = body.pulleyWeight || 1.0;
        // Check if resting on Left Platform
        const lb = pl.leftBody.bounds;
        if (
          body.position.x > lb.min.x - 10 &&
          body.position.x < lb.max.x + 10 &&
          body.bounds.max.y >= lb.min.y - 12 &&
          body.bounds.max.y <= lb.min.y + 18
        ) {
          leftWeight += w;
          leftRiders.push(body);
        }

        // Check if resting on Right Platform
        const rb = pl.rightBody.bounds;
        if (
          body.position.x > rb.min.x - 10 &&
          body.position.x < rb.max.x + 10 &&
          body.bounds.max.y >= rb.min.y - 12 &&
          body.bounds.max.y <= rb.min.y + 18
        ) {
          rightWeight += w;
          rightRiders.push(body);
        }
      }

      // Compute desired leftY based on net weight difference
      const diff = leftWeight - rightWeight;
      let targetLeftY = pl.startLeftY;
      if (diff > 0.3) {
        targetLeftY = pl.maxY;
      } else if (diff < -0.3) {
        targetLeftY = pl.minY;
      }

      const curLeftY = pl.leftBody.position.y;
      const maxStep = 2.4;
      const deltaLeft = Math.max(-maxStep, Math.min(maxStep, targetLeftY - curLeftY));
      const newLeftY = curLeftY + deltaLeft;

      // Linked right platform moves opposite by ratio
      const displacement = newLeftY - pl.startLeftY;
      const newRightY = Math.max(pl.minY, Math.min(pl.maxY, pl.startRightY - displacement * pl.ratio));
      const deltaRight = newRightY - pl.rightBody.position.y;

      if (Math.abs(deltaLeft) > 0.01) {
        Body.setPosition(pl.leftBody, { x: pl.leftX, y: newLeftY });
        for (const r of leftRiders) {
          Body.setPosition(r, { x: r.position.x, y: r.position.y + deltaLeft });
        }
      }
      if (Math.abs(deltaRight) > 0.01) {
        Body.setPosition(pl.rightBody, { x: pl.rightX, y: newRightY });
        for (const r of rightRiders) {
          Body.setPosition(r, { x: r.position.x, y: r.position.y + deltaRight });
        }
      }
    }
  }

  function updateSwitchesAndGates() {
    const pressers = [worldState.player, ...worldState.crates, ...worldState.boulders];
    for (const sw of worldState.switches) {
      const region = sw.orientation === 'ceiling'
        ? { min: { x: sw.x - sw.w / 2, y: sw.y - 4 }, max: { x: sw.x + sw.w / 2, y: sw.y + 22 } }
        : { min: { x: sw.x - sw.w / 2, y: sw.y - 22 }, max: { x: sw.x + sw.w / 2, y: sw.y + 4 } };

      const hits = Query.region(pressers, region);
      const nowPressed = hits.length > 0;
      if (nowPressed && !sw.pressed) {
        SoundFX.switchOn();
      } else if (!nowPressed && sw.pressed) {
        SoundFX.switchOff();
      }
      sw.pressed = nowPressed;

      const gate = worldState.gates.find(g => g.id === sw.targetGate);
      if (gate) {
        gate.isOpen = sw.pressed;
      }
    }

    // Smoothly animate gates
    for (const g of worldState.gates) {
      const targetY = g.isOpen ? g.closedY + g.openOffsetY : g.closedY;
      const dy = targetY - g.body.position.y;
      if (Math.abs(dy) > 0.5) {
        const step = Math.sign(dy) * Math.min(Math.abs(dy), 4.5);
        Body.setPosition(g.body, { x: g.closedX, y: g.body.position.y + step });
      }
    }
  }

  function updateHazardsAndPortal() {
    const p = worldState.player;
    const pb = p.bounds;

    // Out of world bounds
    if (p.position.y > worldState.level.worldHeight + 120 || p.position.y < -200) {
      killPlayer();
      return;
    }

    // Spikes
    for (const sp of worldState.spikes) {
      const minY = sp.direction === 'up' ? sp.y - 18 : sp.y;
      const maxY = sp.direction === 'up' ? sp.y : sp.y + 18;
      if (pb.max.x > sp.x + 6 && pb.min.x < sp.x + sp.w - 6 && pb.max.y > minY && pb.min.y < maxY) {
        killPlayer();
        return;
      }
    }

    // Exit Portal
    const portal = worldState.level.portal;
    const dist = Vector.magnitude(Vector.sub(p.position, { x: portal.x, y: portal.y }));
    if (dist < portal.r + 18) {
      completeLevel();
    }
  }

  function updatePlayer(dt) {
    const { player, gravityDir } = worldState;

    worldState.wasGrounded = worldState.grounded;
    worldState.grounded = checkGrounded();

    if (worldState.grounded) {
      if (!worldState.wasGrounded && Math.abs(player.velocity.y) > 3.5) {
        SoundFX.land();
        spawnParticles(player.position.x, player.position.y + 22 * gravityDir, 5, '#cbd5e1', 2, 0.35);
      }
      coyoteTimer = 0.12;
    } else {
      coyoteTimer = Math.max(0, coyoteTimer - dt);
    }

    if (jumpBufferTimer > 0) {
      jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);
    }
    if (gravityCooldown > 0) {
      gravityCooldown = Math.max(0, gravityCooldown - dt);
    }

    // Horizontal movement
    const left = keys['ArrowLeft'] || keys['KeyA'];
    const right = keys['ArrowRight'] || keys['KeyD'];
    const moveDir = (right ? 1 : 0) - (left ? 1 : 0);

    const maxSpeed = worldState.grabbedBody ? 3.8 : 5.5;
    const accel = worldState.grounded ? 0.65 : 0.42;

    if (moveDir !== 0) {
      worldState.facing = moveDir;
      const targetVx = moveDir * maxSpeed;
      const newVx = player.velocity.x + (targetVx - player.velocity.x) * accel;
      Body.setVelocity(player, { x: newVx, y: player.velocity.y });
    } else {
      const damping = worldState.grounded ? 0.72 : 0.92;
      Body.setVelocity(player, { x: player.velocity.x * damping, y: player.velocity.y });
    }

    // Jump (works on ground, coyote time, or lightly while swimming at surface)
    const canJump = coyoteTimer > 0 || player.inWater;
    if (jumpBufferTimer > 0 && canJump) {
      const jumpPower = player.inWater ? 7.6 : 11.1;
      Body.setVelocity(player, {
        x: player.velocity.x,
        y: -jumpPower * gravityDir
      });
      coyoteTimer = 0;
      jumpBufferTimer = 0;
      worldState.grounded = false;
      SoundFX.jump();
      spawnParticles(player.position.x, player.position.y + 20 * gravityDir, 6, '#e2e8f0', 2.4, 0.4);
    }
  }

  function updateParticles(dt) {
    for (let i = worldState.particles.length - 1; i >= 0; i--) {
      const pt = worldState.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= dt;
      if (pt.life <= 0) {
        worldState.particles.splice(i, 1);
      }
    }
  }

  function updateCamera() {
    const { player, level, camera } = worldState;
    const targetX = player.position.x - viewWidth * 0.45;
    const targetY = player.position.y - viewHeight * 0.55;

    const maxCamX = Math.max(0, level.worldWidth - viewWidth);
    const maxCamY = Math.max(0, level.worldHeight - viewHeight);

    const clampedX = Math.max(0, Math.min(maxCamX, targetX));
    const clampedY = Math.max(0, Math.min(maxCamY, targetY));

    camera.x += (clampedX - camera.x) * 0.1;
    camera.y += (clampedY - camera.y) * 0.1;
  }

  function gameLoop(now) {
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    elapsedTime += dt;

    if (worldState) {
      if (gameStarted && !playerDead && !levelWon) {
        updatePlayer(dt);
        updateWaterPhysics();
        updatePulleys();
        Engine.update(engine, 1000 / 60);
        updateSwitchesAndGates();
        updateHazardsAndPortal();
      } else if (!gameStarted) {
        // Gentle idle physics on title screen
        Engine.update(engine, 1000 / 60);
      }
      updateParticles(dt);
      updateCamera();
      GameRenderer.render(ctx, viewWidth, viewHeight, worldState, elapsedTime);
    }

    requestAnimationFrame(gameLoop);
  }

  // Keyboard Events
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }

    const wasDown = keys[e.code];
    keys[e.code] = true;

    if (!gameStarted) {
      if (e.code === 'Space' || e.code === 'Enter') {
        startScreen.classList.add('hidden');
        gameStarted = true;
      }
      return;
    }

    if (!wasDown) {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        jumpBufferTimer = 0.14;
      } else if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        tryGrab();
      } else if (e.code === 'KeyG') {
        triggerGravityFlip();
      } else if (e.code === 'KeyR') {
        loadLevel(currentLevelIdx);
      } else if (e.code === 'KeyM') {
        const muted = SoundFX.toggleMute();
        muteIconEl.textContent = muted ? '🔇' : '🔊';
      } else if (e.code === 'KeyL') {
        levelSelectScreen.classList.toggle('hidden');
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      // Holding Shift grabs, releasing Shift lets go (great for pendulum!)
      if (worldState && worldState.grabConstraint) {
        releaseGrab();
      }
    }
  });

  // UI Button Handlers
  document.getElementById('btn-play').addEventListener('click', () => {
    startScreen.classList.add('hidden');
    gameStarted = true;
    SoundFX.switchOn();
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    loadLevel(currentLevelIdx);
  });

  document.getElementById('btn-mute').addEventListener('click', () => {
    const muted = SoundFX.toggleMute();
    muteIconEl.textContent = muted ? '🔇' : '🔊';
  });

  document.getElementById('btn-levels').addEventListener('click', () => {
    buildLevelGrid();
    levelSelectScreen.classList.remove('hidden');
  });

  document.getElementById('btn-close-levels').addEventListener('click', () => {
    levelSelectScreen.classList.add('hidden');
  });

  document.getElementById('btn-next-level').addEventListener('click', () => {
    const nextIdx = (currentLevelIdx + 1) % LEVELS.length;
    loadLevel(nextIdx);
  });

  document.getElementById('btn-replay-level').addEventListener('click', () => {
    loadLevel(currentLevelIdx);
  });

  // Initialize Level 1 and start loop
  loadLevel(0);
  requestAnimationFrame(gameLoop);
})();
