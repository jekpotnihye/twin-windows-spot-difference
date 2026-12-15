// Level 3 — Greenhouse Noon. One painter, two twins: `side` 0 is the
// original greenhouse, side 1 the altered one. Each difference is a single
// conditional keyed by the ids in levels.js.

import { rr, circle, ellipse, poly, line, vGradient, glow, seeded } from './draw-helpers.js';
import { isAltered } from './levels.js';

const W = 592;
const H = 332;
const FLOOR_Y = 300;

export function paintGreenhouseNoon(ctx, side, t) {
  const alt = isAltered(side);
  paintGlass(ctx);
  paintShelves(ctx, alt);
  paintSunflower(ctx, alt);
  paintHangingPot(ctx, alt);
  paintThermometer(ctx, alt);
  paintButterfly(ctx, alt, t);
  paintFloor(ctx, alt);
}

function paintGlass(ctx) {
  ctx.fillStyle = vGradient(ctx, 0, FLOOR_Y, [
    [0, '#fdf3d0'], [0.5, '#e8f3d8'], [1, '#cfe8c0'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // Sun blazing through the roof glass.
  glow(ctx, 470, 40, 150, '#ffd93b', 0.65);
  circle(ctx, 470, 36, 26, '#ffe9a3');
  // Arched glass panes and their frames.
  ctx.strokeStyle = 'rgba(94,140,110,0.55)';
  ctx.lineWidth = 4;
  for (let x = 0; x <= W; x += 74) line(ctx, x, 0, x, FLOOR_Y, 'rgba(94,140,110,0.55)', 4);
  for (const y of [74, 148, 222]) line(ctx, 0, y, W, y, 'rgba(94,140,110,0.55)', 4);
  ctx.beginPath();
  ctx.arc(W / 2, FLOOR_Y + 130, 430, Math.PI * 1.18, Math.PI * 1.82);
  ctx.strokeStyle = 'rgba(74,116,90,0.8)';
  ctx.lineWidth = 7;
  ctx.stroke();
  // Glass shine streaks.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  poly(ctx, [[120, 0], [170, 0], [90, 300], [40, 300]], 'rgba(255,255,255,0.20)');
  poly(ctx, [[330, 0], [356, 0], [276, 300], [250, 300]], 'rgba(255,255,255,0.14)');
  // Distant garden blobs behind the glass.
  const rand = seeded(31);
  for (let i = 0; i < 16; i++) {
    ellipse(ctx, rand() * W, 210 + rand() * 90, 30 + rand() * 36, 20 + rand() * 18, 'rgba(120,180,110,0.35)');
  }
}

function leaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(size * 0.5, -size * 0.45, size, -size * 0.2, size, 0);
  ctx.bezierCurveTo(size, size * 0.2, size * 0.5, size * 0.45, 0, 0);
  ctx.fillStyle = colour;
  ctx.fill();
  line(ctx, 0, 0, size * 0.92, 0, 'rgba(30,80,50,0.5)', 2);
  ctx.restore();
}

function pottedPlant(ctx, x, y, s, potColour, leafColour) {
  // y is the shelf/floor line the pot stands on.
  for (const [a, len] of [[-0.9, 1], [-0.45, 1.2], [0, 1.35], [0.45, 1.2], [0.9, 1]]) {
    leaf(ctx, x, y - 26 * s, 34 * s * len, a - Math.PI / 2 + Math.PI / 2 + a * 0.4, leafColour);
  }
  poly(ctx, [[x - 17 * s, y - 26 * s], [x + 17 * s, y - 26 * s], [x + 12 * s, y], [x - 12 * s, y]], potColour);
  ctx.fillStyle = potColour;
  rr(ctx, x - 19 * s, y - 32 * s, 38 * s, 9 * s, 3 * s); ctx.fill();
}

function paintShelves(ctx, alt) {
  // Two long shelves of plants.
  for (const y of [168, 252]) {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(24, y, 544, 9);
    ctx.fillStyle = '#a06a3c';
    ctx.fillRect(24, y, 544, 3);
    for (const x of [60, 300, 540]) {
      poly(ctx, [[x, y + 9], [x + 14, y + 9], [x, y + 24]], '#6b4a2f');
    }
  }
  pottedPlant(ctx, 62, 168, 0.85, '#c65a4a', '#3d9970');
  pottedPlant(ctx, 238, 168, 0.95, '#2e6f8e', '#2e8b57');
  cactus(ctx, 330, 168);
  pottedPlant(ctx, 392, 168, 0.8, '#e8a13a', '#57b26a');
  pottedPlant(ctx, 540, 168, 0.9, '#7a5aa8', '#3d9970');
  pottedPlant(ctx, 238, 252, 0.9, '#e8a13a', '#2e8b57');
  pottedPlant(ctx, 316, 252, 0.8, '#c65a4a', '#57b26a');
  // Seed packets in a tray.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(348, 232, 56, 20);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#ff7a6b', '#ffd93b', '#7ad9c2', '#ff9ecb'][i];
    rr(ctx, 352 + i * 13, 216, 11, 20, 2); ctx.fill();
    circle(ctx, 357 + i * 13, 224, 3, '#fdf6e9');
  }
  paintSeedSign(ctx, alt);
}

function cactus(ctx, x, y) {
  ctx.fillStyle = '#2e8b57';
  rr(ctx, x - 11, y - 58, 22, 34, 10); ctx.fill();
  rr(ctx, x - 26, y - 44, 12, 22, 6); ctx.fill();
  rr(ctx, x + 14, y - 50, 12, 26, 6); ctx.fill();
  ctx.fillStyle = '#c65a4a';
  poly(ctx, [[x - 17, y - 26], [x + 17, y - 26], [x + 12, y], [x - 12, y]], '#c65a4a');
  rr(ctx, x - 19, y - 32, 38, 9, 3); ctx.fill();
  circle(ctx, x, y - 62, 6, '#ff9ecb'); // cactus flower
  circle(ctx, x, y - 62, 2.5, '#ffd93b');
}

function paintSeedSign(ctx, alt) {
  // A little sign stuck in the shelf soil: its arrow flips in the twin.
  line(ctx, 424, 252, 424, 228, '#6b4a2f', 5);
  ctx.fillStyle = '#fdf6e9';
  rr(ctx, 386, 214, 76, 30, 6); ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  rr(ctx, 386, 214, 76, 30, 6); ctx.stroke();
  ctx.fillStyle = '#5f3c1f';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEEDS', 424, 226);
  const dir = alt ? -1 : 1; // difference: seed-sign
  line(ctx, 424 - 18 * dir, 238, 424 + 12 * dir, 238, '#2e8b57', 4);
  poly(ctx, [[424 + 22 * dir, 238], [424 + 10 * dir, 232], [424 + 10 * dir, 244]], '#2e8b57');
  // A frog keeping watch beside the sign.
  ellipse(ctx, 500, 244, 15, 10, '#57b26a');
  circle(ctx, 492, 236, 5.5, '#57b26a');
  circle(ctx, 504, 236, 5.5, '#57b26a');
  circle(ctx, 492, 236, 2.4, '#173d26');
  circle(ctx, 504, 236, 2.4, '#173d26');
  ctx.strokeStyle = '#173d26';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(498, 243, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
}

function paintSunflower(ctx, alt) {
  // The greenhouse's pride, in a big pot on the lower shelf.
  const x = 152;
  const y = 186;
  line(ctx, x, 252, x, y + 16, '#2e8b57', 7);
  leaf(ctx, x, 232, 40, -2.6, '#3d9970');
  leaf(ctx, x, 222, 36, -0.5, '#57b26a');
  // Difference: sunflower-colour — golden petals in one twin, pink in the
  // other.
  const petal = alt ? '#ff7ab0' : '#ffb703';
  const petalEdge = alt ? '#e0528c' : '#f08c00';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 30, y + Math.sin(a) * 30, 17, 8.5, petal, a);
  }
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) / 14) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 24, y + Math.sin(a) * 24, 13, 7, petalEdge, a);
  }
  circle(ctx, x, y, 21, '#7a4f24');
  const rand = seeded(8);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * 16;
    circle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 2, '#5f3c1f');
  }
  // Its pot.
  poly(ctx, [[x - 24, 224], [x + 24, 224], [x + 17, 252], [x - 17, 252]], '#2e6f8e');
  ctx.fillStyle = '#2e6f8e';
  rr(ctx, x - 27, 216, 54, 11, 4); ctx.fill();
}

function paintHangingPot(ctx, alt) {
  // A trailing plant hanging from the roof frame.
  const x = 94;
  const y = 82;
  line(ctx, x - 20, 0, x - 14, y - 12, '#8a5a33', 2.5);
  line(ctx, x + 20, 0, x + 14, y - 12, '#8a5a33', 2.5);
  line(ctx, x, 0, x, y - 14, '#8a5a33', 2.5);
  // Trailing leaves.
  for (const [dx, len] of [[-20, 34], [-8, 46], [6, 40], [18, 30]]) {
    ctx.strokeStyle = '#3d9970';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + dx * 0.5, y - 8);
    ctx.quadraticCurveTo(x + dx, y + len * 0.5, x + dx * 0.8, y + len);
    ctx.stroke();
    leaf(ctx, x + dx * 0.8, y + len, 15, 1.2, '#57b26a');
    leaf(ctx, x + dx * 0.9, y + len * 0.55, 12, 0.4, '#3d9970');
  }
  // Difference: hanging-pot — stripes in one twin, polka dots in the other.
  poly(ctx, [[x - 26, y - 14], [x + 26, y - 14], [x + 18, y + 20], [x - 18, y + 20]], '#e8a13a');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 14);
  ctx.lineTo(x + 26, y - 14);
  ctx.lineTo(x + 18, y + 20);
  ctx.lineTo(x - 18, y + 20);
  ctx.closePath();
  ctx.clip();
  if (alt) {
    for (const [dx, dy] of [[-14, -4], [2, -6], [15, -2], [-7, 9], [10, 11]]) {
      circle(ctx, x + dx, y + dy, 5.5, '#fdf6e9');
    }
  } else {
    ctx.fillStyle = '#fdf6e9';
    for (const dy of [-6, 4, 14]) ctx.fillRect(x - 28, y + dy, 56, 5);
  }
  ctx.restore();
  ellipse(ctx, x, y - 14, 26, 6, '#7a4f24'); // soil
  leaf(ctx, x - 6, y - 16, 24, -2.4, '#57b26a');
  leaf(ctx, x + 4, y - 18, 26, -0.7, '#3d9970');
}

function paintThermometer(ctx, alt) {
  // A round thermometer screwed to the frame.
  const x = 514;
  const y = 152;
  circle(ctx, x, y, 27, '#8a5a33');
  circle(ctx, x, y, 23, '#fdf6e9');
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
    line(ctx,
      x + Math.cos(a) * 16, y + Math.sin(a) * 16,
      x + Math.cos(a) * 20, y + Math.sin(a) * 20,
      i >= 5 ? '#d93b3b' : '#5f7a66', 2.5);
  }
  // Difference: thermometer — a mild reading in one twin, a hot one in the
  // other.
  const frac = alt ? 0.92 : 0.38;
  const a = Math.PI * 0.75 + frac * Math.PI * 1.5;
  line(ctx, x, y, x + Math.cos(a) * 17, y + Math.sin(a) * 17, '#d93b3b', 4);
  circle(ctx, x, y, 4, '#8a5a33');
  ctx.fillStyle = '#5f7a66';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('°C', x, y + 13);
}

function paintButterfly(ctx, alt, t) {
  // Difference: butterfly — visiting in one twin, gone in the other.
  if (alt) return;
  const x = 432;
  const y = 90 + Math.sin(t * 2.2) * 3;
  const flap = 0.75 + 0.25 * Math.sin(t * 9);
  for (const s of [-1, 1]) {
    ellipse(ctx, x + s * 17 * flap, y - 9, 19 * flap, 12, '#ff8c42', s * -0.5);
    ellipse(ctx, x + s * 14 * flap, y + 10, 15 * flap, 10, '#ffb703', s * 0.5);
    circle(ctx, x + s * 19 * flap, y - 11, 4.5, '#7a3b8f');
    circle(ctx, x + s * 13 * flap, y + 10, 3.5, '#7a3b8f');
  }
  ellipse(ctx, x, y, 5, 15, '#4a2c50');
  circle(ctx, x, y - 16, 5.5, '#4a2c50');
  ctx.strokeStyle = '#4a2c50';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x - 7, y - 24, 6, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 7, y - 24, 6, Math.PI * 1.3, Math.PI * 2.1); ctx.stroke();
  // A bee keeps it company either way.
  const bx = 356;
  const by = 116 + Math.sin(t * 3 + 2) * 4;
  ellipse(ctx, bx, by, 10, 7.5, '#ffd93b');
  line(ctx, bx - 3, by - 7, bx - 3, by + 7, '#4a2c50', 4);
  line(ctx, bx + 3, by - 7, bx + 3, by + 7, '#4a2c50', 4);
  ellipse(ctx, bx - 2, by - 10, 8, 4.5, 'rgba(255,255,255,0.8)', -0.5);
}

function paintFloor(ctx, alt) {
  ctx.fillStyle = '#d9b380';
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  ctx.fillStyle = '#c9a26b';
  for (let x = 0; x < W; x += 74) ctx.fillRect(x, FLOOR_Y, 3, H - FLOOR_Y);
  ctx.fillRect(0, FLOOR_Y, W, 4);

  // Difference: tulip-count — four tulips in one twin, three in the other.
  const tulips = [
    [52, '#ff7a6b'], [78, '#ffd93b'], [104, '#ff7ab0'], [130, '#ff8c42'],
  ];
  ctx.fillStyle = '#7a5aa8';
  poly(ctx, [[36, 306], [146, 306], [138, 332], [44, 332]], '#7a5aa8');
  for (let i = 0; i < tulips.length; i++) {
    if (alt && i === 2) continue;
    const [x, colour] = tulips[i];
    line(ctx, x, 308, x, 286, '#2e8b57', 4);
    leaf(ctx, x, 300, 18, -2.8, '#3d9970');
    poly(ctx, [
      [x - 9, 268], [x - 9, 284], [x, 290], [x + 9, 284], [x + 9, 268],
      [x + 4, 275], [x, 266], [x - 4, 275],
    ], colour);
  }

  // Difference: watering-can — teal in one twin, coral in the other.
  const can = alt ? '#ff7a5c' : '#1f9e9a';
  const canDark = alt ? '#d9542f' : '#14706d';
  const cx = 298;
  const cy = 300;
  poly(ctx, [[cx - 26, cy - 24], [cx + 24, cy - 24], [cx + 20, cy + 14], [cx - 22, cy + 14]], can);
  ellipse(ctx, cx - 1, cy - 24, 25, 6, canDark);
  line(ctx, cx - 24, cy - 12, cx - 52, cy - 34, can, 10); // spout
  ellipse(ctx, cx - 56, cy - 37, 10, 6, canDark, -0.7); // rose head
  ctx.strokeStyle = canDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx + 26, cy - 8, 17, -Math.PI * 0.45, Math.PI * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 26, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Water droplets from the rose.
  ctx.fillStyle = 'rgba(80,170,220,0.85)';
  for (const [dx, dy] of [[-66, -24], [-60, -14], [-70, -10], [-54, -26]]) {
    ellipse(ctx, cx + dx, cy + dy, 2.6, 4, 'rgba(80,170,220,0.85)');
  }

  // A stack of spare pots and a sack of soil on the right.
  for (let i = 0; i < 3; i++) {
    poly(ctx, [
      [486 - i * 2, 314 - i * 13], [522 + i * 2, 314 - i * 13],
      [516 + i * 2, 332 - i * 13], [492 - i * 2, 332 - i * 13],
    ], i % 2 ? '#c65a4a' : '#b0523f');
  }
  ctx.fillStyle = '#8a6a45';
  rr(ctx, 534, 292, 44, 40, 10); ctx.fill();
  ellipse(ctx, 556, 294, 20, 7, '#5f4630');
  ctx.fillStyle = '#fdf6e9';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SOIL', 556, 314);
}
