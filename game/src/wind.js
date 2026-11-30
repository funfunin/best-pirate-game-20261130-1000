// SALT & SOVEREIGN — wind.js
// One clear job: the wind model (direction and strength drift over time)
// and the compass rose that shows it on the HUD.

function updateWind(dt) {
  // The wind veers slowly and its strength breathes; sailing with it is
  // fast, beating into it is slow — tacking matters.
  S.wind.angle += (Math.random() - 0.5) * 0.12 * dt;
  S.wind.strength += (Math.random() - 0.5) * 0.08 * dt;
  if (S.wind.strength < 0.35) S.wind.strength = 0.35;
  if (S.wind.strength > 1) S.wind.strength = 1;
}

// How fast the wind lets the ship sail on its current heading: 1.25 downwind,
// 0.35 straight into the wind.
function windFactor(heading) {
  const diff = Math.abs(((heading - S.wind.angle) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  const withWind = Math.cos(diff); // 1 downwind, -1 into the wind
  return 0.35 + 0.9 * ((withWind + 1) / 2) * (0.5 + S.wind.strength * 0.5);
}

function windLabel() {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  // Wind angle 0 points east; compass rose 0 points north.
  const deg = ((S.wind.angle * 180 / Math.PI) + 360) % 360;
  return dirs[Math.round(deg / 45) % 8];
}

function drawCompass(ctx) {
  const cx = 78, cy = 96, r = 52;
  // Parchment disc.
  ctx.fillStyle = 'rgba(244,228,196,0.94)';
  ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Rose points.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const len = i % 2 === 0 ? r - 6 : r - 16;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, cy - r + 8);
  ctx.fillText('S', cx, cy + r - 8);
  ctx.fillText('E', cx + r - 8, cy);
  ctx.fillText('W', cx - r + 8, cy);
  // Wind arrow: bold sea-green, pointing where the wind blows to.
  const wa = S.wind.angle;
  const ax = cx + Math.cos(wa) * (r - 22);
  const ay = cy + Math.sin(wa) * (r - 22);
  ctx.strokeStyle = PALETTE.seaGreen;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ax, ay); ctx.stroke();
  ctx.fillStyle = PALETTE.seaGreen;
  ctx.beginPath();
  ctx.moveTo(ax + Math.cos(wa) * 12, ay + Math.sin(wa) * 12);
  ctx.lineTo(ax + Math.cos(wa + 2.5) * 10, ay + Math.sin(wa + 2.5) * 10);
  ctx.lineTo(ax + Math.cos(wa - 2.5) * 10, ay + Math.sin(wa - 2.5) * 10);
  ctx.closePath(); ctx.fill();
  // Wind label underneath.
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('WIND ' + windLabel() + '  ' + Math.round(S.wind.strength * 10) + '/10', cx + 8, cy + r + 18);
  ctx.textBaseline = 'alphabetic';
}
