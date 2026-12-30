'use strict';
(() => {
  const water = [1, 0.088, 0.021],
    wood = [0.82, 0.31, 0.138],
    throat = [0.54, 0.41, 0.33];
  const effects = {
    on: {
      layers: [
        { hz: [167, 304, 288], ms: 153, gain: 0.204, hold: 9, tone: water },
        { hz: [162, 126, 96], ms: 117, gain: 0.104, at: 9 },
      ],
    },
    grab: { layers: [{ hz: [175, 262, 235], ms: 119, gain: 0.137, attack: 9, tone: wood }] },
    toss: {
      layers: [{ hz: [159, 269, 189, 121], ms: 175, gain: 0.119, attack: 23, hold: 8, tone: water }],
    },
    slurp: {
      rest: 0.15,
      layers: [
        { hz: [149, 280, 211, 351, 170], ms: 182, gain: 0.146, attack: 15, hold: 54, tone: water },
        { hz: [258, 133, 98], ms: 114, gain: 0.161, attack: 8, at: 128, tone: wood },
      ],
    },
    gulp: {
      rest: 0.115,
      layers: [
        {
          hz: [161, 108, 84, 119],
          ms: 207,
          gain: 0.169,
          attack: 16,
          hold: 39,
          tone: throat,
          wobble: 0.046,
          flutter: 19,
        },
        { hz: [219, 124, 96], ms: 155, gain: 0.171, at: 52, attack: 10 },
        { hz: [154, 282, 239], ms: 91, gain: 0.093, at: 159, tone: water },
      ],
    },
    crunch: {
      rest: 0.102,
      layers: [
        { hz: [235, 128, 93], ms: 153, gain: 0.23, attack: 6, tone: wood },
        { hz: [356, 213, 169], ms: 65, gain: 0.104, attack: 5, at: 33, tone: wood },
        { hz: [235, 129, 116], ms: 108, gain: 0.158, attack: 7, at: 108, tone: wood },
      ],
    },
    croak: {
      rest: 0.265,
      layers: [
        { hz: [160, 97], ms: 72, gain: 0.105, attack: 8, tone: wood },
        {
          hz: [109, 194, 171, 158, 124],
          ms: 356,
          gain: 0.19,
          at: 31,
          attack: 22,
          hold: 159,
          tone: throat,
          flutter: 26,
          wobble: 0.059,
        },
        {
          hz: [306, 422, 385, 297],
          ms: 239,
          gain: 0.049,
          at: 68,
          attack: 39,
          hold: 34,
          tone: water,
          flutter: 24,
          wobble: 0.028,
        },
      ],
    },
    belch: {
      rest: 0.48,
      layers: [
        {
          hz: [77, 122, 96, 107, 73, 57],
          ms: 497,
          gain: 0.17,
          attack: 31,
          hold: 206,
          tone: throat,
          flutter: 19,
          wobble: 0.139,
        },
        {
          hz: [140, 212, 192, 132, 106],
          ms: 359,
          gain: 0.072,
          at: 57,
          attack: 62,
          hold: 119,
          tone: wood,
          flutter: 16,
          wobble: 0.1,
        },
        { hz: [126, 252, 267], ms: 108, gain: 0.092, at: 436, tone: water },
      ],
    },
    fire: {
      rest: 0.36,
      layers: [
        {
          hz: [87, 146, 99, 118, 79],
          ms: 482,
          gain: 0.163,
          attack: 63,
          hold: 140,
          tone: wood,
          wobble: 0.107,
          flutter: 17,
        },
        {
          hz: [137, 111, 78],
          ms: 314,
          gain: 0.127,
          at: 66,
          attack: 35,
          tone: throat,
          wobble: 0.09,
          flutter: 13,
        },
        { hz: [198, 113], ms: 116, gain: 0.078, at: 342, tone: wood },
      ],
    },
    boom: {
      rest: 0.345,
      layers: [
        { hz: [175, 87, 65, 54], ms: 439, gain: 0.235, attack: 8, hold: 25, tone: wood },
        { hz: [103, 69, 57, 49], ms: 512, gain: 0.137, at: 15, attack: 22, wobble: 0.054, flutter: 15 },
        { hz: [227, 143, 104], ms: 211, gain: 0.109, at: 71, attack: 10, tone: wood },
      ],
    },
    freeze: {
      rest: 0.31,
      layers: [
        { hz: [281, 255, 236], ms: 198, gain: 0.135, attack: 10, tone: water },
        { hz: [526, 457], ms: 119, gain: 0.047, at: 6, attack: 10, tone: water },
        { hz: [397, 362, 338], ms: 158, gain: 0.096, at: 126, tone: water },
        { hz: [234, 146], ms: 112, gain: 0.085, at: 188 },
      ],
    },
    pop: {
      layers: [
        { hz: [188, 355, 407], ms: 111, gain: 0.192, attack: 8, tone: water },
        { hz: [169, 107], ms: 115, gain: 0.097, at: 6 },
      ],
    },
    magic: {
      rest: 0.42,
      layers: [
        {
          hz: [105, 177, 314, 412, 312],
          ms: 357,
          gain: 0.131,
          attack: 66,
          hold: 81,
          tone: water,
          wobble: 0.018,
          flutter: 11,
        },
        { hz: [162, 271, 316, 355, 202], ms: 228, gain: 0.077, at: 93, attack: 51, tone: water },
        { hz: [209, 132, 103], ms: 156, gain: 0.139, at: 254, tone: wood },
      ],
    },
    switch: {
      layers: [
        { hz: [152, 111, 236, 310, 262], ms: 233, gain: 0.153, attack: 21, hold: 73, tone: water },
        { hz: [196, 121, 89], ms: 118, gain: 0.122, at: 157, tone: wood },
      ],
    },
    bounce: {
      layers: [
        { hz: [127, 278, 149, 214, 167, 190], ms: 303, gain: 0.184, attack: 11, hold: 58, tone: wood },
        { hz: [151, 92, 83], ms: 147, gain: 0.118, attack: 9 },
      ],
    },
  };
  window.chowSound = window.createToyAudio(effects);
})();
