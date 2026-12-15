// Screenshot staging behind ?shot=play|market|fair|complete. Each plan starts a real level and
// plays real finds into it (the same mark-a-difference path a click takes), then freezes the
// clock, so every frame is the game as a player mid-hunt would see it: markers on the found
// differences, several still unfound, and the remaining counter in the HUD.

export const SHOT_PLANS = {
  // The cover: Harbor Dawn, three found, four still hiding, magnifier up.
  play: {
    level: 0, found: ['flag', 'sail', 'buoy'], timeLeft: 97, score: 375, combo: 2,
    message: 'Found — the buoy repainted blue. 4 to go!',
    cursor: { panel: 0, x: 185, y: 352 },
  },
  market: {
    level: 1, found: ['lantern', 'apple', 'awning', 'tag'], timeLeft: 122, score: 650, combo: 3,
    message: 'Found — the price tag reads 5, not 3. 4 to go!',
    cursor: { panel: 0, x: 468, y: 428 },
  },
  // Night Fair under time pressure, with a hint ring pulsing around a hiding balloon.
  fair: {
    level: 3, found: ['moon', 'cabin', 'tent'], timeLeft: 23, score: 425, combo: 1,
    message: 'Hint — something changed inside the amber ring…',
    cursor: { panel: 1, x: 168, y: 232 }, hintOn: 'balloon', mistakes: 1,
  },
  // Garden Tea cleared: every difference ringed, the win card up.
  complete: {
    level: 2, found: ['apple', 'butterfly', 'teapot', 'tulip', 'hat', 'picket', 'birdhouse', 'can'],
    timeLeft: 64, score: 1475, combo: 4, complete: true,
    message: 'Scene cleared — every difference found!',
    cursor: { panel: 0, x: 392, y: 330 },
  },
};
