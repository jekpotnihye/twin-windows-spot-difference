// The Twin Windows — layout, palette and tuning constants.
//
// The whole game is drawn on one 1280x480 logical canvas and scaled to fit
// the window, so the two pictures, the counter and the found-list always
// keep the same proportions on any desktop screen.

export const VIEW = { width: 1280, height: 480 };

// The two framed pictures. Scene art is drawn in panel-local coordinates:
// x in [0, PANEL.w], y in [0, PANEL.h], origin at the picture's top-left.
export const PANEL = { w: 592, h: 332, y: 78 };
export const PANEL_X = [22, 666]; // left picture, right picture

export const TOP_BAR_H = 66;
export const BOTTOM_Y = 422; // found-chips row starts here

export const RULES = {
  differencesPerLevel: 7,
  maxMistakes: 3, // three wrong clicks end the level
  mistakePenaltySeconds: 10, // each wrong click also costs time
  hintsPerLevel: 3,
  hintPulseSeconds: 2.6,
  clickSlack: 10, // extra pixels of forgiveness around a difference
  lensRadius: 66,
  lensZoom: 1.9,
};

// Warm, quiet chrome around the pictures; the scenes carry the colour.
export const UI = {
  backdrop: '#241a2e',
  backdropGlow: '#38264a',
  bar: '#2e2138',
  ink: '#fdf3e3',
  inkDim: '#cbb8d9',
  accent: '#ffb454',
  found: '#3ee06f',
  foundEdge: '#ffffff',
  mistake: '#ff5a5a',
  hint: '#ffd93b',
  chip: '#43305a',
  chipEdge: '#6b4d8f',
  button: '#ffb454',
  buttonInk: '#3a2410',
  frame: '#171021',
  frameEdge: '#8a6bb5',
};

export const FONT = {
  counter: '700 34px Georgia, "Times New Roman", serif',
  title: '700 21px Georgia, "Times New Roman", serif',
  hud: '700 22px "Segoe UI", system-ui, sans-serif',
  chip: '600 16px "Segoe UI", system-ui, sans-serif',
  small: '600 15px "Segoe UI", system-ui, sans-serif',
  banner: '700 40px Georgia, "Times New Roman", serif',
};
