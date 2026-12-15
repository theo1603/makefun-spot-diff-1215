// Shared layout: a 1280x720 stage, two 604x504 picture panels side by side under a HUD bar,
// with a message strip along the bottom. The renderer draws to these numbers and the input
// hit-tests against them, so they live in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_LEFT = { x: 24, y: 104 };
export const PANEL_RIGHT = { x: 652, y: 104 };
export const PANEL_POS = [PANEL_LEFT, PANEL_RIGHT];
export const COMBO_WINDOW = 9; // seconds to keep a find streak alive
export const SAVE_KEY = 'double-berth-progress-v1';
