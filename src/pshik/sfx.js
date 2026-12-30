'use strict';
(() => {
  const voice = (clip, gain, speed, at = 0) => ({ clip, gain, speed, at });
  const skin = [0.93, 0.3, 0.12];
  const lip = [0.76, 0.46, 0.24];
  const round = [1, 0.073, 0.017];
  const puff = (hz, ms, gain, at = 0) => ({
    hz,
    ms,
    gain,
    at,
    tone: skin,
    attack: 6,
    hold: 10,
    bend: 0.4,
    carrier: 1.6,
    decay: 2.3,
  });
  const bead = (from, to, ms, gain, at = 0) => ({
    hz: [from, to, to * 0.96],
    ms,
    gain,
    at,
    tone: round,
    attack: 6,
    hold: 12,
    decay: 2.4,
  });
  const trill = (hz, ms, gain, at, flutter) => ({
    hz,
    ms,
    gain,
    at,
    flutter,
    tone: lip,
    attack: 14,
    hold: ms * 0.44,
    bend: 0.62,
    carrier: 1.72,
    wobble: 0.15,
    pulse: 0.52,
    decay: 1.78,
  });
  const bump = (start, end, ms) => [
    puff([start, end, end * 1.19], ms, 0.155),
    bead(end * 1.4, start * 1.13, ms * 0.59, 0.058, 12),
  ];
  const flick = (hz, ms) => [
    { ...puff([hz, hz * 0.68, hz * 0.47], ms, 0.124), attack: 4, hold: 4, bend: 0.63 },
    bead(hz * 0.71, hz * 1.13, ms * 0.66, 0.061, 21),
  ];
  const effects = {
    on: {
      group: 'fish',
      layers: [bead(119, 290, 96, 0.123), voice('hic', 0.56, 0.96), voice('peep', 0.258, 0.57, 206)],
    },
    switch: {
      group: 'fish',
      layers: [
        trill([163, 83, 216, 281], 226, 0.112, 0, 17),
        bead(197, 351, 104, 0.108, 137),
        voice('pip', 0.31, 0.65, 177),
      ],
    },
    inhale: {
      group: 'fish',
      rest: 0.144,
      takes: [
        [puff([198, 99, 159], 136, 0.153), voice('glug', 0.312, 1.23)],
        [bead(111, 316, 112, 0.121), voice('hic', 0.526, 1.18)],
        [puff([121, 207, 122], 151, 0.148), voice('glug', 0.313, 1.07)],
      ],
    },
    launch: {
      group: 'fish',
      takes: [
        [
          puff([337, 113, 73], 174, 0.219),
          trill([114, 167, 97], 189, 0.12, 23, 25),
          voice('yip', 0.291, 0.55, 39),
        ],
        [
          puff([284, 96, 70], 189, 0.231),
          trill([112, 215, 113], 166, 0.136, 21, 32),
          voice('hic', 0.53, 1.21, 17),
        ],
        [
          puff([310, 146, 94], 178, 0.215),
          trill([205, 103, 167], 206, 0.124, 17, 24),
          voice('pip', 0.292, 0.68, 54),
        ],
      ],
    },
    bounce: {
      rest: 0.083,
      takes: [bump(204, 115, 109), bump(162, 86, 123), bump(231, 126, 106), bump(184, 96, 115)],
    },
    letter: {
      rest: 0.072,
      takes: [flick(392, 83), flick(327, 95), flick(419, 79), flick(303, 94), flick(355, 86)],
    },
    bubble: {
      rest: 0.102,
      takes: [
        [bead(234, 497, 115, 0.139), bead(189, 328, 91, 0.083, 62)],
        [bead(169, 438, 131, 0.142)],
        [bead(192, 372, 104, 0.127), bead(283, 517, 80, 0.074, 51)],
      ],
    },
    overload: {
      group: 'fish',
      rest: 0.42,
      layers: [
        puff([304, 135, 71], 236, 0.257),
        trill([175, 96, 152, 74, 67], 378, 0.17, 18, 21),
        voice('ka', 0.392, 0.93),
        voice('yip', 0.35, 0.58, 173),
        bead(188, 362, 111, 0.117, 422),
      ],
    },
    land: {
      group: 'fish',
      rest: 0.193,
      takes: [
        [
          puff([223, 99, 64], 218, 0.221),
          trill([133, 84, 66], 152, 0.093, 32, 15),
          voice('hic', 0.441, 0.83, 75),
        ],
        [puff([189, 83, 71], 205, 0.215), bead(135, 265, 113, 0.103, 92), voice('pip', 0.242, 0.51, 111)],
      ],
    },
    win: {
      group: 'fish',
      rest: 0.75,
      layers: [
        puff([121, 224, 115], 186, 0.183),
        voice('hic', 0.484, 1.19),
        voice('yip', 0.347, 0.64, 184),
        voice('pip', 0.329, 0.69, 428),
        bead(198, 436, 118, 0.116, 604),
        bead(146, 291, 148, 0.14, 681),
      ],
    },
    split: {
      group: 'fish',
      rest: 0.36,
      layers: [
        trill([136, 316, 121], 169, 0.145, 0, 25),
        puff([292, 122, 87], 135, 0.129, 81),
        voice('pip', 0.28, 0.55, 86),
        voice('peep', 0.251, 0.69, 248),
      ],
    },
    poke: {
      group: 'fish',
      rest: 0.143,
      takes: [
        [puff([279, 103, 162], 143, 0.183), voice('pip', 0.336, 0.57, 18)],
        [puff([244, 133, 74], 133, 0.177), voice('hic', 0.546, 1.23)],
        [puff([215, 97, 120], 128, 0.174), voice('peep', 0.28, 0.61, 23)],
      ],
    },
  };

  // An uneven succession of little gulps, with a soft throat sound under each.
  const inflate = {
    seconds: 1.15,
    base: 0.73,
    range: 0.77,
    layers: [0, 216, 489, 704, 961].flatMap((at, i) => {
      const top = [204, 178, 219, 185, 195][i];
      return [
        trill([87, top * 0.65, top, 119], 194 + (i % 2) * 36, 0.106, at, 17 + i),
        bead(top * 0.7, top * 1.43, 109, 0.061, at + 71),
      ];
    }),
  };
  // Model the lips of a loose balloon closing and reopening irregularly. The
  // layer crossing the loop boundary wraps in the shared renderer.
  const flight = {
    seconds: 1.28,
    base: 0.78,
    range: 0.58,
    layers: [
      trill([96, 137, 97, 134, 86], 738, 0.088, 0, 23),
      trill([113, 76, 131, 95, 118], 823, 0.085, 605, 19),
      ...Array.from({ length: 34 }, (_, i) => {
        const phase = (Math.PI * 2 * i) / 34;
        const hz = 161 + 45 * Math.sin(phase * 2) + 25 * Math.sin(phase * 5);
        return {
          hz: [hz * 1.33, hz * 0.76, hz, hz * 0.68],
          at: (i * 1280) / 34 + 16 * Math.sin(phase * 3) + 4 * Math.sin(phase * 7),
          ms: 56 + 7 * Math.sin(phase * 4),
          gain: 0.103 + 0.023 * Math.sin(phase * 3.0) + 0.015 * Math.sin(phase * 8),
          attack: 5,
          hold: 7,
          tone: lip,
          bend: 0.84,
          carrier: 1.48,
          decay: 1.93,
        };
      }),
    ],
  };
  window.puffSound = window.createToyAudio(effects, { inflate, flight });
})();
