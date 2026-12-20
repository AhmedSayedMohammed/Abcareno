// Minimalist Cartoon Renderer for Abqareno
const GameRenderer = (() => {
  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawBackground(ctx, width, height, camera, theme, time, gravityDir) {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Soft moon / sun disc in upper sky
    const moonX = width * 0.78 - camera.x * 0.04;
    const moonY = height * 0.2;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 235, 0.12)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Minimalist clouds
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 340 + time * 8 - camera.x * 0.12) % (width + 320)) - 160;
      const cy = 90 + (i % 3) * 58;
      drawRoundedRect(ctx, cx, cy, 130 + (i % 2) * 50, 28, 14);
      ctx.fill();
    }
    ctx.restore();

    // Far parallax hills
    ctx.fillStyle = theme.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 60; x += 60) {
      const wx = x + camera.x * 0.18;
      const y = height * 0.68 + Math.sin(wx * 0.0035) * 48 + Math.cos(wx * 0.0018) * 30;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Near parallax hills
    ctx.fillStyle = theme.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 60; x += 60) {
      const wx = x + camera.x * 0.35;
      const y = height * 0.78 + Math.sin(wx * 0.005 + 1.2) * 34 + Math.cos(wx * 0.0024) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Subtle floating motes (react to gravity direction!)
    ctx.save();
    ctx.fillStyle = gravityDir < 0 ? 'rgba(167, 139, 250, 0.38)' : 'rgba(255, 255, 255, 0.22)';
    for (let i = 0; i < 24; i++) {
      const mx = ((i * 197 + Math.sin(time + i) * 25 - camera.x * 0.5) % width + width) % width;
      const my = ((i * 131 + time * (gravityDir < 0 ? -24 : 10)) % height + height) % height;
      const r = 1.5 + (i % 3) * 0.9;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBodyRect(ctx, body, drawFn) {
    ctx.save();
    ctx.translate(body.position.x, body.position.y);
    ctx.rotate(body.angle);
    drawFn(ctx, body.renderWidth, body.renderHeight);
    ctx.restore();
  }

  function drawPlatforms(ctx, platforms, theme) {
    for (const p of platforms) {
      drawBodyRect(ctx, p, (c, w, h) => {
        c.fillStyle = theme.ground;
        drawRoundedRect(c, -w / 2, -h / 2, w, h, 8);
        c.fill();

        // Top highlight strip
        c.fillStyle = theme.groundTop;
        drawRoundedRect(c, -w / 2, -h / 2, w, Math.min(14, h * 0.45), 6);
        c.fill();

        // Clean minimalist cartoon outline
        c.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        c.lineWidth = 2;
        drawRoundedRect(c, -w / 2, -h / 2, w, h, 8);
        c.stroke();
      });
    }
  }

  function drawSeesaws(ctx, seesaws) {
    for (const s of seesaws) {
      // Fulcrum triangle
      ctx.save();
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(s.pivotX, s.pivotY);
      ctx.lineTo(s.pivotX - 24, s.pivotY + 46);
      ctx.lineTo(s.pivotX + 24, s.pivotY + 46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Plank
      drawBodyRect(ctx, s.body, (c, w, h) => {
        c.fillStyle = '#d98a4e';
        drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
        c.fill();

        // Plank wood detail
        c.fillStyle = '#b86d35';
        c.fillRect(-w / 2 + 8, 2, w - 16, 4);

        c.strokeStyle = '#3b2415';
        c.lineWidth = 2.5;
        drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
        c.stroke();
      });

      // Center pivot pin
      ctx.save();
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(s.pivotX, s.pivotY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPendulums(ctx, pendulums) {
    for (const p of pendulums) {
      const { anchorX, anchorY, bob } = p;

      // Rope / Chain
      ctx.save();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(bob.position.x, bob.position.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Anchor bracket
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Heavy Iron Bob
      ctx.translate(bob.position.x, bob.position.y);
      ctx.rotate(bob.angle);
      const r = bob.circleRadius;

      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
      grad.addColorStop(0, '#64748b');
      grad.addColorStop(0.6, '#334155');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e9c46a';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Highlight dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.32, r * 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawPulleys(ctx, pulleys) {
    for (const p of pulleys) {
      const wheelR = 20;
      const wheelY = p.beamY + 18;

      // Cables
      ctx.save();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(p.leftX, p.leftBody.position.y - p.platformH / 2);
      ctx.lineTo(p.leftX, wheelY);
      ctx.lineTo(p.rightX, wheelY);
      ctx.lineTo(p.rightX, p.rightBody.position.y - p.platformH / 2);
      ctx.stroke();

      // Pulley wheels (rotate with cable offset!)
      const rot = (p.leftBody.position.y - p.startLeftY) * 0.05;
      for (const wx of [p.leftX, p.rightX]) {
        ctx.save();
        ctx.translate(wx, wheelY);
        ctx.rotate(rot);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#f4a261';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Spokes
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-wheelR + 4, 0);
        ctx.lineTo(wheelR - 4, 0);
        ctx.moveTo(0, -wheelR + 4);
        ctx.lineTo(0, wheelR - 4);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // Both elevator platforms
      for (const [body, label] of [[p.leftBody, '⚖️'], [p.rightBody, '▲']]) {
        drawBodyRect(ctx, body, (c, w, h) => {
          c.fillStyle = '#f4a261';
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
          c.fill();

          c.fillStyle = '#264653';
          c.fillRect(-w / 2 + 6, -h / 2 + 4, w - 12, h - 8);

          c.strokeStyle = '#fff3e0';
          c.lineWidth = 2;
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
          c.stroke();
        });
      }
    }
  }

  function drawCrates(ctx, crates, grabbedBody) {
    for (const crate of crates) {
      const isGrabbed = grabbedBody === crate;
      drawBodyRect(ctx, crate, (c, w, h) => {
        if (crate.crateKind === 'iron') {
          // Heavy iron cube
          c.fillStyle = '#334155';
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
          c.fill();

          // Inner recessed panel
          c.fillStyle = '#475569';
          drawRoundedRect(c, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 4);
          c.fill();

          // Corner rivets
          c.fillStyle = '#94a3b8';
          const off = w / 2 - 7;
          for (const [rx, ry] of [[-off, -off], [off, -off], [-off, off], [off, off]]) {
            c.beginPath();
            c.arc(rx, ry, 2.5, 0, Math.PI * 2);
            c.fill();
          }

          c.strokeStyle = isGrabbed ? '#fef08a' : '#94a3b8';
          c.lineWidth = isGrabbed ? 3.5 : 2.5;
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
          c.stroke();
        } else if (crate.crateKind === 'fragile') {
          // Fragile slatted wooden barrier block
          c.fillStyle = '#c98a5b';
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 5);
          c.fill();

          c.strokeStyle = '#5c371d';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(-w / 2 + 5, -h / 2 + 5);
          c.lineTo(w / 2 - 5, h / 2 - 5);
          c.moveTo(w / 2 - 5, -h / 2 + 5);
          c.lineTo(-w / 2 + 5, h / 2 - 5);
          c.stroke();

          c.strokeStyle = isGrabbed ? '#fef08a' : '#4a2b16';
          c.lineWidth = isGrabbed ? 3.5 : 2.2;
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 5);
          c.stroke();
        } else {
          // Standard warm cartoon wooden crate
          c.fillStyle = '#e09f5a';
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
          c.fill();

          // Inner frame
          c.fillStyle = '#c8823c';
          drawRoundedRect(c, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 3);
          c.fill();

          // Diagonal brace
          c.strokeStyle = '#e09f5a';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(-w / 2 + 9, h / 2 - 9);
          c.lineTo(w / 2 - 9, -h / 2 + 9);
          c.stroke();

          c.strokeStyle = isGrabbed ? '#fef08a' : '#4a2c12';
          c.lineWidth = isGrabbed ? 3.5 : 2.5;
          drawRoundedRect(c, -w / 2, -h / 2, w, h, 6);
          c.stroke();
        }
      });
    }
  }

  function drawBoulders(ctx, boulders, grabbedBody) {
    for (const b of boulders) {
      const isGrabbed = grabbedBody === b;
      ctx.save();
      ctx.translate(b.position.x, b.position.y);
      ctx.rotate(b.angle);
      const r = b.circleRadius;

      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Cartoon rock facets
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(r * 0.22, r * 0.22, r * 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.28, r * 0.24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isGrabbed ? '#fef08a' : '#1e293b';
      ctx.lineWidth = isGrabbed ? 3.5 : 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawSwitchesAndGates(ctx, switches, gates) {
    // Draw subtle connection lines between switches and their target gates
    for (const sw of switches) {
      const gate = gates.find(g => g.id === sw.targetGate);
      if (gate) {
        ctx.save();
        ctx.strokeStyle = sw.pressed ? 'rgba(52, 211, 153, 0.5)' : 'rgba(244, 162, 97, 0.22)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(sw.x, sw.y);
        ctx.lineTo(gate.closedX, gate.closedY);
        ctx.stroke();
        ctx.restore();
      }

      // Draw switch base and pad
      ctx.save();
      const padOffset = sw.pressed ? (sw.orientation === 'ceiling' ? -4 : 4) : 0;
      ctx.fillStyle = sw.pressed ? '#34d399' : '#f43f5e';
      drawRoundedRect(ctx, sw.x - sw.w / 2, sw.y - sw.h / 2 + padOffset, sw.w, sw.h, 4);
      ctx.fill();

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glow when active
      if (sw.pressed) {
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#6ee7b7';
        drawRoundedRect(ctx, sw.x - sw.w / 2 + 6, sw.y - 3 + padOffset, sw.w - 12, 6, 3);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw gates
    for (const g of gates) {
      drawBodyRect(ctx, g.body, (c, w, h) => {
        c.fillStyle = g.isOpen ? '#1e3a34' : '#3b2434';
        drawRoundedRect(c, -w / 2, -h / 2, w, h, 5);
        c.fill();

        // Vertical glowing energy strip
        c.fillStyle = g.isOpen ? '#34d399' : '#fb7185';
        drawRoundedRect(c, -4, -h / 2 + 10, 8, h - 20, 4);
        c.fill();

        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 2.2;
        drawRoundedRect(c, -w / 2, -h / 2, w, h, 5);
        c.stroke();
      });
    }
  }

  function drawWater(ctx, waterZones, time) {
    for (const wz of waterZones) {
      ctx.save();
      // Main translucent water body
      const grad = ctx.createLinearGradient(0, wz.y, 0, wz.y + wz.h);
      grad.addColorStop(0, 'rgba(46, 196, 182, 0.52)');
      grad.addColorStop(1, 'rgba(14, 77, 100, 0.78)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(wz.x, wz.y + wz.h);
      ctx.lineTo(wz.x, wz.y);
      const step = 22;
      for (let x = wz.x; x <= wz.x + wz.w; x += step) {
        const wave = Math.sin(x * 0.045 + time * 3.2) * 4.5;
        ctx.lineTo(x, wz.y + wave);
      }
      ctx.lineTo(wz.x + wz.w, wz.y + wz.h);
      ctx.closePath();
      ctx.fill();

      // Bright surface foam line
      ctx.strokeStyle = 'rgba(204, 251, 241, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = wz.x; x <= wz.x + wz.w; x += step) {
        const wave = Math.sin(x * 0.045 + time * 3.2) * 4.5;
        if (x === wz.x) ctx.moveTo(x, wz.y + wave);
        else ctx.lineTo(x, wz.y + wave);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSpikes(ctx, spikes) {
    for (const sp of spikes) {
      const count = Math.floor(sp.w / 20);
      const step = sp.w / count;
      const h = 22;
      ctx.save();
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#1e1b2e';
      ctx.lineWidth = 2;
      for (let i = 0; i < count; i++) {
        const x0 = sp.x + i * step;
        ctx.beginPath();
        if (sp.direction === 'up') {
          ctx.moveTo(x0, sp.y);
          ctx.lineTo(x0 + step / 2, sp.y - h);
          ctx.lineTo(x0 + step, sp.y);
        } else {
          ctx.moveTo(x0, sp.y);
          ctx.lineTo(x0 + step / 2, sp.y + h);
          ctx.lineTo(x0 + step, sp.y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawPortal(ctx, portal, time) {
    ctx.save();
    ctx.translate(portal.x, portal.y);

    // Outer pulsing halo
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, portal.r * 1.55 * pulse);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    grad.addColorStop(0.5, 'rgba(46, 196, 182, 0.55)');
    grad.addColorStop(1, 'rgba(46, 196, 182, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, portal.r * 1.55 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating ring
    ctx.rotate(time * 1.8);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, portal.r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Core
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(0, 0, portal.r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawPlayer(ctx, player, state, time) {
    const { position, velocity } = player;
    const facing = state.facing;
    const gDir = state.gravityDir;
    const speed = Math.abs(velocity.x);
    const walkPhase = time * 13 * Math.min(1, speed / 3.5);
    const isBlinking = Math.sin(time * 1.7) > 0.97;

    ctx.save();
    ctx.translate(position.x, position.y);
    if (gDir < 0) {
      ctx.scale(1, -1);
    }

    // Flowing orange scarf behind character
    ctx.save();
    ctx.strokeStyle = '#e76f51';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-facing * 4, -2);
    const tailX = -facing * (18 + Math.min(10, speed * 2));
    const tailY = -2 + Math.sin(time * 9) * 4 + velocity.y * 0.4 * gDir;
    ctx.quadraticCurveTo(-facing * 12, -5, tailX, tailY);
    ctx.stroke();
    ctx.restore();

    // Animated legs
    ctx.strokeStyle = '#111520';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const swing = state.grounded ? Math.sin(walkPhase) * 8 : 5;
    ctx.beginPath();
    ctx.moveTo(-5, 11);
    ctx.lineTo(-5 + swing, 20);
    ctx.moveTo(5, 11);
    ctx.lineTo(5 - swing, 20);
    ctx.stroke();

    // Rounded torso
    ctx.fillStyle = '#111520';
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, -11, -3, 22, 18, 8);
    ctx.fill();
    ctx.stroke();

    // Scarf collar
    ctx.fillStyle = '#e76f51';
    drawRoundedRect(ctx, -11, -5, 22, 6, 3);
    ctx.fill();

    // Expressive oversized cartoon head
    ctx.fillStyle = '#111520';
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -14, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes looking in facing direction
    const eyeShiftX = facing * 4.5;
    const eyeH = isBlinking ? 1.5 : 5.5;
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(eyeShiftX - 4, -14, 3, eyeH / 2, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeShiftX + 4, -14, 3, eyeH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();

    // Draw grab tether if holding an object
    if (state.grabbedBody) {
      ctx.save();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(position.x, position.y);
      ctx.lineTo(state.grabbedBody.position.x, state.grabbedBody.position.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawParticles(ctx, particles) {
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function render(ctx, width, height, worldState, time) {
    const { level, camera } = worldState;
    drawBackground(ctx, width, height, camera, level.theme, time, worldState.gravityDir);

    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    drawPlatforms(ctx, worldState.platforms, level.theme);
    drawSeesaws(ctx, worldState.seesaws);
    drawPulleys(ctx, worldState.pulleys);
    drawPendulums(ctx, worldState.pendulums);
    drawSwitchesAndGates(ctx, worldState.switches, worldState.gates);
    drawSpikes(ctx, worldState.spikes);
    drawPortal(ctx, level.portal, time);
    drawCrates(ctx, worldState.crates, worldState.grabbedBody);
    drawBoulders(ctx, worldState.boulders, worldState.grabbedBody);
    drawPlayer(ctx, worldState.player, worldState, time);
    drawWater(ctx, worldState.waterZones, time);
    drawParticles(ctx, worldState.particles);

    ctx.restore();
  }

  return { render };
})();
