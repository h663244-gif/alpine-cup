// Deterministic screenshot setups: each ?shot= name poses the match so the
// four screenshots show the whole game at a glance — kickoff, open play,
// a tackle-and-shot action, and the full-time board. Posed shots clear the
// transient KICK OFF banner so the frame reads clean.
import { GOAL_MOUTH, PITCH } from './config.js';
import { kickoffPositions, pitchMidY, startMatch } from './world.js';

function place(match, teamKey, slot, x, y) {
  const p = match.players.find((q) => q.team === teamKey && q.slot === slot);
  p.x = x;
  p.y = y;
  p.homeX = x;
  p.homeY = y;
  return p;
}

function clearBanner(match) {
  match.message = '';
  match.messageTimer = 0;
}

export function applyShot(match, name, seed) {
  const mid = pitchMidY();
  if (name === 'start') {
    startMatch(match);
    match.phase = 'title';
    match.clock = 150;
    kickoffPositions(match, 'ALP');
    // Park the ball low on the pitch, clear of the title text, so the
    // cover shot shows the ball as well as both teams.
    match.ball.x = PITCH.x + 250;
    match.ball.y = mid + 150;
    match.ball.owner = null;
    return;
  }
  startMatch(match);
  clearBanner(match);
  if (name === 'play') {
    match.clock = 118;
    match.score = { ALP: 1, SUM: 0 };
    place(match, 'ALP', 4, PITCH.x + 620, mid - 60);
    place(match, 'ALP', 3, PITCH.x + 560, mid + 90);
    place(match, 'ALP', 1, PITCH.x + 330, mid - 120);
    place(match, 'ALP', 2, PITCH.x + 330, mid + 120);
    place(match, 'SUM', 4, PITCH.x + 700, mid + 30);
    place(match, 'SUM', 3, PITCH.x + 760, mid - 90);
    place(match, 'SUM', 1, PITCH.x + 880, mid - 110);
    place(match, 'SUM', 2, PITCH.x + 880, mid + 110);
    place(match, 'SUM', 0, PITCH.x + PITCH.w - 20, mid + 10);
    const carrier = place(match, 'ALP', 4, PITCH.x + 620, mid - 60);
    match.ball.owner = carrier;
    match.ball.x = carrier.x + 26;
    match.ball.y = carrier.y + 6;
    return;
  }
  if (name === 'action') {
    match.clock = 64;
    match.score = { ALP: 1, SUM: 1 };
    const shooter = place(match, 'ALP', 3, PITCH.x + 830, mid - 40);
    const tackler = place(match, 'SUM', 1, PITCH.x + 800, mid + 6);
    tackler.sliding = 0.3;
    place(match, 'ALP', 4, PITCH.x + 700, mid + 110);
    place(match, 'SUM', 4, PITCH.x + 900, mid - 120);
    place(match, 'SUM', 0, PITCH.x + PITCH.w - 22, mid - 12);
    place(match, 'ALP', 1, PITCH.x + 420, mid - 130);
    place(match, 'SUM', 2, PITCH.x + 980, mid + 130);
    match.ball.owner = null;
    match.ball.x = PITCH.x + 950;
    match.ball.y = mid - 18;
    match.ball.vx = 560;
    match.ball.vy = -40;
    match.ball.trail = [];
    for (let i = 0; i < 8; i++) {
      match.ball.trail.push({ x: match.ball.x - i * 16, y: match.ball.y + i * 2 });
    }
    void shooter;
    return;
  }
  if (name === 'end') {
    match.clock = 0;
    match.score = { ALP: 2, SUM: 1 };
    match.phase = 'fulltime';
    match.message = 'FULL TIME';
    match.messageTimer = 999;
    kickoffPositions(match, 'ALP');
    place(match, 'ALP', 3, PITCH.x + 480, mid - 50);
    place(match, 'SUM', 3, PITCH.x + 700, mid + 60);
    match.ball.x = PITCH.x + PITCH.w / 2;
    match.ball.y = mid;
    match.ball.owner = null;
    return;
  }
  void seed;
  void GOAL_MOUTH;
}
