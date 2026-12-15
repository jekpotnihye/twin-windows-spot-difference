// The Twin Windows — a spot-the-difference game in three scenes.
//
// Two framed pictures of the same place hang side by side; seven details
// differ between them. Click a difference in either picture to ring it in
// both. Three mistakes end the level, three hints pulse an unfound spot,
// and a magnifier lens follows the mouse for the tiniest details.
//
//   Level 1  Dusk Street       a lane at lamp-lighting time
//   Level 2  Harbor Morning    first light over the boats
//   Level 3  Greenhouse Noon   sunshine under glass
//
// Controls: mouse click marks · arrows + Enter mark by keyboard ·
// H hint · R restart · N next level · 1/2/3 choose level · M mute.

import { VIEW } from './config.js';
import { TwinWindowsGame } from './game.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = new TwinWindowsGame();
const view = {
  mouse: { x: -999, y: -999, side: -1, inside: false },
  reticle: { side: 0, x: 296, y: 166, visible: false },
  muted: false,
  frozen: false,
  frozenNow: 0,
};

function announce(g) {
  if (status) {
    status.textContent = `${g.level.name}. ${g.counterText()}. ${g.message}`;
  }
}

createInput(canvas, game, view, announce);

// Screenshot presets freeze the clock so captures are reproducible.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShotPreset(game, view, shot);
announce(game);

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now() / 1000;
let clock = view.frozen ? view.frozenNow : 0;

function frame() {
  const nowReal = performance.now() / 1000;
  const dt = Math.min(nowReal - last, 0.1);
  last = nowReal;
  if (!view.frozen) {
    clock += dt;
    game.update(dt, clock);
  } else {
    game.now = view.frozenNow;
  }

  // Letterbox the 1280x480 stage into the window.
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  const ox = (canvas.width - VIEW.width * scale) / 2;
  const oy = (canvas.height - VIEW.height * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  render(ctx, game, { ...view, now: view.frozen ? view.frozenNow : clock });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks for the headless play-test: read the state, advance the clock.
window.render_game_to_text = () => JSON.stringify(game.snapshot());
window.advanceTime = (ms) => {
  const dt = ms / 1000;
  clock += dt;
  game.update(dt, clock);
};
window.twinWindows = game;
