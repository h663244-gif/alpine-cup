// All drawing for Alpine Cup: dusk sky, snow mountains, the snowy pitch,
// players, ball, snow particles, floodlights and the HUD scoreboard.
import { BALL_R, GOAL_DEPTH, GOAL_MOUTH, PITCH, PLAYER_R, TEAMS, VIEW_H, VIEW_W } from './config.js';
import { fmtClock, makeRng, range } from './rng.js';
import { goalMouthBottom, goalMouthTop, pitchMidY } from './world.js';

function skyGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, PITCH.y);
  g.addColorStop(0, '#1b2340');
  g.addColorStop(0.55, '#4a3a63');
  g.addColorStop(0.8, '#c65b4e');
  g.addColorStop(1, '#f2a65a');
  return g;
}

function drawMountains(ctx, rng, time) {
  // Far range.
  ctx.fillStyle = '#2c3352';
  ctx.beginPath();
  ctx.moveTo(0, PITCH.y);
  const far = [0, 150, 300, 470, 620, 790, 940, 1100, 1280];
  const farH = [96, 44, 108, 62, 118, 58, 100, 70, 96];
  far.forEach((x, i) => ctx.lineTo(x, PITCH.y - farH[i]));
  ctx.lineTo(VIEW_W, PITCH.y);
  ctx.closePath();
  ctx.fill();
  // Near range with snow caps.
  ctx.fillStyle = '#3d466b';
  ctx.beginPath();
  ctx.moveTo(0, PITCH.y);
  const near = [0, 120, 260, 420, 560, 720, 880, 1040, 1180, 1280];
  const nearH = [70, 120, 66, 128, 74, 116, 60, 108, 72, 84];
  near.forEach((x, i) => ctx.lineTo(x, PITCH.y - nearH[i]));
  ctx.lineTo(VIEW_W, PITCH.y);
  ctx.closePath();
  ctx.fill();
  // Snow caps: white triangles on the tallest near peaks.
  ctx.fillStyle = '#eef3fa';
  const caps = [[120, 120], [420, 128], [720, 116], [1040, 108]];
  for (const [x, h] of caps) {
    ctx.beginPath();
    ctx.moveTo(x - 34, PITCH.y - h + 26);
    ctx.lineTo(x, PITCH.y - h);
    ctx.lineTo(x + 34, PITCH.y - h + 26);
    ctx.lineTo(x + 18, PITCH.y - h + 18);
    ctx.lineTo(x, PITCH.y - h + 28);
    ctx.lineTo(x - 18, PITCH.y - h + 18);
    ctx.closePath();
    ctx.fill();
  }
  // Low sun.
  const sunX = 1050;
  const sunY = PITCH.y - 34;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
  glow.addColorStop(0, 'rgba(255, 214, 140, 0.95)');
  glow.addColorStop(0.4, 'rgba(255, 170, 100, 0.45)');
  glow.addColorStop(1, 'rgba(255, 170, 100, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 90, sunY - 90, 180, 180);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  void rng;
  void time;
}

function drawPines(ctx) {
  ctx.fillStyle = '#22331f';
  const spots = [30, 70, 1210, 1250, 560, 600];
  for (const x of spots) {
    const base = PITCH.y - 2;
    const h = x > 500 && x < 700 ? 46 : 58;
    void h;
    for (let i = 0; i < 3; i++) {
      const w = 26 - i * 6;
      const y = base - i * 16;
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.lineTo(x, y - 22);
      ctx.lineTo(x + w, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#eef3fa';
    ctx.beginPath();
    ctx.moveTo(x - 8, base - 34);
    ctx.lineTo(x, base - 48);
    ctx.lineTo(x + 8, base - 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22331f';
  }
}

function drawPitch(ctx, time) {
  // Snow base with mow stripes.
  ctx.fillStyle = '#dfe9f4';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = 'rgba(178, 198, 222, 0.5)';
    ctx.fillRect(PITCH.x + (i * PITCH.w) / stripes, PITCH.y, PITCH.w / stripes, PITCH.h);
  }
  // Skid sparkle: faint skate trails.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const y = PITCH.y + 40 + i * 48;
    ctx.beginPath();
    ctx.moveTo(PITCH.x + 60 + ((i * 137) % 300), y);
    ctx.quadraticCurveTo(PITCH.x + 400 + i * 30, y + 8, PITCH.x + 700 + i * 20, y - 4);
    ctx.stroke();
  }
  void time;
  // Line markings in ice blue.
  ctx.strokeStyle = '#7fa8d0';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, pitchMidY(), 62, 0, Math.PI * 2);
  ctx.stroke();
  // Boxes.
  const boxW = 130;
  const boxH = 220;
  ctx.strokeRect(PITCH.x, pitchMidY() - boxH / 2, boxW, boxH);
  ctx.strokeRect(PITCH.x + PITCH.w - boxW, pitchMidY() - boxH / 2, boxW, boxH);
  const sixW = 52;
  const sixH = 120;
  ctx.strokeRect(PITCH.x, pitchMidY() - sixH / 2, sixW, sixH);
  ctx.strokeRect(PITCH.x + PITCH.w - sixW, pitchMidY() - sixH / 2, sixW, sixH);
  // Penalty spots and corner arcs.
  ctx.fillStyle = '#7fa8d0';
  ctx.beginPath();
  ctx.arc(PITCH.x + 92, pitchMidY(), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w - 92, pitchMidY(), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7fa8d0';
  for (const [cx, cy] of [[PITCH.x, PITCH.y], [PITCH.x + PITCH.w, PITCH.y], [PITCH.x, PITCH.y + PITCH.h], [PITCH.x + PITCH.w, PITCH.y + PITCH.h]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawGoals(ctx) {
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x - GOAL_DEPTH : PITCH.x + PITCH.w;
    const gw = GOAL_DEPTH;
    const top = goalMouthTop();
    const h = GOAL_MOUTH.half * 2;
    // Net.
    ctx.fillStyle = 'rgba(240, 244, 250, 0.85)';
    ctx.fillRect(Math.min(gx, gx + gw), top, gw, h);
    ctx.strokeStyle = 'rgba(140, 160, 185, 0.9)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const x = Math.min(gx, gx + gw) + (i * gw) / 4;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, top + h);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      const y = top + (i * h) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.min(gx, gx + gw), y);
      ctx.lineTo(Math.min(gx, gx + gw) + gw, y);
      ctx.stroke();
    }
    // Posts.
    ctx.strokeStyle = '#e8452c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(side === 0 ? PITCH.x : PITCH.x + PITCH.w, top);
    ctx.lineTo(side === 0 ? PITCH.x : PITCH.x + PITCH.w, top + h);
    ctx.stroke();
  }
}

function drawPlayer(ctx, p, team, highlight, time) {
  const bob = Math.sin(time * 6 + p.slot * 2) * 1.2;
  // Shadow on snow.
  ctx.fillStyle = 'rgba(70, 90, 120, 0.35)';
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + PLAYER_R - 2, PLAYER_R * 0.95, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const stretch = p.sliding > 0 ? 1.5 : 1;
  // Legs.
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x - 6, p.y + 8);
  ctx.lineTo(p.x - 8, p.y + PLAYER_R + 2);
  ctx.moveTo(p.x + 6, p.y + 8);
  ctx.lineTo(p.x + 8, p.y + PLAYER_R + 2);
  ctx.stroke();
  // Body.
  ctx.fillStyle = team.jersey;
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + bob * 0.3, PLAYER_R * 0.78 * stretch, PLAYER_R * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Trim stripe above the number so both stay readable.
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x - 10, p.y - 7);
  ctx.lineTo(p.x + 10, p.y - 7);
  ctx.stroke();
  // Head.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(p.x, p.y - PLAYER_R - 4 + bob * 0.3, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.arc(p.x, p.y - PLAYER_R - 8 + bob * 0.3, 8, Math.PI, 0);
  ctx.fill();
  // Number.
  ctx.fillStyle = team.key === 'ALP' ? '#d7263d' : '#f2b705';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), p.x, p.y + 3);
  // Human highlight ring.
  if (highlight) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER_R + 7, time * 2, time * 2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (p.role === 'GK') {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText('GK', p.x, p.y - PLAYER_R - 16);
  }
}

function drawBall(ctx, ball) {
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    ctx.fillStyle = `rgba(255,255,255,${0.08 + i * 0.02})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, BALL_R - 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(70, 90, 120, 0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 2, ball.y + BALL_R, BALL_R * 0.9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#3a4356';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#3a4356';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, 3.4, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.6;
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * 7.5, ball.y + Math.sin(a) * 7.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSnow(ctx, flakes, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const f of flakes) {
    const y = (f.y + time * f.speed) % VIEW_H;
    const x = f.x + Math.sin(time * 0.6 + f.phase) * 12;
    ctx.beginPath();
    ctx.arc(x, y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function windArrow(ctx, match) {
  const label = `${Math.round(match.wind.strength * 12)} km/h`;
  ctx.save();
  ctx.translate(1052, 46);
  ctx.rotate(match.wind.angle);
  ctx.strokeStyle = '#eaf2fb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(22, 0);
  ctx.moveTo(14, -7);
  ctx.lineTo(22, 0);
  ctx.lineTo(14, 7);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#eaf2fb';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`WIND ${label}`, 1080, 46);
}

function drawScoreboard(ctx, match) {
  const w = 430;
  const h = 52;
  const x = (VIEW_W - w) / 2;
  const y = 14;
  ctx.fillStyle = 'rgba(16, 22, 38, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Team pills.
  ctx.fillStyle = TEAMS.ALP.jersey;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, 64, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#d7263d';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ALP', x + 44, y + 27);
  ctx.fillStyle = TEAMS.SUM.jersey;
  ctx.beginPath();
  ctx.roundRect(x + w - 76, y + 12, 64, 28, 6);
  ctx.fill();
  ctx.strokeStyle = '#f2b705';
  ctx.stroke();
  ctx.fillStyle = '#f2b705';
  ctx.fillText('SUM', x + w - 44, y + 27);
  // Score.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`${match.score.ALP} – ${match.score.SUM}`, VIEW_W / 2, y + 22);
  // Clock.
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = match.clock <= 30 && match.phase === 'play' ? '#ff6b5e' : '#cfe0f2';
  ctx.fillText(`⏱ ${fmtClock(match.clock)}`, VIEW_W / 2, y + 44);
  // Cup label, clear of the scoreboard, over the dusk sky.
  ctx.textAlign = 'left';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#9fb4cc';
  ctx.fillText('ALPINE CUP · 2:30', 24, 100);
  windArrow(ctx, match);
}

function drawAim(ctx, input, match) {
  if (match.phase !== 'play') return;
  ctx.strokeStyle = 'rgba(255, 210, 63, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(input.mouseX, input.mouseY, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(input.mouseX - 15, input.mouseY);
  ctx.lineTo(input.mouseX - 5, input.mouseY);
  ctx.moveTo(input.mouseX + 5, input.mouseY);
  ctx.lineTo(input.mouseX + 15, input.mouseY);
  ctx.moveTo(input.mouseX, input.mouseY - 15);
  ctx.lineTo(input.mouseX, input.mouseY - 5);
  ctx.moveTo(input.mouseX, input.mouseY + 5);
  ctx.lineTo(input.mouseX, input.mouseY + 15);
  ctx.stroke();
}

function drawOverlay(ctx, match, input) {
  if (match.phase === 'title') {
    ctx.fillStyle = 'rgba(10, 14, 26, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px system-ui, sans-serif';
    ctx.fillText('ALPINE CUP', VIEW_W / 2, 250);
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98c';
    ctx.fillText('5-a-side soccer in the snow · sunset kickoff', VIEW_W / 2, 296);
    ctx.font = '500 19px system-ui, sans-serif';
    ctx.fillStyle = '#dbe7f4';
    ctx.fillText('WASD / arrows to move · mouse to aim · Space / click to shoot', VIEW_W / 2, 356);
    ctx.fillText('F to pass · Shift to slide tackle · mind the mountain wind', VIEW_W / 2, 384);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - 190, 420, 380, 56, 12);
    ctx.fill();
    ctx.fillStyle = '#16264c';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('CLICK OR PRESS ENTER TO KICK OFF', VIEW_W / 2, 455);
    void input;
    return;
  }
  if (match.phase === 'goal' && match.messageTimer > 0) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(10, 14, 26, 0.45)';
    ctx.fillRect(0, 300, VIEW_W, 96);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(match.message, VIEW_W / 2, 366);
    return;
  }
  if (match.phase === 'fulltime') {
    ctx.fillStyle = 'rgba(10, 14, 26, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 60px system-ui, sans-serif';
    ctx.fillText('FULL TIME', VIEW_W / 2, 250);
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillStyle = '#ffd98c';
    const winner = match.score.ALP === match.score.SUM ? 'DRAW IN THE SNOW' : match.score.ALP > match.score.SUM ? 'ALPINE WIN THE CUP' : 'SUMMIT WIN THE CUP';
    ctx.fillText(`${TEAMS.ALP.short} ${match.score.ALP} – ${match.score.SUM} ${TEAMS.SUM.short}`, VIEW_W / 2, 322);
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillStyle = '#dbe7f4';
    ctx.fillText(winner, VIEW_W / 2, 366);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - 120, 410, 240, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#16264c';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('▶ PLAY AGAIN', VIEW_W / 2, 444);
    return;
  }
  if (match.messageTimer > 0 && match.phase === 'play') {
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(match.message, VIEW_W / 2, 120);
  }
}

export function createFlakes(seed) {
  const rng = makeRng(seed * 31 + 5);
  const flakes = [];
  for (let i = 0; i < 90; i++) {
    flakes.push({
      x: rng() * VIEW_W,
      y: rng() * VIEW_H,
      r: range(rng, 1, 3.2),
      speed: range(rng, 14, 42),
      phase: rng() * Math.PI * 2,
    });
  }
  return flakes;
}

export function render(ctx, match, input, flakes, controlled) {
  const time = match.time;
  ctx.fillStyle = skyGradient(ctx);
  ctx.fillRect(0, 0, VIEW_W, PITCH.y + 2);
  drawMountains(ctx, match.rng, time);
  drawPines(ctx);
  // Floodlight glow spilling onto the snow.
  const glow = ctx.createRadialGradient(150, PITCH.y, 10, 150, PITCH.y, 320);
  glow.addColorStop(0, 'rgba(255, 240, 200, 0.35)');
  glow.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, PITCH.y - 60, 500, PITCH.h + 60);
  drawPitch(ctx, time);
  drawGoals(ctx);
  // Players sorted by y so lower ones draw on top.
  const ordered = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of ordered) {
    drawPlayer(ctx, p, TEAMS[p.team], controlled === p, time);
  }
  drawBall(ctx, match.ball);
  drawSnow(ctx, flakes, time);
  drawScoreboard(ctx, match);
  // Bottom hints during play.
  if (match.phase === 'play') {
    ctx.textAlign = 'center';
    ctx.font = '500 15px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(230, 238, 248, 0.9)';
    ctx.fillText('WASD move · Space / click shoot · F pass · Shift slide tackle', VIEW_W / 2, VIEW_H - 16);
  }
  drawAim(ctx, input, match);
  drawOverlay(ctx, match, input);
}
