// Alpine Cup boot: fixed-step loop, canvas setup, screenshot freeze.
import { VIEW_H, VIEW_W } from './config.js';
import { createInput, readShotParam } from './input.js';
import { controlledPlayer, createMatch, updateMatch } from './world.js';
import { createFlakes, render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const { shot, seed } = readShotParam();
const input = createInput(canvas);
const match = createMatch(seed);
const flakes = createFlakes(seed);
let frozen = false;
let frames = 0;
let hidden = false;

if (shot) {
  applyShot(match, shot, seed);
}

// Title / full-time screens restart on click as well as Enter.
canvas.addEventListener('mousedown', () => {
  if (match.phase === 'title' || match.phase === 'fulltime') input.startQueued = true;
});

// A hidden tab must not bank a huge time step when it comes back.
document.addEventListener('visibilitychange', () => {
  hidden = document.hidden;
});

const STEP = 1 / 60;
let acc = 0;
let last = performance.now();

function frame(now) {
  if (hidden) {
    last = now;
    requestAnimationFrame(frame);
    return;
  }
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!frozen) {
    acc += dt;
    while (acc >= STEP) {
      updateMatch(match, input, STEP);
      acc -= STEP;
    }
  }
  const controlled = match.phase === 'play' ? controlledPlayer(match) : null;
  render(ctx, match, input, flakes, controlled);
  frames += 1;
  // In screenshot mode, freeze the scene once it has settled so the
  // capture is identical on every run.
  if (shot && frames === 40) {
    if (shot === 'action') {
      // Hold the ball mid-flight for the action frame.
      match.ball.vx = 0;
      match.ball.vy = 0;
    }
    frozen = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
