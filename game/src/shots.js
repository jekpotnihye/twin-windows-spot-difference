// Screenshot presets: ?shot=cover|harbor|hint|complete
//
// Each preset puts the real game into a fixed, representative state —
// same code paths a player reaches, with the clock held still — so the
// screenshots in screenshots/ are honest renders of the game itself.

import { PANEL, PANEL_X } from './config.js';

export function applyShotPreset(game, view, name) {
  if (name === 'cover') {
    // Dusk Street mid-game: three found and ringed in both pictures,
    // four still hiding, the lens hovering over the bakery sign.
    game.startLevel(0);
    game.now = 84;
    game.elapsed = 84;
    for (const id of ['cat-scarf', 'tower-clock', 'dark-window']) {
      game.found.add(id);
      game.foundOrder.push(id);
    }
    game.lastFound = { id: 'dark-window', at: 80 };
    game.message = '';
    view.mouse = lensOver(1, 474, 156);
  } else if (name === 'harbor') {
    // Harbor Morning, fresh: a different palette, nothing found yet,
    // timer and hearts on show, lens over the buoy.
    game.startLevel(1);
    game.now = 23;
    game.elapsed = 23;
    view.mouse = lensOver(0, 410, 238);
  } else if (name === 'hint') {
    // Greenhouse Noon: a hint pulsing on the butterfly, a fresh mistake
    // X on the other picture, two already found.
    game.startLevel(2);
    game.now = 67;
    game.elapsed = 67;
    for (const id of ['sunflower-colour', 'watering-can']) {
      game.found.add(id);
      game.foundOrder.push(id);
    }
    game.lastFound = { id: 'watering-can', at: 60 };
    game.mistakes = 1;
    game.hintsLeft = 2;
    game.hintId = 'butterfly';
    game.hintUntil = 99;
    game.lastMistake = { side: 1, x: 300, y: 120, at: 66.6 };
    game.message = '';
    view.mouse = { x: -999, y: -999, side: -1, inside: false };
  } else if (name === 'complete') {
    // Dusk Street finished: all seven ringed, three stars, next level.
    game.startLevel(0);
    game.now = 132;
    game.elapsed = 132;
    for (const diff of game.level.differences) {
      game.found.add(diff.id);
      game.foundOrder.push(diff.id);
    }
    game.lastFound = { id: 'awning-pattern', at: 131.2 };
    game.phase = 'complete';
    game.stars = 3;
    game.message = '';
    view.mouse = { x: -999, y: -999, side: -1, inside: false };
  } else {
    return false;
  }
  view.frozen = true;
  view.frozenNow = game.now;
  return true;
}

function lensOver(side, localX, localY) {
  return {
    x: PANEL_X[side] + localX,
    y: PANEL.y + localY,
    side,
    inside: true,
  };
}
