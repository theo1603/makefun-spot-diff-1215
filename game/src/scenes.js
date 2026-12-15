// The six scenes of Double Berth and where their differences hide. Each panel is painted in a
// 604x504 scene space (see art.js); a difference is a spot in that space with a click radius and
// the words the game says when it is found. The right-hand panel is the same painting with every
// difference applied; the left-hand panel is the original. Difficulty rises scene by scene:
// more differences, smaller radii, details tucked into busier corners.

export const PANEL_W = 604;
export const PANEL_H = 504;

const d = (id, x, y, r, label) => ({ id, x, y, r, label });

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', place: 'the fishing harbour at first light',
    seconds: 150, mistakes: 4, hints: 3,
    diffs: [
      d('flag', 512, 56, 30, 'the lighthouse flag turned teal'),
      d('sail', 214, 222, 38, 'the sail stripe changed colour'),
      d('buoy', 428, 400, 32, 'the buoy repainted blue'),
      d('window', 96, 240, 26, 'a cottage window went dark'),
      d('cat', 520, 456, 32, 'the dock cat slipped away'),
      d('gull', 330, 92, 28, 'an extra gull joined the sky'),
      d('sign', 150, 420, 30, 'the fish sign points the other way'),
    ],
  },
  {
    id: 'market', name: 'Market Lane', place: 'the morning market, just opened',
    seconds: 165, mistakes: 4, hints: 3,
    diffs: [
      d('lantern', 300, 84, 26, 'a paper lantern is missing'),
      d('apple', 92, 318, 26, 'one apple ripened green'),
      d('awning', 312, 166, 38, 'the middle awning was re-striped'),
      d('jar', 262, 292, 24, 'a jam jar got a teal lid'),
      d('flowers', 512, 300, 32, 'sunflowers became pink tulips'),
      d('sign', 452, 108, 28, 'the hanging sign trades star for moon'),
      d('tag', 168, 354, 24, 'the price tag reads 5, not 3'),
      d('cat', 468, 444, 30, 'the stall cat is gone'),
    ],
  },
  {
    id: 'garden', name: 'Garden Tea', place: 'tea for two under the apple tree',
    seconds: 165, mistakes: 4, hints: 3,
    diffs: [
      d('apple', 128, 148, 24, 'one apple turned to gold'),
      d('butterfly', 430, 118, 26, 'the butterfly changed its wings'),
      d('teapot', 392, 330, 30, 'the teapot stripe went teal'),
      d('tulip', 210, 438, 26, 'a red tulip turned white'),
      d('hat', 502, 366, 30, 'the sun hat left the chair'),
      d('picket', 302, 278, 24, 'a fence picket is missing'),
      d('birdhouse', 540, 192, 24, 'the birdhouse door is a heart'),
      d('can', 96, 430, 30, 'the watering can was repainted'),
    ],
  },
  {
    id: 'fair', name: 'Night Fair', place: 'the fairground after dark',
    seconds: 180, mistakes: 4, hints: 3,
    diffs: [
      d('moon', 528, 68, 30, 'the moon filled out'),
      d('cabin', 168, 112, 28, 'a wheel cabin turned teal'),
      d('tent', 470, 302, 38, 'the big tent was re-striped'),
      d('bulb', 349, 180, 24, 'one string bulb went out'),
      d('balloon', 76, 356, 34, 'an extra balloon joined the bunch'),
      d('star', 392, 82, 22, 'a new star appeared'),
      d('booth', 300, 392, 26, 'the booth sign trades star for heart'),
      d('flag', 470, 206, 24, 'the tent flag came down'),
      d('bear', 528, 422, 28, "the prize bear's bow changed colour"),
    ],
  },
  {
    id: 'alpine', name: 'Alpine Village', place: 'the village under the first snow',
    seconds: 180, mistakes: 4, hints: 3,
    diffs: [
      d('scarf', 470, 374, 28, "the snowman's scarf turned green"),
      d('window', 121, 316, 24, 'a chalet window went dark'),
      d('smoke', 352, 190, 28, 'an extra puff of chimney smoke'),
      d('star', 84, 282, 24, 'the pine lost its star'),
      d('sled', 330, 448, 32, 'the sled was repainted blue'),
      d('wreath', 302, 342, 24, 'the door wreath is gone'),
      d('icicle', 394, 320, 24, 'one icicle grew long'),
      d('rabbit', 140, 448, 26, 'a snow rabbit hopped in'),
      d('flag', 452, 80, 24, 'the summit flag changed colour'),
    ],
  },
  {
    id: 'observatory', name: 'Observatory Hill', place: 'the hilltop observatory at midnight',
    seconds: 200, mistakes: 4, hints: 3,
    diffs: [
      d('telescope', 122, 148, 38, 'the telescope swung to a new star'),
      d('planet', 470, 90, 30, 'the ringed planet lost its ring'),
      d('owl', 512, 240, 26, 'the owl fell asleep'),
      d('fire', 420, 412, 30, 'the campfire burns blue at the tip'),
      d('tent', 300, 400, 30, 'the tent flap opened, lamplit'),
      d('lantern', 210, 430, 24, 'the path lantern went out'),
      d('star', 330, 118, 22, 'a constellation star is missing'),
      d('mug', 488, 443, 22, 'the cocoa mug changed colour'),
      d('fireflies', 96, 330, 24, 'more fireflies gathered'),
      d('flag', 266, 106, 24, 'the observatory flag turned gold'),
    ],
  },
];
