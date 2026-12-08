// Alpine Cup: a 5-a-side soccer game on a snowy mountain pitch at sunset.
// All tuning lives here so the feel can be changed in one place.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const MATCH_SECONDS = 150; // 2:30
export const PITCH = { x: 90, y: 158, w: 1100, h: 432 };
export const GOAL_MOUTH = { half: 78 }; // goal mouth half-height, centred on pitch middle
export const GOAL_DEPTH = 26;
export const PLAYER_R = 17;
export const BALL_R = 11;

export const TEAMS = {
  ALP: {
    key: 'ALP',
    name: 'ALPINE',
    short: 'ALP',
    jersey: '#f4f6f8',
    trim: '#d7263d',
    shorts: '#d7263d',
    sock: '#f4f6f8',
    attacks: 1, // attacks the right-hand goal
  },
  SUM: {
    key: 'SUM',
    name: 'SUMMIT',
    short: 'SUM',
    jersey: '#16264c',
    trim: '#f2b705',
    shorts: '#16264c',
    sock: '#f2b705',
    attacks: -1, // attacks the left-hand goal
  },
};

// Roles: fractions of the pitch from the team's own goal, for kickoff shape.
export const FORMATION = [
  { role: 'GK', fx: 0.05, fy: 0.5 },
  { role: 'DF', fx: 0.26, fy: 0.28 },
  { role: 'DF', fx: 0.26, fy: 0.72 },
  { role: 'FW', fx: 0.46, fy: 0.34 },
  { role: 'FW', fx: 0.46, fy: 0.66 },
];

export const PHYSICS = {
  humanSpeed: 268,
  aiSpeed: 238,
  gkSpeed: 210,
  slideSpeed: 540,
  slideTime: 0.42,
  slideCooldown: 0.9,
  dribbleDist: 26,
  controlRadius: 30,
  stealRadius: 34,
  shotPower: 640,
  passPower: 400,
  ballDecel: 140, // snow: the ball glides a long way
  ballMaxSpeed: 780,
  windMaxAccel: 34, // wind bends long shots visibly
  stunTime: 0.55,
};

export const SHOT_NAMES = ['start', 'play', 'action', 'end'];
