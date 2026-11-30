// SALT & SOVEREIGN — config.js
// One clear job: every constant, the palette, the world layout (islands,
// ports, treasure isles) and the shared game state object.

// Canvas size the game is drawn at (fixed logical size, 1280x800).
const VIEW_W = 1280;
const VIEW_H = 800;

// The charted sea: one open world, the camera follows the sloop.
const WORLD_W = 3600;
const WORLD_H = 2600;

// Palette (design review: agnes-3.0-flash + command-r7b-12-2024).
// Parchment panels, midnight navy hulls, oxidized-red enemy sails, gilded gold.
const PALETTE = {
  seaDeep: '#14425c',
  sea: '#1d5a73',
  seaLight: '#2a7a8c',
  seaFoam: '#bfe3d8',
  parchment: '#f4e4c4',
  parchmentDark: '#e3cd9e',
  ink: '#1a2f3c',
  navy: '#22384a',
  gold: '#e0b84e',
  goldBright: '#ffd977',
  enemyRed: '#8b1c1c',
  enemySail: '#b03030',
  sailCream: '#f7efdc',
  seaGreen: '#4f6f5a',
  rum: '#a3541f',
  spice: '#c98a2b',
  silk: '#7a5fb0',
};

// Goal: 500 gold before the 5-minute voyage timer ends.
const GOAL_GOLD = 500;
const VOYAGE_SECONDS = 300;
const DIG_SECONDS = 3;
const TREASURE_GOLD = 150;
const START_CREW = 12;
const START_HULL = 100;
const START_BALLS = 40;
const CARGO_START = { rum: 30, spice: 20, silk: 10 };
const CARGO_WEIGHT = { rum: 1, spice: 2, silk: 1 };
const CARGO_PRICE = { rum: 3, spice: 6, silk: 8 };

// Islands: sandy isles, two ports, two buried-treasure isles (X marks the spot).
const ISLANDS = [
  { x: 600, y: 2050, r: 150, name: 'Port Royale', port: true },
  { x: 3050, y: 480, r: 140, name: 'Tortuga Bay', port: true },
  { x: 900, y: 700, r: 120, name: 'Skull Cay', treasure: true, dug: false },
  { x: 2700, y: 1950, r: 120, name: "Dead Man's Rest", treasure: true, dug: false },
  { x: 1750, y: 420, r: 95, name: 'Gull Rock', port: false },
  { x: 3100, y: 1450, r: 110, name: 'Palm Shoal', port: false },
  { x: 480, y: 1150, r: 85, name: 'Crab Key', port: false },
  { x: 2050, y: 2250, r: 100, name: 'Turtle Back', port: false },
];

// The shared game state. main.js owns the loop; every module reads/writes
// this one object, so the playtest can inspect it through window.__game.
const S = {
  state: 'title', // title | sailing | paused | sunk | won | voyageover
  time: 0,
  timer: VOYAGE_SECONDS,
  freeMode: false,
  gold: 0,
  crew: START_CREW,
  hull: START_HULL,
  balls: START_BALLS,
  cargo: { ...CARGO_START },
  rumEaten: 0,
  // Player sloop "Salt Sovereign".
  ship: {
    x: 1800, y: 1300, heading: -Math.PI / 2, speed: 0,
    trim: 'full', // 'full' sail or 'reefed'
    reload: 0, reloadMax: 3, turn: 0,
    shake: 0, digProgress: 0, digging: false,
  },
  wind: { angle: Math.PI * 0.75, strength: 0.7 },
  cam: { x: 1800, y: 1300 },
  enemies: [],
  ballsFlying: [],
  particles: [],
  crates: [],
  splashes: [],
  enemySpawnTimer: 12,
  sunkCount: 0,
  message: '',
  messageTimer: 0,
  muted: false,
  mouse: { x: 0, y: 0, down: false },
  keys: {},
  buttons: [], // on-screen mouse buttons, rebuilt by hud.js each frame
  stats: { shots: 0, hits: 0, dug: 0 },
};

function cargoWeight() {
  return S.cargo.rum * CARGO_WEIGHT.rum + S.cargo.spice * CARGO_WEIGHT.spice + S.cargo.silk * CARGO_WEIGHT.silk;
}

function totalCargo() {
  return S.cargo.rum + S.cargo.spice + S.cargo.silk;
}

function showMessage(text, seconds) {
  S.message = text;
  S.messageTimer = seconds || 3;
}

function rankForGold(gold) {
  if (gold >= 1000) return 'PIRATE KING';
  if (gold >= 500) return 'SEA DOG';
  return 'CABIN BOY';
}
