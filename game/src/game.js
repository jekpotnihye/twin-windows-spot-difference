// Game state and rules for The Twin Windows.
//
// A level is one scene shown as two near-identical pictures. The player
// marks a difference by clicking it in EITHER picture (or with the
// keyboard reticle). Found differences ring in both pictures and join the
// found-list by name. Three mistakes — each also costing ten seconds —
// end the level; three hints pulse one unfound spot. Stars reward a
// quick, careful finish.

import { LEVELS } from './levels.js';
import { RULES } from './config.js';
import { playFound, playMistake, playHint, playComplete } from './audio.js';

export class TwinWindowsGame {
  constructor() {
    this.levelIndex = 0;
    this.totalStars = 0;
    this.bestTimes = [null, null, null];
    this.startLevel(0);
  }

  startLevel(index) {
    this.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.found = new Set(); // ids of differences spotted
    this.foundOrder = []; // ids in the order spotted, for the chips row
    this.mistakes = 0;
    this.hintsLeft = RULES.hintsPerLevel;
    this.elapsed = 0; // seconds on the clock, penalties included
    this.phase = 'playing'; // playing | complete | failed
    this.hintId = null; // difference currently pulsing, if any
    this.hintUntil = 0; // clock time the pulse ends
    this.lastMistake = null; // {side, x, y, at} for the red X and shake
    this.lastFound = null; // {id, at} for the ring pop animation
    this.message = '';
    this.messageUntil = 0;
    this.stars = 0;
  }

  get foundCount() {
    return this.found.size;
  }

  get remainCount() {
    return this.level.differences.length - this.found.size;
  }

  get heartsLeft() {
    return RULES.maxMistakes - this.mistakes;
  }

  counterText() {
    return `${this.foundCount} of ${this.level.differences.length} found - ${this.remainCount} remain`;
  }

  // Advance the clock. `now` is a monotonically increasing seconds value
  // supplied by the main loop (or by the screenshot presets).
  update(dt, now) {
    this.now = now;
    if (this.phase === 'playing') this.elapsed += dt;
    if (this.hintId && now > this.hintUntil) this.hintId = null;
  }

  // The player marked panel-local point (x, y) on picture `side`.
  // Returns 'found' | 'mistake' | 'already' | 'ignored'.
  mark(side, x, y) {
    if (this.phase !== 'playing') return 'ignored';
    const now = this.now ?? 0;
    let nearest = null;
    let nearestDist = Infinity;
    for (const diff of this.level.differences) {
      const d = Math.hypot(x - diff.x, y - diff.y);
      if (d < nearestDist) { nearestDist = d; nearest = diff; }
    }
    if (nearest && nearestDist <= nearest.r + RULES.clickSlack) {
      if (this.found.has(nearest.id)) {
        this.say(`Already found: ${nearest.name}`, now);
        return 'already';
      }
      this.found.add(nearest.id);
      this.foundOrder.push(nearest.id);
      this.lastFound = { id: nearest.id, at: now };
      if (this.hintId === nearest.id) this.hintId = null;
      this.say(`Found ${nearest.name}!`, now);
      if (this.remainCount === 0) this.completeLevel();
      else playFound();
      return 'found';
    }
    // A wrong mark: shake, red X, a heart and ten seconds gone.
    this.mistakes += 1;
    this.elapsed += RULES.mistakePenaltySeconds;
    this.lastMistake = { side, x, y, at: now };
    playMistake();
    if (this.mistakes >= RULES.maxMistakes) {
      this.phase = 'failed';
      this.say('Out of hearts - press R to try the level again', now, 99);
    } else {
      this.say(`Not there - +${RULES.mistakePenaltySeconds}s, ${this.heartsLeft} ${this.heartsLeft === 1 ? 'heart' : 'hearts'} left`, now);
    }
    return 'mistake';
  }

  // Pulse one unfound difference in both pictures.
  useHint() {
    if (this.phase !== 'playing' || this.hintsLeft <= 0) return null;
    const unfound = this.level.differences.filter((d) => !this.found.has(d.id));
    if (unfound.length === 0) return null;
    // Hint the unfound difference furthest from the ones already found,
    // so it genuinely opens up a new corner of the picture.
    let best = unfound[0];
    let bestScore = -1;
    for (const diff of unfound) {
      let score = 400;
      for (const id of this.found) {
        const other = this.level.differences.find((d) => d.id === id);
        score = Math.min(score, Math.hypot(diff.x - other.x, diff.y - other.y));
      }
      if (score > bestScore) { bestScore = score; best = diff; }
    }
    this.hintsLeft -= 1;
    this.hintId = best.id;
    this.hintUntil = (this.now ?? 0) + RULES.hintPulseSeconds;
    this.say('A hint pulses in both pictures', this.now ?? 0);
    playHint();
    return best;
  }

  completeLevel() {
    this.phase = 'complete';
    // Stars: one for finishing, one for no mistakes, one for speed.
    this.stars = 1 + (this.mistakes === 0 ? 1 : 0) + (this.elapsed <= 150 ? 1 : 0);
    this.totalStars += this.stars;
    const prev = this.bestTimes[this.levelIndex];
    if (prev === null || this.elapsed < prev) this.bestTimes[this.levelIndex] = this.elapsed;
    this.say('Level complete!', this.now ?? 0, 99);
    playComplete();
  }

  nextLevel() {
    this.startLevel(this.levelIndex + 1);
  }

  restartLevel() {
    this.startLevel(this.levelIndex);
  }

  say(text, now, seconds = 2.6) {
    this.message = text;
    this.messageUntil = now + seconds;
  }

  // Plain-data snapshot for the play-test harness and screen readers.
  snapshot() {
    return {
      game: 'The Twin Windows',
      level: this.levelIndex + 1,
      levelName: this.level.name,
      phase: this.phase,
      counter: this.counterText(),
      found: [...this.foundOrder],
      remain: this.remainCount,
      mistakes: this.mistakes,
      heartsLeft: this.heartsLeft,
      hintsLeft: this.hintsLeft,
      hintId: this.hintId,
      elapsedSeconds: Math.round(this.elapsed),
      stars: this.stars,
      totalStars: this.totalStars,
      message: this.message,
      differences: this.level.differences.map((d) => ({
        id: d.id, name: d.name, kind: d.kind, x: d.x, y: d.y, r: d.r,
        found: this.found.has(d.id),
      })),
    };
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
