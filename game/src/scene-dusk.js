// Level 1 — Dusk Street. One painter, two twins: `side` 0 is the original
// lane, side 1 the altered one. Each of the seven differences is a single
// conditional below, keyed by the ids in levels.js.

import { rr, circle, ellipse, poly, line, vGradient, glow, bird, seeded } from './draw-helpers.js';
import { isAltered } from './levels.js';

const W = 592;
const H = 332;
const STREET_Y = 288;

export function paintDuskStreet(ctx, side, t) {
  const alt = isAltered(side);
  paintSky(ctx, alt);
  paintBuildings(ctx, alt);
  paintClockTower(ctx, alt);
  paintBakery(ctx, alt);
  paintLanternString(ctx, alt, t);
  paintStreet(ctx);
  paintCat(ctx, alt);
}

function paintSky(ctx, alt) {
  ctx.fillStyle = vGradient(ctx, 0, STREET_Y, [
    [0, '#2b2350'], [0.45, '#6d3560'], [0.78, '#c65a4a'], [1, '#e88a4a'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // Early stars in the deep part of the sky.
  const rand = seeded(1234);
  for (let i = 0; i < 46; i++) {
    const x = rand() * W;
    const y = rand() * 110;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    circle(ctx, x, y, 1.4, '#ffe9c9');
  }
  ctx.globalAlpha = 1;
  // Low sun glow behind the rooftops.
  glow(ctx, 300, 236, 190, '#ffb454', 0.5);
  circle(ctx, 300, 248, 34, '#ffd27a');
  // Drifting dusk clouds.
  for (const [x, y, s] of [[96, 84, 1], [452, 66, 0.8], [540, 104, 0.65]]) {
    ctx.fillStyle = 'rgba(58,36,82,0.75)';
    ellipse(ctx, x, y, 52 * s, 13 * s, 'rgba(58,36,82,0.75)');
    ellipse(ctx, x + 30 * s, y + 5 * s, 38 * s, 10 * s, 'rgba(58,36,82,0.75)');
    ellipse(ctx, x - 34 * s, y + 6 * s, 34 * s, 9 * s, 'rgba(58,36,82,0.75)');
  }
  // Birds heading home — and, in the altered twin, one extra bird.
  bird(ctx, 62, 68, 18, '#120c1e');
  bird(ctx, 102, 50, 14, '#120c1e');
  bird(ctx, 204, 74, 16, '#120c1e');
  if (alt) bird(ctx, 152, 58, 20, '#120c1e'); // difference: extra-bird
}

function windowUnit(ctx, x, y, w, h, lit) {
  ctx.fillStyle = '#241a2e';
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 4); ctx.fill();
  ctx.fillStyle = lit ? '#ffd27a' : '#33264a';
  rr(ctx, x, y, w, h, 3); ctx.fill();
  if (lit) glow(ctx, x + w / 2, y + h / 2, w * 1.15, '#ffb454', 0.28);
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#241a2e', 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#241a2e', 3);
  if (lit) { // curtain corners
    poly(ctx, [[x, y], [x + w * 0.34, y], [x, y + h * 0.42]], '#e2703a');
    poly(ctx, [[x + w, y], [x + w * 0.66, y], [x + w, y + h * 0.42]], '#e2703a');
  }
}

function paintBuildings(ctx, alt) {
  // Left house.
  ctx.fillStyle = '#4a2c50';
  ctx.fillRect(0, 132, 132, STREET_Y - 132);
  poly(ctx, [[-6, 134], [66, 96], [138, 134]], '#33203f');
  ctx.fillRect(96, 84, 16, 34); // chimney
  smokeCurl(ctx, 104, 78);
  windowUnit(ctx, 24, 156, 30, 40, true);
  windowUnit(ctx, 78, 156, 30, 40, false);
  windowUnit(ctx, 24, 222, 30, 40, false);
  door(ctx, 82, 232, '#7a3b4f');

  // Mid-left house — holds the window that goes dark in the twin.
  ctx.fillStyle = '#5b3355';
  ctx.fillRect(132, 108, 128, STREET_Y - 108);
  poly(ctx, [[126, 110], [196, 74], [266, 110]], '#3d2447');
  windowUnit(ctx, 148, 128, 26, 34, true);
  windowUnit(ctx, 222, 128, 26, 34, true);
  windowUnit(ctx, 178, 143, 36, 46, !alt); // difference: dark-window
  windowUnit(ctx, 148, 216, 26, 34, false);
  windowUnit(ctx, 222, 216, 26, 34, true);
  door(ctx, 184, 236, '#2e6f6a');

  // Mid-right house, partly behind the bakery.
  ctx.fillStyle = '#53304e';
  ctx.fillRect(338, 122, 74, STREET_Y - 122);
  poly(ctx, [[332, 124], [375, 90], [418, 124]], '#382242');
  windowUnit(ctx, 356, 142, 28, 36, true);
  windowUnit(ctx, 356, 206, 28, 36, false);

  // A lamppost between tower and shop.
  lamppost(ctx, 352, STREET_Y);
}

function smokeCurl(ctx, x, y) {
  ctx.strokeStyle = 'rgba(253,243,227,0.5)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 8, y - 14, x + 10, y - 20, x + 2, y - 34);
  ctx.stroke();
}

function door(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  rr(ctx, x, y, 34, STREET_Y - y, 14); ctx.fill();
  circle(ctx, x + 26, y + 28, 3.5, '#ffd27a');
  ctx.fillStyle = 'rgba(255,210,122,0.85)';
  rr(ctx, x + 8, y + 8, 18, 16, 6); ctx.fill();
}

function lamppost(ctx, x, groundY) {
  line(ctx, x, groundY, x, groundY - 104, '#241a2e', 6);
  glow(ctx, x, groundY - 116, 44, '#ffb454', 0.55);
  circle(ctx, x, groundY - 116, 11, '#ffe3a3');
  poly(ctx, [[x - 15, groundY - 122], [x + 15, groundY - 122], [x, groundY - 140]], '#241a2e');
}

function paintClockTower(ctx, alt) {
  ctx.fillStyle = '#66406a';
  ctx.fillRect(262, 52, 76, STREET_Y - 52);
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(262, 52, 14, STREET_Y - 52);
  poly(ctx, [[254, 56], [300, 14], [346, 56]], '#33203f'); // spire
  line(ctx, 300, 14, 300, 2, '#ffd27a', 3);
  circle(ctx, 300, 4, 4, '#ffd27a');
  // The clock face.
  glow(ctx, 300, 76, 46, '#ffd27a', 0.35);
  circle(ctx, 300, 76, 30, '#241a2e');
  circle(ctx, 300, 76, 26, '#fdf3e3');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(ctx, 300 + Math.sin(a) * 21, 76 - Math.cos(a) * 21, i % 3 === 0 ? 2.6 : 1.5, '#66406a');
  }
  // Difference: tower-clock — six o'clock in one twin, quarter past nine
  // in the other.
  const hourAngle = alt ? (9.25 / 12) * Math.PI * 2 : (6 / 12) * Math.PI * 2;
  const minuteAngle = alt ? (15 / 60) * Math.PI * 2 : 0;
  line(ctx, 300, 76, 300 + Math.sin(hourAngle) * 14, 76 - Math.cos(hourAngle) * 14, '#241a2e', 5);
  line(ctx, 300, 76, 300 + Math.sin(minuteAngle) * 20, 76 - Math.cos(minuteAngle) * 20, '#c65a4a', 4);
  circle(ctx, 300, 76, 4, '#241a2e');
  windowUnit(ctx, 286, 128, 28, 40, true);
  windowUnit(ctx, 286, 190, 28, 40, false);
  door(ctx, 283, 238, '#7a3b4f');
}

function paintBakery(ctx, alt) {
  // The bakery building on the right.
  ctx.fillStyle = '#6b3a56';
  ctx.fillRect(412, 112, 180, STREET_Y - 112);
  poly(ctx, [[404, 114], [502, 76], [600, 114]], '#3d2447');
  ctx.fillRect(548, 66, 16, 32);
  smokeCurl(ctx, 556, 60);
  windowUnit(ctx, 540, 128, 30, 38, true);

  // Hanging sign: the arrow points one way in each twin.
  line(ctx, 428, 112, 428, 128, '#241a2e', 4);
  line(ctx, 520, 112, 520, 128, '#241a2e', 4);
  ctx.fillStyle = '#fdf3e3';
  rr(ctx, 416, 128, 116, 42, 8); ctx.fill();
  ctx.strokeStyle = '#7a3b4f';
  ctx.lineWidth = 3;
  rr(ctx, 416, 128, 116, 42, 8); ctx.stroke();
  ctx.fillStyle = '#7a3b4f';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAKERY', 474, 142);
  const dir = alt ? -1 : 1; // difference: bakery-sign
  const ax = 474;
  line(ctx, ax - 26 * dir, 159, ax + 20 * dir, 159, '#c65a4a', 5);
  poly(ctx, [
    [ax + 32 * dir, 159], [ax + 16 * dir, 150], [ax + 16 * dir, 168],
  ], '#c65a4a');

  // Shopfront and its awning.
  ctx.fillStyle = '#3d2447';
  rr(ctx, 428, 248, 148, 40, 4); ctx.fill();
  ctx.fillStyle = '#ffd27a';
  rr(ctx, 434, 253, 64, 30, 3); ctx.fill();
  rr(ctx, 506, 253, 64, 30, 3); ctx.fill();
  glow(ctx, 502, 266, 90, '#ffb454', 0.3);
  // Bread silhouettes in the window.
  for (const bx of [448, 472, 522, 546]) ellipse(ctx, bx, 272, 11, 7, '#b4662f');

  // Difference: awning-pattern — stripes in one twin, polka dots in the
  // other.
  const awn = [[404, 220], [552, 220], [566, 246], [392, 246]];
  poly(ctx, awn, alt ? '#2e6f6a' : '#fdf3e3');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(awn[0][0], awn[0][1]);
  for (let i = 1; i < awn.length; i++) ctx.lineTo(awn[i][0], awn[i][1]);
  ctx.closePath();
  ctx.clip();
  if (alt) {
    for (let x = 408; x < 566; x += 26) {
      circle(ctx, x, 228, 6, '#fdf3e3');
      circle(ctx, x + 13, 240, 6, '#ffd27a');
    }
  } else {
    ctx.fillStyle = '#c65a4a';
    for (let x = 404; x < 566; x += 32) ctx.fillRect(x, 218, 16, 30);
  }
  ctx.restore();
  line(ctx, 392, 246, 566, 246, 'rgba(36,26,46,0.55)', 3);
}

function paintLanternString(ctx, alt, t) {
  // A string of lanterns sagging across the lane.
  const p0 = [10, 22];
  const p1 = [296, 86];
  const p2 = [582, 22];
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
  ctx.strokeStyle = 'rgba(36,26,46,0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const colours = ['#ffb454', '#ff7a6b', '#ffd93b', '#7ad9c2'];
  for (let i = 0; i <= 11; i++) {
    const u = 0.06 + i * 0.08;
    const x = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0];
    const y = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1];
    if (alt && i === 8) continue; // difference: missing-lantern
    const flicker = 0.9 + 0.1 * Math.sin(t * 3 + i * 1.7);
    glow(ctx, x, y + 9, 20 * flicker, colours[i % 4], 0.5);
    line(ctx, x, y, x, y + 4, '#241a2e', 2);
    ellipse(ctx, x, y + 11, 7.5, 9, colours[i % 4]);
    ellipse(ctx, x - 2, y + 8, 2.5, 3.5, 'rgba(255,255,255,0.55)');
  }
}

function paintStreet(ctx) {
  ctx.fillStyle = '#3a2a4a';
  ctx.fillRect(0, STREET_Y, W, H - STREET_Y);
  ctx.fillStyle = '#4a3560';
  ctx.fillRect(0, STREET_Y, W, 5);
  // Cobbles.
  const rand = seeded(77);
  for (let i = 0; i < 60; i++) {
    const x = rand() * W;
    const y = STREET_Y + 8 + rand() * 32;
    ellipse(ctx, x, y, 12 + rand() * 10, 3.5, 'rgba(253,243,227,0.09)');
  }
  // A puddle catching the lamplight.
  ellipse(ctx, 352, 316, 46, 7, 'rgba(255,180,84,0.35)');
  ellipse(ctx, 352, 316, 30, 4.5, 'rgba(255,227,163,0.5)');
  // Crates by the bakery door.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(382, 262, 26, 26);
  ctx.fillRect(388, 238, 22, 24);
  ctx.strokeStyle = '#5f3c1f';
  ctx.lineWidth = 2;
  ctx.strokeRect(382, 262, 26, 26);
  ctx.strokeRect(388, 238, 22, 24);
  // A bicycle leaning by the lamppost.
  bicycle(ctx, 300, 312);
  // Planters with dusk flowers.
  for (const x of [168, 246]) {
    ctx.fillStyle = '#7a3b4f';
    poly(ctx, [[x - 14, 300], [x + 14, 300], [x + 10, 318], [x - 10, 318]], '#7a3b4f');
    for (const [dx, dy, c] of [[-8, -8, '#ff7a6b'], [0, -13, '#ffd93b'], [9, -8, '#ff9ecb']]) {
      circle(ctx, x + dx, 300 + dy, 5.5, c);
    }
    ellipse(ctx, x, 296, 15, 6, '#2e6f5a');
  }
}

function bicycle(ctx, x, y) {
  ctx.strokeStyle = '#171021';
  ctx.lineWidth = 3.5;
  for (const wx of [x - 20, x + 22]) {
    ctx.beginPath();
    ctx.arc(wx, y, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  line(ctx, x - 20, y, x - 2, y - 16, '#171021', 3.5);
  line(ctx, x - 2, y - 16, x + 22, y, '#171021', 3.5);
  line(ctx, x - 2, y - 16, x + 2, y, '#171021', 3.5);
  line(ctx, x + 22, y, x + 18, y - 20, '#171021', 3.5);
  line(ctx, x - 8, y - 20, x + 2, y - 20, '#171021', 4);
}

function paintCat(ctx, alt) {
  // A low garden wall, and the lane's cat sitting on it in a scarf.
  ctx.fillStyle = '#53304e';
  ctx.fillRect(18, 298, 148, 34);
  ctx.fillStyle = '#66406a';
  ctx.fillRect(14, 292, 156, 10);
  ctx.strokeStyle = 'rgba(36,26,46,0.5)';
  ctx.lineWidth = 2;
  for (let x = 44; x < 166; x += 30) line(ctx, x, 302, x, 332, 'rgba(36,26,46,0.5)', 2);

  const fur = '#e8873a';
  const furDark = '#c96a28';
  // Tail curling round.
  ctx.strokeStyle = fur;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(118, 288);
  ctx.bezierCurveTo(148, 292, 150, 268, 132, 262);
  ctx.stroke();
  line(ctx, 140, 274, 146, 282, furDark, 5);
  // Body and head.
  ellipse(ctx, 92, 272, 27, 24, fur);
  ellipse(ctx, 92, 280, 17, 15, '#f7c489');
  circle(ctx, 92, 240, 20, fur);
  poly(ctx, [[76, 228], [80, 208], [92, 224]], fur); // ears
  poly(ctx, [[108, 228], [104, 208], [92, 224]], fur);
  poly(ctx, [[79, 224], [81, 214], [88, 222]], '#ff9ecb');
  poly(ctx, [[105, 224], [103, 214], [96, 222]], '#ff9ecb');
  // Stripes, closed happy eyes, nose, whiskers.
  line(ctx, 84, 224, 84, 230, furDark, 3);
  line(ctx, 92, 222, 92, 229, furDark, 3);
  line(ctx, 100, 224, 100, 230, furDark, 3);
  ctx.strokeStyle = '#7a4416';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(84, 240, 4.5, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(100, 240, 4.5, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  poly(ctx, [[89, 247], [95, 247], [92, 251]], '#c65a6b');
  for (const s of [-1, 1]) {
    line(ctx, 92 + s * 10, 248, 92 + s * 24, 245, 'rgba(253,243,227,0.8)', 1.6);
    line(ctx, 92 + s * 10, 252, 92 + s * 23, 254, 'rgba(253,243,227,0.8)', 1.6);
  }
  // Paws.
  ellipse(ctx, 80, 294, 9, 5, fur);
  ellipse(ctx, 104, 294, 9, 5, fur);
  // Difference: cat-scarf — warm red in one twin, teal in the other.
  const scarf = alt ? '#1f9e9a' : '#d93b3b';
  const scarfDark = alt ? '#14706d' : '#a82626';
  ctx.strokeStyle = scarf;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(92, 252, 17, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  ctx.fillStyle = scarf;
  rr(ctx, 102, 258, 13, 30, 5); ctx.fill(); // hanging end
  line(ctx, 104, 288, 104, 294, scarfDark, 3);
  line(ctx, 109, 288, 109, 294, scarfDark, 3);
  line(ctx, 114, 288, 114, 294, scarfDark, 3);
}
