// Level and difference data for The Twin Windows.
//
// Both pictures of a level are painted by ONE scene painter from ONE scene
// model. A difference is pure data: where it sits (panel-local x/y and a
// click radius), what kind of change it is, and the name shown in the
// found-list once spotted. The painter asks `variant(level, side, id)` —
// side 0 is the original picture, side 1 the altered twin — and draws the
// changed detail accordingly. Nothing is a second hand-drawn picture, so
// the two panels can never drift apart anywhere else.

export const LEVELS = [
  {
    id: 'dusk-street',
    name: 'Dusk Street',
    subtitle: 'the lane at lamp-lighting time',
    differences: [
      { id: 'cat-scarf', name: "the cat's scarf", kind: 'colour change', x: 92, y: 268, r: 36 },
      { id: 'tower-clock', name: 'the tower clock', kind: 'clock time', x: 300, y: 76, r: 34 },
      { id: 'bakery-sign', name: 'the bakery sign', kind: 'flipped sign', x: 474, y: 148, r: 42 },
      { id: 'dark-window', name: 'a window gone dark', kind: 'lit vs dark window', x: 196, y: 166, r: 28 },
      { id: 'missing-lantern', name: 'a missing lantern', kind: 'count change', x: 408, y: 50, r: 26 },
      { id: 'extra-bird', name: 'an extra bird', kind: 'extra object', x: 152, y: 58, r: 26 },
      { id: 'awning-pattern', name: 'the awning pattern', kind: 'pattern change', x: 472, y: 234, r: 40 },
    ],
  },
  {
    id: 'harbor-morning',
    name: 'Harbor Morning',
    subtitle: 'first light over the boats',
    differences: [
      { id: 'sail-colour', name: "the boat's sail", kind: 'colour change', x: 206, y: 148, r: 46 },
      { id: 'lighthouse-stripes', name: 'the lighthouse stripes', kind: 'pattern change', x: 514, y: 128, r: 42 },
      { id: 'extra-gull', name: 'an extra gull', kind: 'extra object', x: 362, y: 54, r: 26 },
      { id: 'missing-buoy', name: 'the missing buoy', kind: 'missing object', x: 418, y: 260, r: 30 },
      { id: 'mast-flag', name: 'the mast flag', kind: 'flipped sign', x: 232, y: 58, r: 30 },
      { id: 'hut-window', name: 'the hut window', kind: 'lit vs dark window', x: 84, y: 238, r: 26 },
      { id: 'crate-stack', name: 'the crate stack', kind: 'count change', x: 513, y: 253, r: 34 },
    ],
  },
  {
    id: 'greenhouse-noon',
    name: 'Greenhouse Noon',
    subtitle: 'sunshine under glass',
    differences: [
      { id: 'sunflower-colour', name: "the sunflower's petals", kind: 'colour change', x: 152, y: 186, r: 40 },
      { id: 'butterfly', name: 'the butterfly', kind: 'missing object', x: 432, y: 90, r: 30 },
      { id: 'watering-can', name: 'the watering can', kind: 'colour change', x: 298, y: 290, r: 36 },
      { id: 'hanging-pot', name: 'the hanging pot', kind: 'pattern change', x: 94, y: 82, r: 34 },
      { id: 'thermometer', name: 'the thermometer', kind: 'gauge reading', x: 514, y: 152, r: 30 },
      { id: 'seed-sign', name: 'the seed sign', kind: 'flipped sign', x: 424, y: 240, r: 36 },
      { id: 'tulip-count', name: 'the tulip row', kind: 'count change', x: 104, y: 290, r: 28 },
    ],
  },
];

// True when this side of the twin shows the altered version of `id`.
export function isAltered(side) {
  return side === 1;
}
