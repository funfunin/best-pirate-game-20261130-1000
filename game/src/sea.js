// SALT & SOVEREIGN — sea.js
// One clear job: drawing the charted sea — animated swell, chart grid and
// compass lines, sandy islands, ports and the X-marked treasure isles.

function drawSea(ctx, t) {
  // Deep water with a slow breathing gradient.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, PALETTE.sea);
  g.addColorStop(0.55, PALETTE.seaDeep);
  g.addColorStop(1, '#0f3547');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Chart lines: faint parchment rhumb lines across the whole sea.
  ctx.save();
  ctx.strokeStyle = 'rgba(244,228,196,0.10)';
  ctx.lineWidth = 1;
  const step = 160;
  const ox = -((S.cam.x % step) + step) % step;
  const oy = -((S.cam.y % step) + step) % step;
  for (let x = ox; x < VIEW_W; x += step) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VIEW_H); ctx.stroke();
  }
  for (let y = oy; y < VIEW_H; y += step) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // Diagonal rhumb lines from the chart's rose.
  ctx.strokeStyle = 'rgba(244,228,196,0.07)';
  for (let k = -4; k <= 8; k++) {
    ctx.beginPath();
    ctx.moveTo(k * 220 - S.cam.x * 0.2 % 220, -20);
    ctx.lineTo(k * 220 - S.cam.x * 0.2 % 220 + 500, VIEW_H + 20);
    ctx.stroke();
  }
  ctx.restore();

  // Swell: soft moving wave arcs that never steer the ship.
  ctx.save();
  ctx.strokeStyle = 'rgba(191,227,216,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 397 + t * 12) % (WORLD_W + 400)) - 200;
    const wy = ((i * 251 + t * 7) % (WORLD_H + 300)) - 150;
    const sx = wx - S.cam.x + VIEW_W / 2;
    const sy = wy - S.cam.y + VIEW_H / 2;
    if (sx < -60 || sx > VIEW_W + 60 || sy < -60 || sy > VIEW_H + 60) continue;
    const wob = Math.sin(t * 0.9 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.arc(sx, sy + wob, 26 + (i % 3) * 10, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawIslands(ctx) {
  for (const isl of ISLANDS) {
    const sx = isl.x - S.cam.x + VIEW_W / 2;
    const sy = isl.y - S.cam.y + VIEW_H / 2;
    if (sx < -isl.r - 60 || sx > VIEW_W + isl.r + 60 || sy < -isl.r - 60 || sy > VIEW_H + isl.r + 60) continue;
    // Sand ring and green heart.
    ctx.fillStyle = '#e8d29a';
    ctx.beginPath(); ctx.arc(sx, sy, isl.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6f9e5a';
    ctx.beginPath(); ctx.arc(sx, sy, isl.r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#57794a';
    ctx.beginPath(); ctx.arc(sx - isl.r * 0.2, sy - isl.r * 0.15, isl.r * 0.3, 0, Math.PI * 2); ctx.fill();
    // Palm trees: three strokes and a star of fronds.
    for (let p = 0; p < 3; p++) {
      const px = sx + Math.cos(p * 2.1 + isl.x) * isl.r * 0.4;
      const py = sy + Math.sin(p * 2.1 + isl.y) * isl.r * 0.35;
      ctx.strokeStyle = '#5a4023';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 4, py - 14); ctx.stroke();
      ctx.strokeStyle = '#3f7a3a';
      ctx.lineWidth = 2;
      for (let f = 0; f < 5; f++) {
        const a = -Math.PI / 2 + (f - 2) * 0.5;
        ctx.beginPath(); ctx.moveTo(px + 4, py - 14);
        ctx.lineTo(px + 4 + Math.cos(a) * 11, py - 14 + Math.sin(a) * 8); ctx.stroke();
      }
    }
    // Port: wooden jetty and red-roofed houses.
    if (isl.port) {
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(sx - 6, sy + isl.r * 0.55, 12, 34);
      ctx.fillStyle = '#a34a2e';
      ctx.fillRect(sx - 26, sy - 6, 20, 16);
      ctx.fillRect(sx + 8, sy + 10, 20, 16);
      ctx.fillStyle = '#f4e4c4';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚓ ' + isl.name, sx, sy - isl.r - 8);
    } else if (isl.treasure) {
      // The X that marks the buried treasure.
      const dug = isl.dug;
      ctx.strokeStyle = dug ? 'rgba(139,28,28,0.45)' : '#8b1c1c';
      ctx.lineWidth = 5;
      const X = 16;
      ctx.beginPath();
      ctx.moveTo(sx - X, sy - X); ctx.lineTo(sx + X, sy + X);
      ctx.moveTo(sx + X, sy - X); ctx.lineTo(sx - X, sy + X);
      ctx.stroke();
      ctx.fillStyle = dug ? 'rgba(26,47,60,0.6)' : PALETTE.ink;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(dug ? '✦ ' + isl.name + ' (dug)' : '✖ ' + isl.name, sx, sy - isl.r - 8);
      // Dig prompt ring when the player is close and the chest is still buried.
      if (!dug) {
        const d = Math.hypot(S.ship.x - isl.x, S.ship.y - isl.y);
        if (d < 170) {
          ctx.strokeStyle = 'rgba(224,184,78,0.9)';
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.arc(sx, sy, isl.r * 0.55, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    } else {
      ctx.fillStyle = 'rgba(26,47,60,0.75)';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(isl.name, sx, sy - isl.r - 8);
    }
  }
}

// Floating cargo crates dropped by sunk enemies.
function drawCrates(ctx) {
  for (const c of S.crates) {
    const sx = c.x - S.cam.x + VIEW_W / 2;
    const sy = c.y - S.cam.y + VIEW_H / 2;
    const bob = Math.sin(S.time * 2 + c.phase) * 3;
    ctx.save();
    ctx.translate(sx, sy + bob);
    ctx.rotate(Math.sin(S.time + c.phase) * 0.12);
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(-11, -11, 22, 22);
    ctx.strokeStyle = '#5a4023';
    ctx.lineWidth = 2;
    ctx.strokeRect(-11, -11, 22, 22);
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 0, 5);
    ctx.restore();
  }
}
