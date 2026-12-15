// Mouse and keyboard input for The Twin Windows.
//
// Mouse: the magnifier lens follows the pointer over either picture;
// a click marks that spot in whichever picture was clicked. Keyboard:
// arrow keys move a reticle (crossing the gap switches pictures),
// Enter marks, H spends a hint, R restarts, N goes to the next level
// once complete, M mutes.

import { VIEW, PANEL, PANEL_X } from './config.js';
import { layoutButtons } from './render.js';
import { playClick, toggleMute } from './audio.js';

export function createInput(canvas, game, view, announce) {
  // Convert a pointer event to logical 1280x480 coordinates.
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
    const ox = (rect.width - VIEW.width * scale) / 2;
    const oy = (rect.height - VIEW.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function panelAt(x, y) {
    for (const side of [0, 1]) {
      if (x >= PANEL_X[side] && x <= PANEL_X[side] + PANEL.w
        && y >= PANEL.y && y <= PANEL.y + PANEL.h) return side;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    const side = panelAt(p.x, p.y);
    view.mouse = { x: p.x, y: p.y, side, inside: side >= 0 };
    if (side >= 0) view.reticle.visible = false;
  });

  canvas.addEventListener('pointerleave', () => {
    view.mouse = { x: -999, y: -999, side: -1, inside: false };
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    for (const btn of layoutButtons(game)) {
      if (p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h) {
        pressButton(btn.id);
        return;
      }
    }
    const side = panelAt(p.x, p.y);
    if (side >= 0) {
      const result = game.mark(side, p.x - PANEL_X[side], p.y - PANEL.y);
      announce(game, result);
    }
  });

  function pressButton(id) {
    playClick();
    if (id === 'hint') { game.useHint(); announce(game, 'hint'); }
    if (id === 'restart' || id === 'retry') { game.restartLevel(); announce(game, 'restart'); }
    if (id === 'next') { game.nextLevel(); announce(game, 'next'); }
  }

  window.addEventListener('keydown', (event) => {
    const ret = view.reticle;
    const step = event.shiftKey ? 6 : 18;
    let handled = true;
    switch (event.key) {
      case 'ArrowLeft':
        ret.visible = true;
        ret.x -= step;
        if (ret.x < 0 && ret.side === 1) { ret.side = 0; ret.x = PANEL.w + ret.x; }
        break;
      case 'ArrowRight':
        ret.visible = true;
        ret.x += step;
        if (ret.x > PANEL.w && ret.side === 0) { ret.side = 1; ret.x -= PANEL.w; }
        break;
      case 'ArrowUp':
        ret.visible = true;
        ret.y -= step;
        break;
      case 'ArrowDown':
        ret.visible = true;
        ret.y += step;
        break;
      case 'Enter':
      case ' ':
        if (game.phase === 'complete') { game.nextLevel(); announce(game, 'next'); }
        else if (game.phase === 'failed') { game.restartLevel(); announce(game, 'restart'); }
        else if (ret.visible) announce(game, game.mark(ret.side, ret.x, ret.y));
        break;
      case 'h': case 'H':
        game.useHint(); announce(game, 'hint');
        break;
      case 'r': case 'R':
        game.restartLevel(); announce(game, 'restart');
        break;
      case 'n': case 'N':
        if (game.phase === 'complete') { game.nextLevel(); announce(game, 'next'); }
        break;
      case 'm': case 'M':
        view.muted = toggleMute();
        break;
      case '1': case '2': case '3':
        game.startLevel(Number(event.key) - 1);
        announce(game, 'restart');
        break;
      default:
        handled = false;
    }
    ret.x = Math.max(0, Math.min(PANEL.w, ret.x));
    ret.y = Math.max(0, Math.min(PANEL.h, ret.y));
    if (handled) event.preventDefault();
  });
}
