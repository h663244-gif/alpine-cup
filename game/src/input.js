// Keyboard + mouse state, plus the ?shot= query used for deterministic
// screenshot setups. The game never talks to the network.
export function createInput(canvas) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    shootQueued: false,
    passQueued: false,
    tackleHeld: false,
    startQueued: false,
  };

  const keys = new Map([
    ['KeyW', 'up'], ['ArrowUp', 'up'],
    ['KeyS', 'down'], ['ArrowDown', 'down'],
    ['KeyA', 'left'], ['ArrowLeft', 'left'],
    ['KeyD', 'right'], ['ArrowRight', 'right'],
  ]);

  window.addEventListener('keydown', (e) => {
    const field = keys.get(e.code);
    if (field) {
      input[field] = true;
      e.preventDefault();
    }
    if (e.code === 'Space') {
      input.shootQueued = true;
      e.preventDefault();
    }
    if (e.code === 'KeyF' || e.code === 'KeyE') input.passQueued = true;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.tackleHeld = true;
    if (e.code === 'Enter') input.startQueued = true;
  });
  window.addEventListener('keyup', (e) => {
    const field = keys.get(e.code);
    if (field) input[field] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.tackleHeld = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener('mousedown', (e) => {
    input.mouseDown = true;
    input.shootQueued = true;
    e.preventDefault();
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
  return input;
}

export function readShotParam() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  const seed = Number.parseInt(q.get('seed') || '23', 10);
  return { shot, seed: Number.isFinite(seed) ? seed : 23 };
}
