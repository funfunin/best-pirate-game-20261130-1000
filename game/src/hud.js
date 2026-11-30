// SALT & SOVEREIGN — hud.js
// One clear job: everything the player reads — the top bar (gold target and
// voyage timer), the crew & cargo panel, on-screen mouse buttons, and the
// title / pause / sunk / win screens.

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function drawTopBar(ctx) {
  // Gold target and voyage timer, centred at the top, always readable.
  ctx.save();
  ctx.fillStyle = 'rgba(26,47,60,0.82)';
  ctx.fillRect(VIEW_W / 2 - 250, 0, 500, 44);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(VIEW_W / 2 - 250, 0, 500, 44);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('🪙 ' + S.gold + ' / ' + GOAL_GOLD + ' GOLD', VIEW_W / 2 - 90, 30);
  const timerColor = S.timer < 60 && !S.freeMode ? '#ff7a5c' : PALETTE.parchment;
  ctx.fillStyle = timerColor;
  ctx.fillText('⏳ ' + (S.freeMode ? 'FREE SAIL' : fmtTime(S.timer)), VIEW_W / 2 + 150, 30);
  // Gold progress bar under the text.
  const frac = Math.min(1, S.gold / GOAL_GOLD);
  ctx.fillStyle = 'rgba(244,228,196,0.3)';
  ctx.fillRect(VIEW_W / 2 - 250, 40, 500, 4);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(VIEW_W / 2 - 250, 40, 500 * frac, 4);
  ctx.restore();
}

function drawCrewCargoPanel(ctx) {
  const x0 = VIEW_W - 252, y0 = 56, w = 236;
  ctx.save();
  ctx.fillStyle = 'rgba(244,228,196,0.94)';
  ctx.fillRect(x0, y0, w, 330);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0, y0, w, 330);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';

  // --- Hull HP ---
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('⚓ SALT SOVEREIGN', x0 + 12, y0 + 24);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('HULL', x0 + 12, y0 + 50);
  const hullFrac = Math.max(0, S.hull / 100);
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(x0 + 12, y0 + 56, w - 24, 14);
  ctx.fillStyle = hullFrac > 0.5 ? '#4f8f5a' : hullFrac > 0.25 ? '#d8a03c' : '#c0392b';
  ctx.fillRect(x0 + 12, y0 + 56, (w - 24) * hullFrac, 14);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(Math.round(S.hull) + ' / 100', x0 + w / 2, y0 + 67);
  ctx.textAlign = 'left';

  // --- Crew ---
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('👥 CREW  ' + S.crew + '  (faster reload)', x0 + 12, y0 + 96);
  // Crew dots: each sailor a dot; rum ration noted below.
  for (let i = 0; i < Math.max(S.crew, 0); i++) {
    ctx.fillStyle = i < S.crew ? PALETTE.seaGreen : '#b9a888';
    ctx.beginPath();
    ctx.arc(x0 + 18 + (i % 12) * 17, y0 + 112 + Math.floor(i / 12) * 16, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(26,47,60,0.7)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Crew drinks 1 rum / 20s — keep rum aboard.', x0 + 12, y0 + 146);

  // --- Cargo holds ---
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('📦 CARGO  —  ' + cargoWeight() + ' wt (heavy = slower)', x0 + 12, y0 + 172);
  const rows = [
    ['🍷 Rum', S.cargo.rum, CARGO_PRICE.rum, PALETTE.rum],
    ['🌶 Spice', S.cargo.spice, CARGO_PRICE.spice, PALETTE.spice],
    ['🧵 Silk', S.cargo.silk, CARGO_PRICE.silk, PALETTE.silk],
  ];
  rows.forEach((r, i) => {
    const ry = y0 + 190 + i * 26;
    ctx.fillStyle = r[3];
    ctx.fillRect(x0 + 12, ry, 14, 14);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(r[0], x0 + 32, ry + 12);
    ctx.textAlign = 'right';
    ctx.fillText('× ' + r[1] + '   ·   ' + r[2] + 'g each at port', x0 + w - 12, ry + 12);
    ctx.textAlign = 'left';
  });

  // --- Cannonballs ---
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('💣 CANNONBALLS  ' + S.balls + (S.ship.reload > 0 ? '  (reloading…)' : '  (ready)'), x0 + 12, y0 + 282);
  ctx.fillText('🏴 SHIPS SUNK  ' + S.sunkCount, x0 + 12, y0 + 306);

  // Port hint when near a port.
  const nearPort = ISLANDS.find((isl) => isl.port && Math.hypot(S.ship.x - isl.x, S.ship.y - isl.y) < isl.r + 60);
  if (nearPort) {
    ctx.fillStyle = 'rgba(224,184,78,0.25)';
    ctx.fillRect(x0, y0 + 312, w, 18);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('At ' + nearPort.name + ': [T] sell cargo  [B] repair 20g', x0 + 8, y0 + 325);
  }
  ctx.restore();
}

function drawButtons(ctx) {
  // On-screen mouse buttons along the bottom centre: helm, sail, fire, dig.
  const labels = [
    { id: 'helmLeft', label: '◀ HELM', w: 92 },
    { id: 'helmRight', label: 'HELM ▶', w: 92 },
    { id: 'trim', label: S.ship.trim === 'full' ? '⛵ FULL SAIL' : '⛵ REEFED', w: 120 },
    { id: 'firePort', label: '💥 PORT', w: 96 },
    { id: 'fireStbd', label: '💥 STBD', w: 96 },
    { id: 'dig', label: '⛏ DIG (E)', w: 104 },
  ];
  const gap = 8;
  const totalW = labels.reduce((s, b) => s + b.w + gap, -gap);
  let bx = (VIEW_W - totalW) / 2;
  const by = VIEW_H - 52;
  S.buttons = [];
  ctx.save();
  for (const b of labels) {
    const active = (b.id === 'helmLeft' && S.buttons.helmLeft) || (b.id === 'helmRight' && S.buttons.helmRight);
    ctx.fillStyle = active ? PALETTE.gold : 'rgba(26,47,60,0.85)';
    ctx.fillRect(bx, by, b.w, 40);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, b.w, 40);
    ctx.fillStyle = active ? PALETTE.ink : PALETTE.parchment;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, bx + b.w / 2, by + 26);
    S.buttons.push({ id: b.id, x: bx, y: by, w: b.w, h: 40 });
    bx += b.w + gap;
  }
  ctx.restore();
  // Keep the held helm state across frames (buttons rebuilt each frame).
  S.buttons.helmLeft = S._helmLeft || false;
  S.buttons.helmRight = S._helmRight || false;
  S.buttons.trimToggle = false;
}

function drawMessage(ctx) {
  if (S.messageTimer <= 0 || !S.message) return;
  ctx.save();
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(S.message).width + 36;
  ctx.fillStyle = 'rgba(26,47,60,0.85)';
  ctx.fillRect(VIEW_W / 2 - w / 2, 56, w, 34);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(VIEW_W / 2 - w / 2, 56, w, 34);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fillText(S.message, VIEW_W / 2, 80);
  ctx.restore();
}

function drawHintBar(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,47,60,0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244,228,196,0.85)';
  ctx.fillText('A/D helm · W full sail · S reefed · SHIFT heave to (stop) · SPACE port · F starboard · E dig · P pause · M mute · R restart', VIEW_W / 2, VIEW_H - 62);
  ctx.restore();
}

function drawTitle(ctx) {
  // Charted-sea backdrop: the sea itself, a ship under sail, islands.
  ctx.save();
  drawSea(ctx, S.time);
  drawIslands(ctx);
  drawShipShape(ctx, 185, 430, -Math.PI / 2 + 0.35, 2.2, false);
  drawShipShape(ctx, 1100, 240, Math.PI / 2 + 0.3, 1.6, true);
  drawShipShape(ctx, 150, 690, -Math.PI / 4, 1.1, true);
  // Title cartouche.
  ctx.fillStyle = 'rgba(26,47,60,0.88)';
  ctx.fillRect(VIEW_W / 2 - 360, 130, 720, 150);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(VIEW_W / 2 - 360, 130, 720, 150);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SALT & SOVEREIGN', VIEW_W / 2, 195);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('A pirate voyage on a charted sea — 500 gold before the tide turns', VIEW_W / 2, 232);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Wind fills your sails · Cargo slows you · Crew reloads your guns · X marks the treasure', VIEW_W / 2, 262);
  // How-to-play panel.
  ctx.fillStyle = 'rgba(244,228,196,0.95)';
  ctx.fillRect(VIEW_W / 2 - 300, 310, 600, 220);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.strokeRect(VIEW_W / 2 - 300, 310, 600, 220);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('HOW TO PLAY', VIEW_W / 2 - 280, 340);
  ctx.font = '15px Georgia, serif';
  const lines = [
    'A / D — helm the sloop. W full sail, S reefed sail (faster turn, steadier guns).',
    'SPACE — port broadside. F — starboard broadside. Dotted arcs show the shot.',
    'Hold SHIFT to strike the sails and heave to. Sail to the red X, hold E to dig up 150 gold.',
    'Sink pirates for gold and floating crates. Sell cargo at a port (T), repair (B).',
    'Collect 500 gold before the 5-minute voyage ends — or sail on in free mode.',
    'Mouse alone works too: the buttons along the bottom helm, trim, fire and dig.',
  ];
  lines.forEach((l, i) => ctx.fillText('•  ' + l, VIEW_W / 2 - 280, 366 + i * 24));
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = PALETTE.enemyRed;
  const blink = Math.sin(S.time * 3) > -0.3;
  if (blink) ctx.fillText('— PRESS ENTER OR CLICK TO SET SAIL —', VIEW_W / 2, 580);
  ctx.restore();
}

function drawEndScreen(ctx, kind) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,25,35,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(26,47,60,0.95)';
  ctx.fillRect(VIEW_W / 2 - 330, 200, 660, 330);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(VIEW_W / 2 - 330, 200, 660, 330);
  ctx.textAlign = 'center';
  if (kind === 'sunk') {
    ctx.fillStyle = '#ff7a5c';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('SUNK TO THE DEEP', VIEW_W / 2, 270);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('The Salt Sovereign went down with ' + S.gold + ' gold aboard.', VIEW_W / 2, 310);
    ctx.fillText('Ships sunk: ' + S.sunkCount + '   ·   Shots hit: ' + S.stats.hits + ' / ' + S.stats.shots, VIEW_W / 2, 340);
  } else if (kind === 'won') {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('PIRATE KING!', VIEW_W / 2, 270);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('500 gold before the tide turned — rank: ' + rankForGold(S.gold), VIEW_W / 2, 310);
    ctx.fillText('Gold: ' + S.gold + '   ·   Ships sunk: ' + S.sunkCount + '   ·   Treasure dug: ' + S.stats.dug, VIEW_W / 2, 340);
  } else {
    ctx.fillStyle = PALETTE.goldBright;
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('THE VOYAGE ENDS', VIEW_W / 2, 270);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Five minutes gone — ' + S.gold + ' gold of the 500 target. Rank: ' + rankForGold(S.gold), VIEW_W / 2, 310);
    ctx.fillText('Press ENTER to keep sailing in free mode.', VIEW_W / 2, 340);
  }
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = PALETTE.goldBright;
  const blink = Math.sin(S.time * 3) > -0.3;
  if (blink) ctx.fillText('— PRESS R TO SAIL AGAIN —', VIEW_W / 2, 480);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,25,35,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BECALMED — PAUSED', VIEW_W / 2, VIEW_H / 2 - 10);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press P to resume · R to restart · M to ' + (S.muted ? 'unmute' : 'mute'), VIEW_W / 2, VIEW_H / 2 + 30);
  ctx.restore();
}
