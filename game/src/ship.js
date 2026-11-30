// SALT & SOVEREIGN — ship.js
// One clear job: the player sloop "Salt Sovereign" — helm, sail trim,
// speed from wind and cargo, and drawing the ship under sail.

function updateShip(dt) {
  const sh = S.ship;
  const k = S.keys;
  // Helm: A/D or arrow keys turn at once; reefed sails turn faster.
  let turn = 0;
  if (k['KeyA'] || k['ArrowLeft']) turn -= 1;
  if (k['KeyD'] || k['ArrowRight']) turn += 1;
  if (S.buttons.helmLeft) turn -= 1;
  if (S.buttons.helmRight) turn += 1;
  const turnRate = (sh.trim === 'reefed' ? 2.1 : 1.5) * (0.5 + Math.min(1, sh.speed / 60) * 0.5);
  sh.heading += turn * turnRate * dt;
  sh.turn = turn;

  // Sail trim: W full sail (fast, sluggish helm, unsteady guns), S reefed.
  if (k['KeyW']) sh.trim = 'full';
  if (k['KeyS']) sh.trim = 'reefed';
  if (S.buttons.trimToggle) { sh.trim = sh.trim === 'full' ? 'reefed' : 'full'; S.buttons.trimToggle = false; }

  // Speed: wind factor x trim x cargo weight x hull condition.
  const trimSpeed = sh.trim === 'full' ? 1.15 : 0.8;
  const weight = cargoWeight();
  const cargoFactor = 1 - Math.min(0.35, weight * 0.004);
  const hullFactor = 0.6 + (S.hull / 100) * 0.4;
  // Hold Shift to strike the sails and heave to — needed to beach and dig.
  const heavingTo = !!(k['ShiftLeft'] || k['ShiftRight'] || S.buttons.heaveTo);
  const target = heavingTo ? 0 : 95 * windFactor(sh.heading) * trimSpeed * cargoFactor * hullFactor;
  sh.speed += (target - sh.speed) * Math.min(1, dt * 1.2);

  sh.x += Math.cos(sh.heading) * sh.speed * dt;
  sh.y += Math.sin(sh.heading) * sh.speed * dt;
  // The charted sea has edges: bounce softly off the world bounds.
  if (sh.x < 60) { sh.x = 60; sh.heading = Math.PI - sh.heading; }
  if (sh.x > WORLD_W - 60) { sh.x = WORLD_W - 60; sh.heading = Math.PI - sh.heading; }
  if (sh.y < 60) { sh.y = 60; sh.heading = -sh.heading; }
  if (sh.y > WORLD_H - 60) { sh.y = WORLD_H - 60; sh.heading = -sh.heading; }

  // Reload ticks down; crew size shortens it (set in cannons.js).
  if (sh.reload > 0) sh.reload -= dt;
  if (sh.shake > 0) sh.shake -= dt * 3;

  // Rum ration: the crew drinks one rum every 20 seconds; a hungry crew
  // reloads slower. Keep it gentle: warn, never punish hard.
  S.rumEaten += dt;
  if (S.rumEaten >= 20) {
    S.rumEaten = 0;
    if (S.cargo.rum > 0) S.cargo.rum -= 1;
  }

  // Camera follows the ship, clamped to the world.
  const tx = Math.max(VIEW_W / 2 - 240, Math.min(WORLD_W - VIEW_W / 2 + 240, sh.x));
  const ty = Math.max(VIEW_H / 2, Math.min(WORLD_H - VIEW_H / 2, sh.y));
  S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 4);
  S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 4);

  // Occasional hull creak when heeling hard.
  if (Math.abs(turn) > 0 && Math.random() < dt * 0.15) soundCreak();
}

function shipScreenPos() {
  return { x: S.ship.x - S.cam.x + VIEW_W / 2, y: S.ship.y - S.cam.y + VIEW_H / 2 };
}

// Draw one ship: hull, deck, two masts, billowing sails, flag.
// `scale` sizes it; `enemy` picks the red-sailed pirate silhouette.
function drawShipShape(ctx, x, y, heading, scale, enemy, sailFill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading + Math.PI / 2);
  ctx.scale(scale, scale);
  // Hull: a long pointed sloop hull, navy for the player, dark red for foes.
  ctx.fillStyle = enemy ? '#5c1a1a' : PALETTE.navy;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(13, -18, 11, 6);
  ctx.quadraticCurveTo(10, 26, 0, 30);
  ctx.quadraticCurveTo(-10, 26, -11, 6);
  ctx.quadraticCurveTo(-13, -18, 0, -34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Deck planks.
  ctx.strokeStyle = 'rgba(244,228,196,0.5)';
  ctx.lineWidth = 1;
  for (let i = -20; i <= 20; i += 8) {
    ctx.beginPath(); ctx.moveTo(-9, i); ctx.lineTo(9, i); ctx.stroke();
  }
  // Stern castle and bow.
  ctx.fillStyle = enemy ? '#7a2424' : '#31485c';
  ctx.fillRect(-9, 18, 18, 10);
  // Masts.
  ctx.strokeStyle = '#5a4023';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 22); ctx.stroke();
  // Sails: two cream (or red) trapezoids billowing with the wind.
  const billow = Math.sin(S.time * 2.2) * 2;
  ctx.fillStyle = sailFill || (enemy ? PALETTE.enemySail : PALETTE.sailCream);
  ctx.beginPath();
  ctx.moveTo(-2, -22);
  ctx.quadraticCurveTo(-16, -8 + billow, -13, 8);
  ctx.lineTo(13, 8);
  ctx.quadraticCurveTo(16, -8 + billow, 2, -22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(26,47,60,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = sailFill || (enemy ? PALETTE.enemySail : PALETTE.sailCream);
  ctx.beginPath();
  ctx.moveTo(-2, -20);
  ctx.quadraticCurveTo(-11, -12, -9, -2);
  ctx.lineTo(9, -2);
  ctx.quadraticCurveTo(11, -12, 2, -20);
  ctx.closePath(); ctx.fill();
  // Flag: gold skull-and-crossbones pennant for the player, red for foes.
  ctx.strokeStyle = '#5a4023';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -34); ctx.stroke();
  ctx.fillStyle = enemy ? PALETTE.enemyRed : PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(14, -31); ctx.lineTo(0, -28);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPlayerShip(ctx) {
  const p = shipScreenPos();
  const sh = S.ship;
  // Wake: white foam trailing behind the stern.
  ctx.save();
  ctx.strokeStyle = 'rgba(191,227,216,0.5)';
  ctx.lineWidth = 2;
  const wakeLen = 20 + sh.speed * 0.35;
  for (let i = 0; i < 3; i++) {
    const off = (i - 1) * 8;
    ctx.beginPath();
    ctx.moveTo(p.x - Math.cos(sh.heading) * 26 + Math.cos(sh.heading + Math.PI / 2) * off,
               p.y - Math.sin(sh.heading) * 26 + Math.sin(sh.heading + Math.PI / 2) * off);
    ctx.lineTo(p.x - Math.cos(sh.heading) * (26 + wakeLen) + Math.cos(sh.heading + Math.PI / 2) * off * 2.2,
               p.y - Math.sin(sh.heading) * (26 + wakeLen) + Math.sin(sh.heading + Math.PI / 2) * off * 2.2);
    ctx.stroke();
  }
  ctx.restore();
  drawShipShape(ctx, p.x, p.y, sh.heading, 1.5, false);
  // Heel indicator: a small gold ring when sailing fast.
  if (sh.speed > 60) {
    ctx.strokeStyle = 'rgba(224,184,78,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, 52, 0, Math.PI * 2); ctx.stroke();
  }
}
