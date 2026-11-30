// SALT & SOVEREIGN — chart.js
// One clear job: the parchment chart (minimap) — islands, ports, the X that
// marks buried treasure, enemy sails and the player's ship, all at a glance.

function drawChart(ctx) {
  const x0 = 16, y0 = VIEW_H - 196, w = 236, h = 180;
  const scaleX = w / WORLD_W;
  const scaleY = h / WORLD_H;
  const px = (wx) => x0 + wx * scaleX;
  const py = (wy) => y0 + wy * scaleY;

  ctx.save();
  // Parchment panel with a torn edge feel (double border).
  ctx.fillStyle = 'rgba(244,228,196,0.94)';
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(26,47,60,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x0 + 4, y0 + 4, w - 8, h - 8);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('⚓ CHART OF THE SEVEN SEAS', x0 + 10, y0 + 17);

  // Sea tint inside the chart.
  ctx.fillStyle = 'rgba(29,90,115,0.25)';
  ctx.fillRect(x0 + 5, y0 + 22, w - 10, h - 27);

  // Islands as sand dots; ports as anchors; treasure isles as red X.
  for (const isl of ISLANDS) {
    const ix = px(isl.x), iy = py(isl.y);
    if (isl.port) {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚓', ix, iy + 4);
    } else if (isl.treasure) {
      ctx.fillStyle = '#e8d29a';
      ctx.beginPath(); ctx.arc(ix, iy, 5, 0, Math.PI * 2); ctx.fill();
      if (!isl.dug) {
        ctx.strokeStyle = PALETTE.enemyRed;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ix - 5, iy - 5); ctx.lineTo(ix + 5, iy + 5);
        ctx.moveTo(ix + 5, iy - 5); ctx.lineTo(ix - 5, iy + 5);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#e8d29a';
      ctx.beginPath(); ctx.arc(ix, iy, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Enemy sails: red triangles on the chart.
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    const ex = px(e.x), ey = py(e.y);
    ctx.fillStyle = PALETTE.enemyRed;
    ctx.beginPath();
    ctx.moveTo(ex, ey - 6); ctx.lineTo(ex + 5, ey + 4); ctx.lineTo(ex - 5, ey + 4);
    ctx.closePath(); ctx.fill();
  }

  // The player's ship: a gold ship marker with a heading tick.
  const shx = px(S.ship.x), shy = py(S.ship.y);
  ctx.save();
  ctx.translate(shx, shy);
  ctx.rotate(S.ship.heading + Math.PI / 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(5, 6); ctx.lineTo(-5, 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
  // Viewport rectangle so the chart reads as a chart.
  ctx.strokeStyle = 'rgba(26,47,60,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px(S.cam.x - VIEW_W / 2), py(S.cam.y - VIEW_H / 2), VIEW_W * scaleX, VIEW_H * scaleY);
  ctx.restore();
}
