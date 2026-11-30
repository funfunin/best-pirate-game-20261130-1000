// SALT & SOVEREIGN — enemies.js
// One clear job: the enemy sails on the horizon — AI pirate sloops and a
// navy frigate that close in, fire back, sink for gold and drop cargo.

function spawnEnemy(kind, x, y) {
  const isFrigate = kind === 'frigate';
  S.enemies.push({
    kind,
    x, y,
    heading: Math.atan2(S.ship.y - y, S.ship.x - x),
    speed: 0,
    hp: isFrigate ? 90 : 40,
    maxHp: isFrigate ? 90 : 40,
    reload: 3 + Math.random() * 2,
    fireRange: 280,
    gold: isFrigate ? 120 : 60,
    wobble: Math.random() * Math.PI * 2,
  });
}

function updateEnemies(dt) {
  // Spawn a sail on the horizon every ~22 seconds, up to 3 at once.
  S.enemySpawnTimer -= dt;
  if (S.enemySpawnTimer <= 0 && S.enemies.length < 3) {
    S.enemySpawnTimer = 22 + Math.random() * 8;
    const a = Math.random() * Math.PI * 2;
    const dist = 700 + Math.random() * 200;
    const kind = Math.random() < 0.25 ? 'frigate' : 'sloop';
    spawnEnemy(kind, S.ship.x + Math.cos(a) * dist, S.ship.y + Math.sin(a) * dist);
    showMessage(kind === 'frigate' ? '⚠ Navy frigate on the horizon!' : '⚠ Pirate sloop on the horizon!', 3);
  }
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    const dx = S.ship.x - e.x;
    const dy = S.ship.y - e.y;
    const dist = Math.hypot(dx, dy);
    const want = Math.atan2(dy, dx);
    // Steer toward the player with a slow wobble, like a real helm.
    let dh = want - e.heading;
    while (dh > Math.PI) dh -= Math.PI * 2;
    while (dh < -Math.PI) dh += Math.PI * 2;
    e.heading += Math.max(-1.1 * dt, Math.min(1.1 * dt, dh));
    e.wobble += dt;
    const topSpeed = e.kind === 'frigate' ? 62 : 78;
    const speedTarget = dist > 300 ? topSpeed : topSpeed * 0.55;
    e.speed += (speedTarget - e.speed) * Math.min(1, dt);
    e.x += Math.cos(e.heading) * e.speed * dt;
    e.y += Math.sin(e.heading) * e.speed * dt;
    // Fire a broadside when in range and roughly abeam of the player.
    e.reload -= dt;
    if (e.reload <= 0 && dist < e.fireRange) {
      e.reload = e.kind === 'frigate' ? 4.5 : 5.5;
      const side = Math.random() < 0.5 ? -1 : 1;
      const dir = e.heading + side * Math.PI / 2;
      const n = e.kind === 'frigate' ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const spread = (i - (n - 1) / 2) * 0.18;
        S.ballsFlying.push({
          x: e.x + Math.cos(dir) * 26,
          y: e.y + Math.sin(dir) * 26,
          vx: Math.cos(dir + spread) * 380,
          vy: Math.sin(dir + spread) * 380,
          life: 1.1,
          fromPlayer: false,
          damage: e.kind === 'frigate' ? 9 : 6,
        });
      }
      soundCannon();
    }
  }
  S.enemies = S.enemies.filter((e) => e.hp > 0 || e.sinkAnim > 0);
  // Sinking animation ticks down, then the wreck is gone.
  for (const e of S.enemies) {
    if (e.hp <= 0 && e.sinkAnim !== undefined) e.sinkAnim -= dt;
  }
  S.enemies = S.enemies.filter((e) => e.hp > 0 || (e.sinkAnim !== undefined && e.sinkAnim > 0));

  // Crates drift and are collected by sailing over them.
  for (const c of S.crates) {
    c.x += Math.cos(c.drift) * 6 * dt;
    c.y += Math.sin(c.drift) * 6 * dt;
    c.life -= dt;
    if (Math.hypot(c.x - S.ship.x, c.y - S.ship.y) < 46) {
      c.life = 0;
      S.gold += c.value;
      S.cargo.rum += 4;
      showMessage('Picked up a crate: +' + c.value + ' gold, +4 rum!', 2.5);
      soundCoin();
    }
  }
  S.crates = S.crates.filter((c) => c.life > 0);
}

function sinkEnemy(e) {
  e.sinkAnim = 1.6;
  S.sunkCount++;
  S.gold += e.gold;
  showMessage((e.kind === 'frigate' ? 'Navy frigate sunk!' : 'Pirate sloop sunk!') + ' +' + e.gold + ' gold', 3.5);
  soundFanfare();
  // Two floating crates spill from the wreck.
  for (let i = 0; i < 2; i++) {
    S.crates.push({
      x: e.x + (Math.random() - 0.5) * 70,
      y: e.y + (Math.random() - 0.5) * 70,
      drift: Math.random() * Math.PI * 2,
      phase: Math.random() * 6,
      life: 45,
      value: 15 + Math.floor(Math.random() * 15),
    });
  }
  // A burst of smoke and splashes marks the sinking.
  for (let i = 0; i < 10; i++) {
    S.particles.push({
      x: e.x + (Math.random() - 0.5) * 40,
      y: e.y + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 30,
      vy: (Math.random() - 0.5) * 30,
      life: 1.2, maxLife: 1.2, size: 10 + Math.random() * 10, kind: 'smoke',
    });
  }
}

function drawEnemies(ctx) {
  for (const e of S.enemies) {
    const sx = e.x - S.cam.x + VIEW_W / 2;
    const sy = e.y - S.cam.y + VIEW_H / 2;
    if (sx < -80 || sx > VIEW_W + 80 || sy < -80 || sy > VIEW_H + 80) continue;
    const sinking = e.hp <= 0;
    ctx.save();
    if (sinking) ctx.globalAlpha = Math.max(0, e.sinkAnim / 1.6);
    if (sinking) ctx.translate(0, (1.6 - e.sinkAnim) * 14);
    // Red sails make the enemy readable at a glance, even on the horizon.
    drawShipShape(ctx, sx, sy, e.heading, e.kind === 'frigate' ? 1.5 : 1.15, true);
    ctx.restore();
    if (!sinking) {
      // "!" threat mark and a small HP bar above the sail.
      ctx.fillStyle = PALETTE.enemyRed;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', sx, sy - 58);
      const w = 54;
      ctx.fillStyle = 'rgba(26,47,60,0.8)';
      ctx.fillRect(sx - w / 2, sy - 52, w, 6);
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(sx - w / 2, sy - 52, w * Math.max(0, e.hp / e.maxHp), 6);
      ctx.fillStyle = 'rgba(244,228,196,0.9)';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText(e.kind === 'frigate' ? 'NAVY FRIGATE' : 'PIRATE SLOOP', sx, sy - 66);
    }
  }
}
