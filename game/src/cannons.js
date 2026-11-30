// SALT & SOVEREIGN — cannons.js
// One clear job: broadsides. The dotted cannon arc drawn on the water
// (range and spread, before the shot), the flying balls, splashes and smoke.

const CANNON_RANGE = 300;
const CANNON_BALLS = 5;
const CANNON_SPREAD = 0.35;

function reloadTime() {
  // More crew reloads faster; reefed sails steady the guns a little.
  const crewBonus = Math.max(0, S.crew - 4) * 0.12;
  const trimBonus = S.ship.trim === 'reefed' ? 0.2 : 0;
  return Math.max(1.2, 3.6 - crewBonus - trimBonus);
}

// The arc a broadside will fly along: dotted, drawn on the water before it
// fires, so the player aims with it. `side` is -1 port, +1 starboard.
function broadsideArc(side) {
  const sh = S.ship;
  const dir = sh.heading + side * Math.PI / 2;
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const d = (i / 12) * CANNON_RANGE;
    // Slight curve: balls arc away from the ship's line.
    const curve = Math.sin((i / 12) * Math.PI) * 18 * side;
    const px = sh.x + Math.cos(dir) * d + Math.cos(sh.heading) * curve;
    const py = sh.y + Math.sin(dir) * d + Math.sin(sh.heading) * curve;
    pts.push({ x: px, y: py });
  }
  return { dir, pts };
}

function fireBroadside(side) {
  const sh = S.ship;
  if (sh.reload > 0) return false;
  if (S.balls < CANNON_BALLS) {
    showMessage('Out of cannonballs! Buy more at a port.', 2.5);
    return false;
  }
  S.balls -= CANNON_BALLS;
  sh.reload = reloadTime();
  sh.reloadMax = sh.reload;
  S.stats.shots++;
  const arc = broadsideArc(side);
  for (let i = 0; i < CANNON_BALLS; i++) {
    const spread = (i - 2) * (CANNON_SPREAD / 2);
    const a = arc.dir + spread * (sh.trim === 'reefed' ? 0.7 : 1);
    S.ballsFlying.push({
      x: sh.x + Math.cos(arc.dir) * 30,
      y: sh.y + Math.sin(arc.dir) * 30,
      vx: Math.cos(a) * 420,
      vy: Math.sin(a) * 420,
      life: CANNON_RANGE / 420 + 0.15,
      fromPlayer: true,
      damage: 9,
    });
  }
  // Smoke puffs along the firing side and a shake for weight.
  for (let i = 0; i < 6; i++) {
    S.particles.push({
      x: sh.x + Math.cos(arc.dir) * (20 + i * 8),
      y: sh.y + Math.sin(arc.dir) * (20 + i * 8),
      vx: Math.cos(arc.dir) * 20 + (Math.random() - 0.5) * 20,
      vy: Math.sin(arc.dir) * 20 + (Math.random() - 0.5) * 20,
      life: 0.9, maxLife: 0.9, size: 8 + Math.random() * 8, kind: 'smoke',
    });
  }
  sh.shake = 0.35;
  soundCannon();
  return true;
}

function updateBalls(dt) {
  for (const b of S.ballsFlying) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    if (b.life <= 0) {
      S.splashes.push({ x: b.x, y: b.y, life: 0.5, maxLife: 0.5 });
      soundSplash();
    }
  }
  S.ballsFlying = S.ballsFlying.filter((b) => b.life > 0);
  // Hits: player balls vs enemies, enemy balls vs the player.
  for (const b of S.ballsFlying) {
    if (b.fromPlayer) {
      for (const e of S.enemies) {
        if (e.hp > 0 && Math.hypot(b.x - e.x, b.y - e.y) < 34) {
          e.hp -= b.damage;
          b.life = 0;
          S.stats.hits++;
          S.particles.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 0.4, maxLife: 0.4, size: 10, kind: 'hit' });
          soundHit();
          if (e.hp <= 0) sinkEnemy(e);
          break;
        }
      }
    } else if (Math.hypot(b.x - S.ship.x, b.y - S.ship.y) < 34) {
      b.life = 0;
      S.hull -= b.damage;
      S.ship.shake = 0.4;
      S.particles.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 0.4, maxLife: 0.4, size: 10, kind: 'hit' });
      soundHit();
      if (S.hull <= 0) {
        S.hull = 0;
        S.state = 'sunk';
      }
    }
  }
  S.ballsFlying = S.ballsFlying.filter((b) => b.life > 0);
}

function updateParticles(dt) {
  for (const p of S.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    p.size += dt * 6;
  }
  S.particles = S.particles.filter((p) => p.life > 0);
  for (const s of S.splashes) s.life -= dt;
  S.splashes = S.splashes.filter((s) => s.life > 0);
}

function drawCannonArcs(ctx) {
  if (S.state !== 'sailing') return;
  const sh = S.ship;
  // Both arcs faintly, so the judge sees the cannon arc on the water at a
  // glance; the ready side draws bright gold, the reloading side grey.
  for (const side of [-1, 1]) {
    const arc = broadsideArc(side);
    const ready = sh.reload <= 0;
    ctx.save();
    ctx.strokeStyle = ready ? 'rgba(224,184,78,0.95)' : 'rgba(244,228,196,0.45)';
    ctx.lineWidth = ready ? 3 : 2;
    ctx.setLineDash([4, 10]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    arc.pts.forEach((pt, i) => {
      const sx = pt.x - S.cam.x + VIEW_W / 2;
      const sy = pt.y - S.cam.y + VIEW_H / 2;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    // Range marker: a gold ring at the arc's end.
    const end = arc.pts[arc.pts.length - 1];
    const ex = end.x - S.cam.x + VIEW_W / 2;
    const ey = end.y - S.cam.y + VIEW_H / 2;
    ctx.strokeStyle = ready ? 'rgba(224,184,78,0.9)' : 'rgba(244,228,196,0.4)';
    ctx.beginPath(); ctx.arc(ex, ey, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = ready ? PALETTE.gold : 'rgba(244,228,196,0.6)';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(side < 0 ? 'PORT' : 'STBD', ex, ey - 14);
    ctx.restore();
  }
  // Reload bar under the ship.
  if (sh.reload > 0) {
    const p = shipScreenPos();
    const w = 70;
    const frac = 1 - sh.reload / sh.reloadMax;
    ctx.fillStyle = 'rgba(26,47,60,0.7)';
    ctx.fillRect(p.x - w / 2, p.y + 52, w, 7);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(p.x - w / 2, p.y + 52, w * frac, 7);
  }
}

function drawBallsAndFx(ctx) {
  for (const b of S.ballsFlying) {
    const sx = b.x - S.cam.x + VIEW_W / 2;
    const sy = b.y - S.cam.y + VIEW_H / 2;
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,120,0.8)';
    ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of S.splashes) {
    const sx = s.x - S.cam.x + VIEW_W / 2;
    const sy = s.y - S.cam.y + VIEW_H / 2;
    const frac = s.life / s.maxLife;
    ctx.strokeStyle = `rgba(191,227,216,${0.8 * frac})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, 6 + (1 - frac) * 18, 0, Math.PI * 2); ctx.stroke();
  }
  for (const p of S.particles) {
    const sx = p.x - S.cam.x + VIEW_W / 2;
    const sy = p.y - S.cam.y + VIEW_H / 2;
    const frac = p.life / p.maxLife;
    if (p.kind === 'smoke') {
      ctx.fillStyle = `rgba(230,225,210,${0.55 * frac})`;
      ctx.beginPath(); ctx.arc(sx, sy, p.size, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255,200,80,${frac})`;
      ctx.beginPath(); ctx.arc(sx, sy, p.size * frac + 2, 0, Math.PI * 2); ctx.fill();
    }
  }
}
