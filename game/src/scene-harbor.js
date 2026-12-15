// Level 2 — Harbor Morning. One painter, two twins: `side` 0 is the
// original harbour, side 1 the altered one. Each difference is a single
// conditional keyed by the ids in levels.js.

import { rr, circle, ellipse, poly, line, vGradient, glow, bird, seeded } from './draw-helpers.js';
import { isAltered } from './levels.js';

const W = 592;
const H = 332;
const SEA_Y = 196;

export function paintHarborMorning(ctx, side, t) {
  const alt = isAltered(side);
  paintSky(ctx, alt);
  paintSea(ctx, t);
  paintLighthouse(ctx, alt);
  paintMainBoat(ctx, alt);
  paintSmallBoat(ctx);
  paintBuoy(ctx, alt, t);
  paintDock(ctx, alt);
}

function paintSky(ctx, alt) {
  ctx.fillStyle = vGradient(ctx, 0, SEA_Y, [
    [0, '#a8d8ea'], [0.55, '#cfe9e4'], [0.85, '#fde8c9'], [1, '#ffd9a8'],
  ]);
  ctx.fillRect(0, 0, W, SEA_Y);
  // Morning sun, low and kind.
  glow(ctx, 96, 74, 96, '#ffd93b', 0.55);
  circle(ctx, 96, 74, 30, '#ffe9a3');
  circle(ctx, 96, 74, 24, '#fff3c9');
  // Soft clouds.
  for (const [x, y, s] of [[250, 48, 1], [430, 84, 0.75], [96, 140, 0.6]]) {
    ellipse(ctx, x, y, 54 * s, 15 * s, 'rgba(255,255,255,0.9)');
    ellipse(ctx, x + 34 * s, y + 6 * s, 38 * s, 11 * s, 'rgba(255,255,255,0.9)');
    ellipse(ctx, x - 38 * s, y + 7 * s, 34 * s, 10 * s, 'rgba(255,255,255,0.9)');
  }
  // Distant headland.
  poly(ctx, [[0, SEA_Y], [0, 168], [70, 150], [150, 166], [210, SEA_Y]], 'rgba(94,140,150,0.55)');
  poly(ctx, [[430, SEA_Y], [500, 158], [592, 172], [592, SEA_Y]], 'rgba(94,140,150,0.45)');
  // Gulls — and, in the altered twin, one extra gull.
  bird(ctx, 300, 66, 15, '#3d5a66');
  bird(ctx, 412, 40, 12, '#3d5a66');
  bird(ctx, 486, 70, 13, '#3d5a66');
  if (alt) bird(ctx, 362, 54, 17, '#3d5a66'); // difference: extra-gull
}

function paintSea(ctx, t) {
  ctx.fillStyle = vGradient(ctx, SEA_Y, H, [
    [0, '#5fb4b8'], [0.5, '#3d929e'], [1, '#2b7386'],
  ]);
  ctx.fillRect(0, SEA_Y, W, H - SEA_Y);
  // Sun glitter path.
  const rand = seeded(99);
  for (let i = 0; i < 26; i++) {
    const y = SEA_Y + 8 + rand() * 110;
    const spread = 14 + (y - SEA_Y) * 0.45;
    const x = 96 + (rand() - 0.5) * 2 * spread;
    ellipse(ctx, x, y, 8 + rand() * 14, 2.2, 'rgba(255,233,163,0.5)');
  }
  // Gentle wave strokes, drifting with time (the same in both twins).
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  const wrand = seeded(4242);
  for (let i = 0; i < 22; i++) {
    const x = wrand() * W + Math.sin(t * 0.8 + i) * 4;
    const y = SEA_Y + 14 + wrand() * 112;
    const len = 16 + wrand() * 22;
    ctx.beginPath();
    ctx.arc(x, y, len / 2, Math.PI * 1.08, Math.PI * 1.55);
    ctx.stroke();
  }
}

function paintLighthouse(ctx, alt) {
  // Rocky point and the lighthouse on the right.
  poly(ctx, [[452, 238], [592, 238], [592, 286], [470, 286], [452, 262]], '#6b7c84');
  poly(ctx, [[470, 238], [540, 214], [592, 232], [592, 238]], '#7d8f97');
  const x = 514;
  // Difference: lighthouse-stripes — red bands in one twin, teal in the
  // other.
  const band = alt ? '#1f9e9a' : '#d93b3b';
  for (let i = 0; i < 5; i++) {
    const yTop = 86 + i * 28;
    const wTop = 30 - i * 1.6;
    const wBot = 30 - (i + 1) * 1.6;
    poly(ctx, [
      [x - wBot, yTop + 28], [x - wTop, yTop], [x + wTop, yTop], [x + wBot, yTop + 28],
    ], i % 2 === 0 ? band : '#fdf6e9');
  }
  ctx.fillStyle = '#3d5a66';
  ctx.fillRect(x - 17, 68, 34, 20); // lamp room
  ctx.fillStyle = '#ffd93b';
  ctx.fillRect(x - 11, 72, 22, 12);
  glow(ctx, x, 78, 40, '#ffd93b', 0.4);
  poly(ctx, [[x - 22, 70], [x + 22, 70], [x, 46]], '#2b3f47'); // cap
  circle(ctx, x, 44, 4, '#2b3f47');
  // Door and a tiny window.
  ctx.fillStyle = '#2b3f47';
  rr(ctx, x - 8, 196, 16, 30, 7); ctx.fill();
  circle(ctx, x, 150, 6, '#2b3f47');
  circle(ctx, x, 150, 4, '#ffd93b');
}

function paintMainBoat(ctx, alt) {
  const hullY = 252;
  // Reflection.
  ellipse(ctx, 212, hullY + 30, 86, 8, 'rgba(255,255,255,0.22)');
  // Mast and rigging.
  line(ctx, 224, hullY - 6, 224, 52, '#6b4a2f', 5);
  line(ctx, 224, 58, 140, hullY - 8, 'rgba(61,90,102,0.7)', 2);
  line(ctx, 224, 58, 300, hullY - 8, 'rgba(61,90,102,0.7)', 2);
  // Difference: mast-flag — the pennant streams one way in each twin.
  const dir = alt ? -1 : 1;
  poly(ctx, [
    [224, 52], [224 + 38 * dir, 60], [224, 70],
  ], '#ffb454');
  // Difference: sail-colour — cream canvas in one twin, coral in the other.
  const sail = alt ? '#ff7a5c' : '#fdf6e9';
  const sailShade = alt ? '#e05a3e' : '#ecdcbc';
  poly(ctx, [[218, 66], [218, 196], [140, 196]], sail); // mainsail
  poly(ctx, [[218, 66], [218, 196], [176, 196]], sailShade);
  poly(ctx, [[232, 78], [232, 196], [296, 196]], '#fdf6e9'); // jib
  poly(ctx, [[232, 78], [232, 196], [264, 196]], '#ecdcbc');
  line(ctx, 132, 200, 304, 200, '#6b4a2f', 5); // boom
  // Hull with a painted stripe and portholes.
  poly(ctx, [[128, hullY - 44], [312, hullY - 44], [288, hullY + 6], [156, hullY + 6]], '#2e6f8e');
  poly(ctx, [[128, hullY - 44], [312, hullY - 44], [306, hullY - 30], [136, hullY - 30]], '#ffb454');
  for (const px of [176, 212, 248]) {
    circle(ctx, px, hullY - 14, 7, '#fdf6e9');
    circle(ctx, px, hullY - 14, 4.5, '#2b3f47');
  }
  ctx.fillStyle = '#fdf6e9';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MORNING STAR', 220, hullY - 37);
}

function paintSmallBoat(ctx) {
  // A little rowing boat further out.
  const x = 392;
  const y = 226;
  ellipse(ctx, x, y + 14, 44, 5, 'rgba(255,255,255,0.2)');
  poly(ctx, [[x - 42, y - 8], [x + 42, y - 8], [x + 28, y + 10], [x - 28, y + 10]], '#c65a4a');
  poly(ctx, [[x - 42, y - 8], [x + 42, y - 8], [x + 38, y - 1], [x - 38, y - 1]], '#fdf6e9');
  line(ctx, x + 6, y - 8, x + 34, y + 8, '#6b4a2f', 4); // oar
  circle(ctx, x - 12, y - 16, 7, '#f2c49b'); // fisher
  poly(ctx, [[x - 20, y - 8], [x - 4, y - 8], [x - 7, y - 20], [x - 17, y - 20]], '#2e6f6a');
  ellipse(ctx, x - 12, y - 22, 11, 3.5, '#ffb454'); // hat brim
}

function paintBuoy(ctx, alt, t) {
  // Difference: missing-buoy — present in one twin, gone in the other.
  if (alt) {
    ellipse(ctx, 418, 272, 26, 5, 'rgba(255,255,255,0.25)');
    return;
  }
  const bob = Math.sin(t * 1.6) * 2.5;
  const x = 418;
  const y = 258 + bob;
  ellipse(ctx, x, 276, 30, 5.5, 'rgba(255,255,255,0.35)');
  poly(ctx, [[x - 17, y + 14], [x + 17, y + 14], [x + 10, y - 8], [x - 10, y - 8]], '#d93b3b');
  poly(ctx, [[x - 14, y + 4], [x + 14, y + 4], [x + 12, y - 3], [x - 12, y - 3]], '#fdf6e9');
  line(ctx, x, y - 8, x, y - 24, '#2b3f47', 4);
  circle(ctx, x, y - 28, 7, '#ffd93b');
  glow(ctx, x, y - 28, 22, '#ffd93b', 0.45);
}

function paintDock(ctx, alt) {
  // Wooden dock across the foreground.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 300, W, 32);
  ctx.fillStyle = '#a06a3c';
  ctx.fillRect(0, 300, W, 7);
  ctx.strokeStyle = 'rgba(80,48,20,0.6)';
  ctx.lineWidth = 2;
  for (let x = 36; x < W; x += 52) line(ctx, x, 302, x, 332, 'rgba(80,48,20,0.6)', 2);
  for (const x of [150, 330, 452]) { // mooring posts
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(x - 7, 276, 14, 30);
    ellipse(ctx, x, 276, 8, 4, '#8a5a33');
  }
  // Coiled rope.
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 4;
  for (const r of [13, 8]) {
    ctx.beginPath();
    ctx.ellipse(352, 316, r + 6, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  paintHut(ctx, alt);
  paintCrates(ctx, alt);
  // A gull standing on a post, watching.
  gullOnPost(ctx, 452, 276);
}

function paintHut(ctx, alt) {
  // The harbour hut on the left of the dock.
  ctx.fillStyle = '#7a9e7e';
  ctx.fillRect(30, 216, 108, 86);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 46; x < 138; x += 18) ctx.fillRect(x, 216, 3, 86);
  poly(ctx, [[20, 218], [84, 184], [148, 218]], '#5f3c1f');
  // Difference: hut-window — lamplit in one twin, dark in the other.
  ctx.fillStyle = '#2b3f47';
  rr(ctx, 63, 217, 42, 42, 4); ctx.fill();
  ctx.fillStyle = alt ? '#33505c' : '#ffd93b';
  rr(ctx, 67, 221, 34, 34, 3); ctx.fill();
  if (!alt) glow(ctx, 84, 238, 42, '#ffd93b', 0.4);
  line(ctx, 84, 221, 84, 255, '#2b3f47', 3);
  line(ctx, 67, 238, 101, 238, '#2b3f47', 3);
  // Door with a fish sign.
  ctx.fillStyle = '#5f3c1f';
  rr(ctx, 110, 248, 24, 54, 8); ctx.fill();
  circle(ctx, 128, 276, 3, '#ffd93b');
  ctx.fillStyle = '#fdf6e9';
  rr(ctx, 36, 196, 52, 20, 5); ctx.fill();
  ctx.fillStyle = '#2e6f8e';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FISH', 62, 207);
}

function paintCrates(ctx, alt) {
  // Difference: crate-stack — three crates in one twin, two in the other.
  crate(ctx, 478, 268, 34);
  crate(ctx, 514, 268, 34);
  if (!alt) crate(ctx, 496, 236, 34);
  // Barrels beside them.
  for (const x of [420, 448]) {
    ctx.fillStyle = '#a06a3c';
    rr(ctx, x - 13, 268, 26, 34, 7); ctx.fill();
    ctx.strokeStyle = '#5f3c1f';
    ctx.lineWidth = 3;
    line(ctx, x - 13, 278, x + 13, 278, '#5f3c1f', 3);
    line(ctx, x - 13, 292, x + 13, 292, '#5f3c1f', 3);
  }
}

function crate(ctx, x, y, s) {
  ctx.fillStyle = '#b07a42';
  ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = '#7a4f24';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, s, s);
  line(ctx, x, y, x + s, y + s, '#7a4f24', 2.5);
  line(ctx, x + s, y, x, y + s, '#7a4f24', 2.5);
}

function gullOnPost(ctx, x, y) {
  ellipse(ctx, x, y - 12, 15, 10, '#fdf6e9');
  circle(ctx, x + 12, y - 22, 8, '#fdf6e9');
  poly(ctx, [[x + 19, y - 22], [x + 30, y - 19], [x + 19, y - 17]], '#ffb454');
  circle(ctx, x + 14, y - 24, 1.8, '#2b3f47');
  ellipse(ctx, x - 4, y - 14, 10, 6, '#c9d6da', -0.3);
  line(ctx, x - 2, y - 3, x - 2, y, '#ffb454', 2.5);
  line(ctx, x + 4, y - 3, x + 4, y, '#ffb454', 2.5);
}
