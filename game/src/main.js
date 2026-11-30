// SALT & SOVEREIGN — main.js
// One clear job: the game loop, input (keyboard and mouse), the update step
// (wind, ship, enemies, treasure digging, ports, the voyage timer) and the
// draw order. Also exposes window.__game for playtesting.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let lastT = 0;

function resetGame() {
  S.state = 'sailing';
  S.time = 0;
  S.timer = VOYAGE_SECONDS;
  S.freeMode = false;
  S.gold = 0;
  S.crew = START_CREW;
  S.hull = START_HULL;
  S.balls = START_BALLS;
  S.cargo = { ...CARGO_START };
  S.rumEaten = 0;
  S.ship.x = 1800; S.ship.y = 1300;
  S.ship.heading = -Math.PI / 2;
  S.ship.speed = 0;
  S.ship.trim = 'full';
  S.ship.reload = 0;
  S.ship.digProgress = 0;
  S.ship.digging = false;
  S.wind.angle = Math.PI * 0.75;
  S.wind.strength = 0.7;
  S.cam.x = 1800; S.cam.y = 1300;
  S.enemies = [];
  S.ballsFlying = [];
  S.particles = [];
  S.crates = [];
  S.splashes = [];
  S.enemySpawnTimer = 12;
  S.sunkCount = 0;
  S.message = '';
  S.messageTimer = 0;
  S.stats = { shots: 0, hits: 0, dug: 0 };
  for (const isl of ISLANDS) if (isl.treasure) isl.dug = false;
  showMessage('Set sail! 500 gold before the tide turns.', 4);
}

function nearTreasureIsle() {
  for (const isl of ISLANDS) {
    if (isl.treasure && !isl.dug && Math.hypot(S.ship.x - isl.x, S.ship.y - isl.y) < 150) return isl;
  }
  return null;
}

function updateDig(dt) {
  const sh = S.ship;
  const isl = nearTreasureIsle();
  const holding = !!(S.keys['KeyE'] || S.buttons.digHeld);
  sh.digging = false;
  if (isl && holding && sh.speed < 45) {
    sh.digging = true;
    sh.digProgress += dt / DIG_SECONDS;
    if (Math.random() < dt * 3) soundDig();
    if (sh.digProgress >= 1) {
      sh.digProgress = 0;
      isl.dug = true;
      S.stats.dug++;
      S.gold += TREASURE_GOLD;
      showMessage('🏴‍☠️ Buried chest! +' + TREASURE_GOLD + ' gold from ' + isl.name + '!', 4);
      soundFanfare();
      for (let i = 0; i < 12; i++) {
        S.particles.push({
          x: isl.x + (Math.random() - 0.5) * 40,
          y: isl.y + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40,
          life: 0.8, maxLife: 0.8, size: 8, kind: 'hit',
        });
      }
    }
  } else {
    sh.digProgress = Math.max(0, sh.digProgress - dt * 0.5);
  }
}

function updatePorts() {
  const nearPort = ISLANDS.find((isl) => isl.port && Math.hypot(S.ship.x - isl.x, S.ship.y - isl.y) < isl.r + 60);
  if (!nearPort) return;
  if (S.keys['KeyT'] && !S._tPressed) {
    S._tPressed = true;
    const value = S.cargo.rum * CARGO_PRICE.rum + S.cargo.spice * CARGO_PRICE.spice + S.cargo.silk * CARGO_PRICE.silk;
    if (value > 0) {
      S.gold += value;
      S.cargo = { rum: 0, spice: 0, silk: 0 };
      showMessage('Sold cargo at ' + nearPort.name + ': +' + value + ' gold!', 3);
      soundCoin();
    } else {
      showMessage('Cargo holds are empty — sink a pirate or dig a chest.', 2.5);
    }
  }
  if (S.keys['KeyB'] && !S._bPressed) {
    S._bPressed = true;
    if (S.hull >= 100) {
      showMessage('Hull already sound.', 2);
    } else if (S.gold >= 20) {
      S.gold -= 20;
      S.hull = Math.min(100, S.hull + 40);
      showMessage('Hull patched at ' + nearPort.name + ' (−20 gold).', 3);
      soundCoin();
    } else {
      showMessage('Repairs cost 20 gold — you have ' + S.gold + '.', 2.5);
    }
  }
  if (!S.keys['KeyT']) S._tPressed = false;
  if (!S.keys['KeyB']) S._bPressed = false;
}

function update(dt) {
  S.time += dt;
  if (S.messageTimer > 0) S.messageTimer -= dt;
  if (S.state === 'title' || S.state === 'paused') return;
  if (S.state === 'sunk' || S.state === 'won' || S.state === 'voyageover') {
    // The sea keeps breathing behind the end screen.
    updateParticles(dt);
    return;
  }
  // Voyage timer.
  if (!S.freeMode) {
    S.timer -= dt;
    if (S.timer <= 0) {
      S.timer = 0;
      if (S.gold >= GOAL_GOLD) {
        S.state = 'won';
        soundFanfare();
      } else {
        S.state = 'voyageover';
      }
      return;
    }
  }
  if (S.gold >= GOAL_GOLD && !S.freeMode) {
    // Reached the goal mid-voyage: the win screen waits for the timer, but
    // the player knows; keep sailing — the timer still decides the rank.
  }
  updateWind(dt);
  updateShip(dt);
  updateEnemies(dt);
  updateBalls(dt);
  updateParticles(dt);
  updateDig(dt);
  updatePorts();
  // Screen shake decays with the ship.
  if (S.ship.shake > 0) S.ship.shake -= dt;
}

function render() {
  ctx.save();
  if (S.ship.shake > 0) {
    const m = S.ship.shake * 8;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  if (S.state === 'title') {
    drawTitle(ctx);
    ctx.restore();
    return;
  }
  drawSea(ctx, S.time);
  drawIslands(ctx);
  drawCrates(ctx);
  drawCannonArcs(ctx);
  drawEnemies(ctx);
  drawPlayerShip(ctx);
  drawBallsAndFx(ctx);
  // Dig progress ring above the ship.
  if (S.ship.digging) {
    const p = shipScreenPos();
    ctx.save();
    ctx.strokeStyle = 'rgba(26,47,60,0.7)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(p.x, p.y - 58, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = PALETTE.gold;
    ctx.beginPath(); ctx.arc(p.x, p.y - 58, 16, -Math.PI / 2, -Math.PI / 2 + S.ship.digProgress * Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DIGGING…', p.x, p.y - 82);
    ctx.restore();
  }
  ctx.restore();

  // HUD (unshaken).
  drawChart(ctx);
  drawCompass(ctx);
  drawTopBar(ctx);
  drawCrewCargoPanel(ctx);
  drawMessage(ctx);
  drawHintBar(ctx);
  drawButtons(ctx);
  if (S.state === 'paused') drawPaused(ctx);
  if (S.state === 'sunk') drawEndScreen(ctx, 'sunk');
  if (S.state === 'won') drawEndScreen(ctx, 'won');
  if (S.state === 'voyageover') drawEndScreen(ctx, 'voyageover');
}

function loop(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016);
  lastT = t;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

// ---- input ----

function keyName(e) {
  return e.code;
}

document.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  ensureAudio();
  S.keys[e.code] = true;
  if (e.code === 'Enter') {
    if (S.state === 'title') resetGame();
    else if (S.state === 'voyageover') { S.freeMode = true; S.state = 'sailing'; showMessage('Free sailing — the sea is yours.', 3); }
  }
  if (e.code === 'KeyP') {
    if (S.state === 'sailing') S.state = 'paused';
    else if (S.state === 'paused') S.state = 'sailing';
  }
  if (e.code === 'KeyM') {
    S.muted = !S.muted;
    showMessage(S.muted ? 'Muted.' : 'Sound on.', 1.5);
  }
  if (e.code === 'KeyR') {
    if (S.state !== 'title') resetGame();
  }
  if (e.code === 'Space') {
    if (S.state === 'sailing') fireBroadside(-1);
  }
  if (e.code === 'KeyF') {
    if (S.state === 'sailing') fireBroadside(1);
  }
});

document.addEventListener('keyup', (e) => {
  S.keys[e.code] = false;
});

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (VIEW_W / r.width),
    y: (e.clientY - r.top) * (VIEW_H / r.height),
  };
}

function buttonAt(x, y) {
  for (const b of S.buttons) {
    if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = canvasPos(e);
  S.mouse.x = p.x; S.mouse.y = p.y; S.mouse.down = true;
  const id = buttonAt(p.x, p.y);
  if (id === 'helmLeft') S._helmLeft = true;
  else if (id === 'helmRight') S._helmRight = true;
  else if (id === 'trim') S.buttons.trimToggle = true;
  else if (id === 'firePort') fireBroadside(-1);
  else if (id === 'fireStbd') fireBroadside(1);
  else if (id === 'dig') S.buttons.digHeld = true;
  else if (S.state === 'title') resetGame();
});

window.addEventListener('pointerup', () => {
  S.mouse.down = false;
  S._helmLeft = false;
  S._helmRight = false;
  S.buttons.digHeld = false;
});

// ---- playtest / debug API ----
window.__game = {
  get state() { return S.state; },
  get gold() { return S.gold; },
  get hull() { return S.hull; },
  get timer() { return S.timer; },
  get crew() { return S.crew; },
  get balls() { return S.balls; },
  get enemies() { return S.enemies.length; },
  get sunk() { return S.sunkCount; },
  get ship() { return { x: S.ship.x, y: S.ship.y, heading: S.ship.heading, speed: S.ship.speed, reload: S.ship.reload }; },
  get digProgress() { return S.ship.digProgress; },
  start() { resetGame(); },
  fire(side) { return fireBroadside(side); },
  spawnEnemy(kind, x, y) { spawnEnemy(kind, x, y); },
  teleport(x, y) { S.ship.x = x; S.ship.y = y; S.cam.x = x; S.cam.y = y; },
  setGold(n) { S.gold = n; },
  setTimer(n) { S.timer = n; },
  setHull(n) { S.hull = n; },
  stateObj: S,
};

requestAnimationFrame(loop);
