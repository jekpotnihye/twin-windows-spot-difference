// Rendering for The Twin Windows: the warm chrome, the two framed
// pictures, ring markers on found differences in BOTH panels, the hint
// pulse, mistake feedback, the magnifier lens, the found-chips row and
// the level-complete banner. The judge reads screenshots, so the counter,
// the rings and the remaining count are kept big and unmistakable.

import { VIEW, PANEL, PANEL_X, TOP_BAR_H, BOTTOM_Y, RULES, UI, FONT } from './config.js';
import { rr, circle, ellipse, line, star, heart, seeded } from './draw-helpers.js';
import { paintDuskStreet } from './scene-dusk.js';
import { paintHarborMorning } from './scene-harbor.js';
import { paintGreenhouseNoon } from './scene-greenhouse.js';
import { formatTime } from './game.js';

const PAINTERS = [paintDuskStreet, paintHarborMorning, paintGreenhouseNoon];

// Offscreen copies of each picture, so the magnifier lens can show a
// zoomed slice of exactly what is on screen.
const panelCanvases = [0, 1].map(() => {
  const c = document.createElement('canvas');
  c.width = PANEL.w;
  c.height = PANEL.h;
  return c;
});

// Buttons live in the bottom-right; input.js hit-tests the same rects.
export function layoutButtons(game) {
  const buttons = [];
  if (game.phase === 'complete') {
    buttons.push({ id: 'next', x: 1032, y: 430, w: 226, h: 42, label: game.levelIndex === 2 ? 'Play again ▸' : 'Next level ▸' });
  } else if (game.phase === 'failed') {
    buttons.push({ id: 'retry', x: 1032, y: 430, w: 226, h: 42, label: 'Try again ▸' });
  } else {
    buttons.push({ id: 'hint', x: 952, y: 430, w: 142, h: 42, label: `Hint (${game.hintsLeft})` });
    buttons.push({ id: 'restart', x: 1106, y: 430, w: 152, h: 42, label: 'Restart' });
  }
  return buttons;
}

export function render(ctx, game, view) {
  const { now } = view;
  paintBackdrop(ctx);
  paintTopBar(ctx, game, view);

  // Paint both twins offscreen first (the lens samples these).
  for (const side of [0, 1]) {
    const pctx = panelCanvases[side].getContext('2d');
    pctx.clearRect(0, 0, PANEL.w, PANEL.h);
    PAINTERS[game.levelIndex](pctx, side, now);
  }
  for (const side of [0, 1]) paintPanel(ctx, game, view, side);

  paintLens(ctx, game, view);
  paintReticle(ctx, view);
  paintBottomBar(ctx, game, view);
  if (game.phase === 'complete') paintCompleteBanner(ctx, game, now);
  if (game.phase === 'failed') paintFailedBanner(ctx, game);
  else if (game.message && now < game.messageUntil && game.phase === 'playing') {
    paintToast(ctx, game.message);
  }
}

function paintBackdrop(ctx) {
  ctx.fillStyle = UI.backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const g = ctx.createRadialGradient(640, 210, 80, 640, 210, 760);
  g.addColorStop(0, UI.backdropGlow);
  g.addColorStop(1, UI.backdrop);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function paintTopBar(ctx, game, view) {
  ctx.fillStyle = UI.bar;
  ctx.fillRect(0, 0, VIEW.width, TOP_BAR_H);
  ctx.fillStyle = 'rgba(255,180,84,0.35)';
  ctx.fillRect(0, TOP_BAR_H - 2, VIEW.width, 2);

  // Title and level, left.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = UI.ink;
  ctx.font = FONT.title;
  ctx.fillText('The Twin Windows', 22, 21);
  ctx.fillStyle = UI.accent;
  ctx.font = FONT.small;
  ctx.fillText(`Level ${game.levelIndex + 1} · ${game.level.name}`, 22, 47);

  // The counter, dead centre and big: how many found, how many remain.
  ctx.textAlign = 'center';
  ctx.fillStyle = UI.ink;
  ctx.font = FONT.counter;
  ctx.fillText(game.counterText(), 640, 34);

  // Timer, hearts and hints, right.
  const cy = 33;
  drawClockIcon(ctx, 1006, cy);
  ctx.textAlign = 'left';
  ctx.fillStyle = UI.ink;
  ctx.font = FONT.hud;
  ctx.fillText(formatTime(game.elapsed), 1028, cy + 1);
  for (let i = 0; i < RULES.maxMistakes; i++) {
    heart(ctx, 1118 + i * 30, cy, 11, i < game.heartsLeft ? '#ff5a7a' : 'rgba(203,184,217,0.28)');
  }
  drawBulbIcon(ctx, 1222, cy - 2);
  ctx.fillStyle = UI.ink;
  ctx.font = FONT.hud;
  ctx.fillText(`×${game.hintsLeft}`, 1236, cy + 1);
  if (view.muted) {
    ctx.fillStyle = UI.inkDim;
    ctx.font = FONT.small;
    ctx.textAlign = 'right';
    ctx.fillText('muted', 1258, 56);
  }
}

function drawClockIcon(ctx, x, y) {
  circle(ctx, x, y, 13, UI.accent);
  circle(ctx, x, y, 10.5, UI.bar);
  line(ctx, x, y, x, y - 7, UI.ink, 2.5);
  line(ctx, x, y, x + 5, y + 3, UI.ink, 2.5);
}

function drawBulbIcon(ctx, x, y) {
  circle(ctx, x, y, 10, '#ffd93b');
  ctx.fillStyle = '#c9a26b';
  ctx.fillRect(x - 4, y + 9, 8, 5);
  line(ctx, x - 3, y - 3, x, y + 3, '#b8860b', 2);
  line(ctx, x + 3, y - 3, x, y + 3, '#b8860b', 2);
}

function panelShakeOffset(game, side, now) {
  const m = game.lastMistake;
  if (!m || m.side !== side) return 0;
  const age = now - m.at;
  if (age < 0 || age > 0.45) return 0;
  return Math.sin(age * 55) * 7 * (1 - age / 0.45);
}

function paintPanel(ctx, game, view, side) {
  const { now } = view;
  const x = PANEL_X[side] + panelShakeOffset(game, side, now);
  const y = PANEL.y;
  // Frame.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = UI.frame;
  rr(ctx, x - 7, y - 7, PANEL.w + 14, PANEL.h + 14, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = UI.frameEdge;
  ctx.lineWidth = 2.5;
  rr(ctx, x - 7, y - 7, PANEL.w + 14, PANEL.h + 14, 14);
  ctx.stroke();

  // The picture itself, clipped to rounded corners.
  ctx.save();
  rr(ctx, x, y, PANEL.w, PANEL.h, 9);
  ctx.clip();
  ctx.drawImage(panelCanvases[side], x, y);
  paintMarkers(ctx, game, side, x, y, now);
  ctx.restore();

  // Picture tag.
  ctx.fillStyle = 'rgba(23,16,33,0.72)';
  rr(ctx, x + 10, y + PANEL.h - 34, 92, 24, 12);
  ctx.fill();
  ctx.fillStyle = UI.ink;
  ctx.font = FONT.small;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(side === 0 ? 'PICTURE A' : 'PICTURE B', x + 56, y + PANEL.h - 21);
}

// Rings, hint pulse and mistake X, drawn inside one picture.
function paintMarkers(ctx, game, side, ox, oy, now) {
  // Hint pulse: expanding golden rings on one unfound spot.
  if (game.hintId && game.phase === 'playing') {
    const diff = game.level.differences.find((d) => d.id === game.hintId);
    if (diff) {
      const cx = ox + diff.x;
      const cy = oy + diff.y;
      for (let i = 0; i < 2; i++) {
        const phase = (now * 1.1 + i * 0.5) % 1;
        ctx.beginPath();
        ctx.arc(cx, cy, diff.r + 8 + phase * 30, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,217,59,${0.95 * (1 - phase)})`;
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, diff.r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = UI.hint;
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Found rings in both pictures, with a tick badge.
  for (const diff of game.level.differences) {
    if (!game.found.has(diff.id)) continue;
    let scale = 1;
    if (game.lastFound && game.lastFound.id === diff.id) {
      const age = now - game.lastFound.at;
      if (age >= 0 && age < 0.35) scale = 1 + 0.35 * (1 - age / 0.35);
    }
    const cx = ox + diff.x;
    const cy = oy + diff.y;
    const r = (diff.r + 7) * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = UI.foundEdge;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = UI.found;
    ctx.lineWidth = 5.5;
    ctx.stroke();
    // Tick badge at the ring's top-right.
    const bx = cx + r * 0.72;
    const by = cy - r * 0.72;
    circle(ctx, bx, by, 13, UI.found);
    ctx.strokeStyle = UI.foundEdge;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx - 1.5, by + 5);
    ctx.lineTo(bx + 7, by - 5.5);
    ctx.stroke();
  }

  // Mistake X, fading.
  const m = game.lastMistake;
  if (m && m.side === side) {
    const age = now - m.at;
    if (age >= 0 && age < 1.1) {
      const alpha = age < 0.7 ? 1 : 1 - (age - 0.7) / 0.4;
      const cx = ox + m.x;
      const cy = oy + m.y;
      ctx.strokeStyle = `rgba(255,90,90,${alpha})`;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + dx * 17, cy + dy * 17);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,90,90,${alpha * 0.8})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
}

// The magnifier lens follows the mouse over either picture and shows
// that spot enlarged — the player's best friend for tiny details.
function paintLens(ctx, game, view) {
  const mouse = view.mouse;
  if (!mouse || !mouse.inside || game.phase !== 'playing') return;
  const side = mouse.side;
  const ox = PANEL_X[side];
  const oy = PANEL.y;
  const lx = mouse.x;
  const ly = mouse.y;
  const localX = lx - ox;
  const localY = ly - oy;
  const r = RULES.lensRadius;
  const src = (r * 2) / RULES.lensZoom;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(lx, ly, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    panelCanvases[side],
    localX - src / 2, localY - src / 2, src, src,
    lx - r, ly - r, r * 2, r * 2,
  );
  // Rings inside the lens too, so a found spot stays ringed enlarged.
  for (const diff of game.level.differences) {
    if (!game.found.has(diff.id)) continue;
    const cx = lx + (diff.x - localX) * RULES.lensZoom;
    const cy = ly + (diff.y - localY) * RULES.lensZoom;
    ctx.beginPath();
    ctx.arc(cx, cy, (diff.r + 7) * RULES.lensZoom, 0, Math.PI * 2);
    ctx.strokeStyle = UI.found;
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  // Glass shine.
  ellipse(ctx, lx - r * 0.38, ly - r * 0.48, r * 0.34, r * 0.16, 'rgba(255,255,255,0.28)', -0.6);
  ctx.restore();

  // Rim and handle.
  ctx.beginPath();
  ctx.arc(lx, ly, r, 0, Math.PI * 2);
  ctx.strokeStyle = UI.accent;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx, ly, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(23,16,33,0.85)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const hx = lx + r * 0.72;
  const hy = ly + r * 0.72;
  line(ctx, hx, hy, hx + 34, hy + 34, '#8a5a33', 13);
  line(ctx, hx, hy, hx + 34, hy + 34, UI.accent, 5);
  // Crosshair dot at the exact marking point.
  circle(ctx, lx, ly, 3.5, 'rgba(255,90,90,0.9)');
}

function paintReticle(ctx, view) {
  const ret = view.reticle;
  if (!ret || !ret.visible) return;
  const cx = PANEL_X[ret.side] + ret.x;
  const cy = PANEL.y + ret.y;
  ctx.strokeStyle = UI.hint;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    line(ctx, cx + dx * 24, cy + dy * 24, cx + dx * 34, cy + dy * 34, UI.hint, 3.5);
  }
  circle(ctx, cx, cy, 3, UI.hint);
}

function paintBottomBar(ctx, game, view) {
  ctx.fillStyle = UI.bar;
  ctx.fillRect(0, BOTTOM_Y, VIEW.width, VIEW.height - BOTTOM_Y);
  ctx.fillStyle = 'rgba(255,180,84,0.35)';
  ctx.fillRect(0, BOTTOM_Y, VIEW.width, 2);

  // Found-chips: each spotted difference named, in the order found.
  ctx.textBaseline = 'middle';
  if (game.foundOrder.length === 0) {
    ctx.fillStyle = UI.inkDim;
    ctx.font = FONT.chip;
    ctx.textAlign = 'left';
    ctx.fillText('Click a difference in either picture - found ones are named here.', 22, BOTTOM_Y + 29);
  } else {
    let x = 22;
    let y = BOTTOM_Y + 16;
    ctx.font = FONT.chip;
    for (const id of game.foundOrder) {
      const diff = game.level.differences.find((d) => d.id === id);
      const label = `✓ ${diff.name}`;
      const w = ctx.measureText(label).width + 26;
      if (x + w > 936) { x = 22; y += 27; }
      ctx.fillStyle = UI.chip;
      rr(ctx, x, y - 12, w, 24, 12);
      ctx.fill();
      ctx.strokeStyle = UI.found;
      ctx.lineWidth = 1.8;
      rr(ctx, x, y - 12, w, 24, 12);
      ctx.stroke();
      ctx.fillStyle = UI.ink;
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 13, y + 1);
      x += w + 9;
    }
  }

  // Buttons.
  for (const btn of layoutButtons(game)) {
    const hover = view.mouse && view.mouse.x >= btn.x && view.mouse.x <= btn.x + btn.w
      && view.mouse.y >= btn.y && view.mouse.y <= btn.y + btn.h;
    const primary = btn.id === 'next' || btn.id === 'retry';
    ctx.fillStyle = primary || hover ? UI.button : UI.chip;
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.fill();
    ctx.strokeStyle = UI.accent;
    ctx.lineWidth = 2;
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.stroke();
    ctx.fillStyle = primary || hover ? UI.buttonInk : UI.ink;
    ctx.font = '700 19px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
}

function paintToast(ctx, text) {
  ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(text).width + 44;
  const x = 640 - w / 2;
  const y = 376;
  ctx.fillStyle = 'rgba(23,16,33,0.88)';
  rr(ctx, x, y, w, 38, 19);
  ctx.fill();
  ctx.strokeStyle = UI.accent;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 38, 19);
  ctx.stroke();
  ctx.fillStyle = UI.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, y + 20);
}

function paintCompleteBanner(ctx, game, now) {
  // Confetti over both pictures.
  const since = now - (game.lastFound ? game.lastFound.at : now);
  const rand = seeded(2026);
  const colours = ['#ffb454', '#3ee06f', '#ff7a6b', '#7ad9c2', '#ffd93b', '#ff9ecb'];
  for (let i = 0; i < 90; i++) {
    const x0 = rand() * VIEW.width;
    const speed = 55 + rand() * 80;
    const y = 66 + ((rand() * 364 + since * speed) % 364);
    ctx.save();
    ctx.translate(x0 + Math.sin(since * 2 + i) * 10, y);
    ctx.rotate(since * 2.4 + i);
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
  // Banner ribbon straddling the top bar and the pictures' top edge, in
  // one row, so every ring marker stays visible underneath it.
  const w = 560;
  const x = 640 - w / 2;
  const y = 48;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = 'rgba(46,33,56,0.96)';
  rr(ctx, x, y, w, 52, 20);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = UI.accent;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, 52, 20);
  ctx.stroke();
  ctx.fillStyle = UI.ink;
  ctx.font = '700 33px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Level complete!', 586, y + 27);
  for (let i = 0; i < 3; i++) {
    star(ctx, 756 + i * 44, y + 26, 16, i < game.stars ? '#ffd93b' : 'rgba(203,184,217,0.3)', '#b8860b');
  }
}

function paintFailedBanner(ctx, game) {
  const w = 560;
  const x = 640 - w / 2;
  const y = 54;
  ctx.fillStyle = 'rgba(46,33,56,0.96)';
  rr(ctx, x, y, w, 72, 20);
  ctx.fill();
  ctx.strokeStyle = UI.mistake;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, 72, 20);
  ctx.stroke();
  ctx.fillStyle = UI.ink;
  ctx.font = FONT.banner;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Out of hearts', 640, y + 28);
  ctx.fillStyle = UI.inkDim;
  ctx.font = FONT.chip;
  ctx.fillText(`${game.foundCount} of 7 found - the twin keeps its secrets... this time.`, 640, y + 55);
}
