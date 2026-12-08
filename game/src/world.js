// Alpine Cup match simulation: players, ball, wind, goals and the clock.
// The human plays ALP; SUM is AI. One team "owns" the ball while dribbling;
// a kick frees it and wind bends fast, long shots.
import { BALL_R, FORMATION, GOAL_DEPTH, GOAL_MOUTH, MATCH_SECONDS, PHYSICS, PITCH, PLAYER_R, TEAMS } from './config.js';
import { clamp, dist, makeRng } from './rng.js';

export function pitchMidY() {
  return PITCH.y + PITCH.h / 2;
}

export function goalMouthTop() {
  return pitchMidY() - GOAL_MOUTH.half;
}

export function goalMouthBottom() {
  return pitchMidY() + GOAL_MOUTH.half;
}

function makePlayer(team, slot, x, y) {
  return {
    team: team.key,
    slot,
    role: FORMATION[slot].role,
    x,
    y,
    vx: 0,
    vy: 0,
    face: team.attacks,
    sliding: 0,
    slideCd: 0,
    stunned: 0,
    num: slot + 1,
    homeX: x,
    homeY: y,
  };
}

export function createMatch(seed) {
  const rng = makeRng(seed);
  const match = {
    seed,
    rng,
    phase: 'title', // title | play | goal | fulltime
    clock: MATCH_SECONDS,
    score: { ALP: 0, SUM: 0 },
    players: [],
    ball: { x: PITCH.x + PITCH.w / 2, y: pitchMidY(), vx: 0, vy: 0, owner: null, trail: [] },
    wind: { angle: -0.35, strength: 0.55 },
    windTimer: 0,
    goalTimer: 0,
    lastScorer: null,
    message: '',
    messageTimer: 0,
    time: 0,
  };
  for (const team of [TEAMS.ALP, TEAMS.SUM]) {
    FORMATION.forEach((f, slot) => {
      const fx = team.attacks === 1 ? f.fx : 1 - f.fx;
      const x = PITCH.x + fx * PITCH.w;
      const y = PITCH.y + f.fy * PITCH.h;
      match.players.push(makePlayer(team, slot, x, y));
    });
  }
  return match;
}

export function kickoffPositions(match, attackingTeam) {
  for (const p of match.players) {
    const team = TEAMS[p.team];
    const f = FORMATION[p.slot];
    const fx = team.attacks === 1 ? f.fx : 1 - f.fx;
    let x = PITCH.x + fx * PITCH.w;
    let y = PITCH.y + f.fy * PITCH.h;
    if (team.key === attackingTeam && p.role === 'FW') {
      // Kickoff pair step up to the centre spot.
      x = PITCH.x + PITCH.w / 2 + (team.attacks === 1 ? -26 : 26);
      y = pitchMidY() + (p.slot === 3 ? -16 : 16);
    }
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.sliding = 0;
    p.stunned = 0;
    p.homeX = x;
    p.homeY = y;
  }
  match.ball.x = PITCH.x + PITCH.w / 2;
  match.ball.y = pitchMidY();
  match.ball.vx = 0;
  match.ball.vy = 0;
  match.ball.owner = null;
  match.ball.trail = [];
}

export function startMatch(match) {
  kickoffPositions(match, 'ALP');
  match.clock = MATCH_SECONDS;
  match.score = { ALP: 0, SUM: 0 };
  match.phase = 'play';
  match.message = 'KICK OFF';
  match.messageTimer = 1.4;
}

export function controlledPlayer(match) {
  // The human controls the ALP outfielder nearest the ball.
  let best = null;
  let bestD = Infinity;
  for (const p of match.players) {
    if (p.team !== 'ALP' || p.role === 'GK') continue;
    const d = dist(p.x, p.y, match.ball.x, match.ball.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

function teamHasBall(match, teamKey) {
  return match.ball.owner && match.ball.owner.team === teamKey;
}

function nearestToBall(match, teamKey, includeGk) {
  let best = null;
  let bestD = Infinity;
  for (const p of match.players) {
    if (p.team !== teamKey) continue;
    if (!includeGk && p.role === 'GK') continue;
    const d = dist(p.x, p.y, match.ball.x, match.ball.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) {
    p.vx = 0;
    p.vy = 0;
    return;
  }
  p.vx = (dx / d) * speed;
  p.vy = (dy / d) * speed;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.face = dx >= 0 ? 1 : -1;
}

function keepOnPitch(p) {
  p.x = clamp(p.x, PITCH.x + PLAYER_R, PITCH.x + PITCH.w - PLAYER_R);
  p.y = clamp(p.y, PITCH.y + PLAYER_R, PITCH.y + PITCH.h - PLAYER_R);
}

function kickBall(match, player, tx, ty, power) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const d = Math.hypot(dx, dy) || 1;
  match.ball.vx = (dx / d) * power;
  match.ball.vy = (dy / d) * power;
  match.ball.owner = null;
  match.ball.x = player.x + (dx / d) * (PLAYER_R + BALL_R + 2);
  match.ball.y = player.y + (dy / d) * (PLAYER_R + BALL_R + 2);
}

function updateAI(match, dt) {
  const ball = match.ball;
  for (const p of match.players) {
    if (p.team === 'ALP' && p.role !== 'GK') continue; // human team, except its keeper
    if (p.stunned > 0) {
      p.stunned -= dt;
      continue;
    }
    const team = TEAMS[p.team];
    const ownGoalX = team.attacks === 1 ? PITCH.x : PITCH.x + PITCH.w;
    const foeGoalX = team.attacks === 1 ? PITCH.x + PITCH.w : PITCH.x;
    if (p.role === 'GK') {
      // Keeper shuffles along the goal mouth and rushes out at close shots.
      const guardX = ownGoalX + (team.attacks === 1 ? 14 : -14);
      const targetY = clamp(ball.y, goalMouthTop() + 8, goalMouthBottom() - 8);
      const dBall = dist(p.x, p.y, ball.x, ball.y);
      if (ball.owner !== p && dBall < 115 && Math.abs(ball.x - ownGoalX) < 210) {
        moveToward(p, ball.x, ball.y, PHYSICS.gkSpeed + 80, dt);
      } else {
        moveToward(p, guardX, targetY, PHYSICS.gkSpeed, dt);
      }
      keepOnPitch(p);
      continue;
    }
    const hasIt = teamHasBall(match, p.team);
    const isChaser = nearestToBall(match, p.team, false) === p;
    if (ball.owner === p) {
      // Dribble up the pitch, veer away from the nearest opponent.
      const foe = nearestToBall(match, p.team === 'ALP' ? 'SUM' : 'ALP', false);
      let ty = pitchMidY();
      if (foe && dist(foe.x, foe.y, p.x, p.y) < 90) ty = p.y < pitchMidY() ? PITCH.y + 60 : PITCH.y + PITCH.h - 60;
      moveToward(p, foeGoalX, ty, PHYSICS.aiSpeed, dt);
      // Shoot when close to the foe goal.
      if (Math.abs(foeGoalX - p.x) < 240 && Math.abs(p.y - pitchMidY()) < 130) {
        const aimY = pitchMidY() + (match.rng() - 0.5) * 90;
        kickBall(match, p, foeGoalX, aimY, PHYSICS.shotPower);
      }
    } else if (hasIt) {
      // Support run: push up, wide of the carrier.
      const fx = team.attacks === 1 ? 0.62 : 0.38;
      const tx = PITCH.x + fx * PITCH.w + (p.slot === 3 ? -40 : 40);
      const ty = PITCH.y + (p.slot % 2 === 0 ? 0.25 : 0.75) * PITCH.h;
      moveToward(p, tx, ty, PHYSICS.aiSpeed * 0.8, dt);
    } else if (isChaser) {
      moveToward(p, ball.x, ball.y, PHYSICS.aiSpeed, dt);
    } else {
      // Hold a shifted home spot, drifting with the ball.
      const f = FORMATION[p.slot];
      const fx = team.attacks === 1 ? f.fx : 1 - f.fx;
      const tx = PITCH.x + fx * PITCH.w + (ball.x - (PITCH.x + PITCH.w / 2)) * 0.12;
      const ty = PITCH.y + f.fy * PITCH.h + (ball.y - pitchMidY()) * 0.1;
      moveToward(p, tx, ty, PHYSICS.aiSpeed * 0.75, dt);
    }
    keepOnPitch(p);
  }
}

function updateBall(match, dt) {
  const ball = match.ball;
  if (ball.owner) {
    const o = ball.owner;
    const fx = o.face >= 0 ? 1 : -1;
    ball.x = o.x + fx * PHYSICS.dribbleDist;
    ball.y = o.y + 6;
    ball.vx = 0;
    ball.vy = 0;
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 6) ball.trail.shift();
    return;
  }
  // Wind bends a fast ball sideways; the HUD arrow shows the same vector.
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 260) {
    const wobble = PHYSICS.windMaxAccel * match.wind.strength * Math.min(1, speed / 620);
    ball.vx += Math.cos(match.wind.angle) * wobble * dt;
    ball.vy += Math.sin(match.wind.angle) * wobble * dt;
  }
  const decel = PHYSICS.ballDecel * dt;
  if (speed > 0) {
    const ns = Math.max(0, speed - decel);
    ball.vx = (ball.vx / speed) * ns;
    ball.vy = (ball.vy / speed) * ns;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 10) ball.trail.shift();

  // Touchlines: the ball bounces softly off the side boards of the rink
  // walls, keeping play fast on a small snowy pitch.
  if (ball.y < PITCH.y + BALL_R || ball.y > PITCH.y + PITCH.h - BALL_R) {
    ball.y = clamp(ball.y, PITCH.y + BALL_R, PITCH.y + PITCH.h - BALL_R);
    ball.vy *= -0.45;
  }
  if (ball.x < PITCH.x - GOAL_DEPTH || ball.x > PITCH.x + PITCH.w + GOAL_DEPTH) {
    // Out behind the goal: reset for a goal kick at the nearest box.
    ball.x = clamp(ball.x, PITCH.x + 120, PITCH.x + PITCH.w - 120);
    ball.vx = 0;
    ball.vy = 0;
  }
  // Goal?
  const inMouth = ball.y > goalMouthTop() && ball.y < goalMouthBottom();
  if (inMouth && ball.x <= PITCH.x + 2 && ball.vx < 0) return scoreGoal(match, 'SUM');
  if (inMouth && ball.x >= PITCH.x + PITCH.w - 2 && ball.vx > 0) return scoreGoal(match, 'ALP');
  // Posts.
  if (!inMouth) {
    if (ball.x - BALL_R < PITCH.x && ball.x > PITCH.x - GOAL_DEPTH) {
      ball.x = PITCH.x + BALL_R;
      ball.vx = Math.abs(ball.vx) * 0.5;
    }
    if (ball.x + BALL_R > PITCH.x + PITCH.w && ball.x < PITCH.x + PITCH.w + GOAL_DEPTH) {
      ball.x = PITCH.x + PITCH.w - BALL_R;
      ball.vx = -Math.abs(ball.vx) * 0.5;
    }
  }
  // Pickups: nearest player in range takes control.
  for (const p of match.players) {
    if (p.stunned > 0) continue;
    if (dist(p.x, p.y, ball.x, ball.y) < PHYSICS.controlRadius && Math.hypot(ball.vx, ball.vy) < 560) {
      ball.owner = p;
      break;
    }
  }
}

function scoreGoal(match, teamKey) {
  match.score[teamKey] += 1;
  match.lastScorer = teamKey;
  match.phase = 'goal';
  match.goalTimer = 2.4;
  match.message = `${TEAMS[teamKey].name} SCORES!`;
  match.messageTimer = 2.4;
  match.ball.owner = null;
  match.ball.vx = 0;
  match.ball.vy = 0;
}

export function updateMatch(match, input, dt) {
  match.time += dt;
  if (match.messageTimer > 0) match.messageTimer -= dt;
  // Wind drifts slowly.
  match.windTimer -= dt;
  if (match.windTimer <= 0) {
    match.windTimer = 6 + match.rng() * 6;
    match.wind.angle += (match.rng() - 0.5) * 0.9;
    match.wind.strength = clamp(match.wind.strength + (match.rng() - 0.5) * 0.4, 0.15, 1);
  }

  if (match.phase === 'title') {
    if (input.startQueued) {
      input.startQueued = false;
      startMatch(match);
    }
    idleDrift(match, dt);
    return;
  }
  if (match.phase === 'fulltime') {
    if (input.startQueued) {
      input.startQueued = false;
      startMatch(match);
    }
    idleDrift(match, dt);
    return;
  }
  if (match.phase === 'goal') {
    match.goalTimer -= dt;
    if (match.goalTimer <= 0) {
      kickoffPositions(match, match.lastScorer === 'ALP' ? 'SUM' : 'ALP');
      match.phase = 'play';
    }
    idleDrift(match, dt);
    return;
  }

  // Phase: play. The clock runs.
  match.clock -= dt;
  if (match.clock <= 0) {
    match.clock = 0;
    match.phase = 'fulltime';
    match.message = 'FULL TIME';
    match.messageTimer = 999;
    return;
  }

  // Human control.
  const me = controlledPlayer(match);
  if (me) {
    if (me.stunned > 0) me.stunned -= dt;
    if (me.slideCd > 0) me.slideCd -= dt;
    let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const mag = Math.hypot(mx, my);
    if (mag > 0) {
      mx /= mag;
      my /= mag;
    }
    if (input.tackleHeld && me.slideCd <= 0 && me.sliding <= 0 && mag > 0) {
      me.sliding = PHYSICS.slideTime;
      me.slideCd = PHYSICS.slideCooldown;
    }
    if (me.sliding > 0) {
      me.sliding -= dt;
      me.x += mx * PHYSICS.slideSpeed * dt;
      me.y += my * PHYSICS.slideSpeed * dt;
      me.face = mx >= 0 ? 1 : -1;
      // A sliding tackle steals the ball off an opponent.
      if (match.ball.owner && match.ball.owner.team !== 'ALP') {
        const foe = match.ball.owner;
        if (dist(me.x, me.y, foe.x, foe.y) < PHYSICS.stealRadius + 8) {
          foe.stunned = PHYSICS.stunTime;
          match.ball.owner = me;
        }
      }
    } else {
      const speed = PHYSICS.humanSpeed * (match.ball.owner === me ? 0.94 : 1);
      me.x += mx * speed * dt;
      me.y += my * speed * dt;
      if (mag > 0) me.face = mx >= 0 ? 1 : -1;
    }
    keepOnPitch(me);
    // Shoot / pass from the human's feet.
    if (match.ball.owner === me) {
      if (input.shootQueued) {
        input.shootQueued = false;
        kickBall(match, me, input.mouseX, input.mouseY, PHYSICS.shotPower);
      } else if (input.passQueued) {
        input.passQueued = false;
        // Pass to the teammate furthest up the pitch, towards the mouse side.
        let mate = null;
        let bestX = -Infinity;
        for (const p of match.players) {
          if (p.team !== 'ALP' || p === me || p.role === 'GK') continue;
          if (p.x > bestX) {
            bestX = p.x;
            mate = p;
          }
        }
        if (mate) kickBall(match, me, mate.x, mate.y, PHYSICS.passPower);
      }
    } else {
      input.shootQueued = false;
      input.passQueued = false;
    }
  }

  // ALP keeper AI (shares the keeper branch through updateAI's ALP-GK path).
  updateAI(match, dt);
  updateBall(match, dt);
}

function idleDrift(match, dt) {
  // Gentle ambient motion on the title / full-time screens.
  for (const p of match.players) {
    p.x += Math.sin(match.time * 0.7 + p.slot * 1.7 + (p.team === 'SUM' ? 3 : 0)) * 2 * dt;
  }
  updateBall(match, dt);
}
