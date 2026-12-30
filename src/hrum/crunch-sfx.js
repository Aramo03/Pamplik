'use strict';
(() => {
  const call = (clip, gain = 0.45, speed = 1, at = 0) => ({ clip, gain, speed, at });
  const drop = (hz, ms, gain, at = 0) => ({
    hz,
    ms,
    gain,
    at,
    attack: 5,
    hold: 9,
    tone: [1, 0.105, 0.022],
  });
  const knock = (hz, ms, gain, at = 0, bend = 0.72) => ({
    hz,
    ms,
    gain,
    at,
    bend,
    attack: 4,
    decay: 3.64,
    tone: [0.88, 0.41, 0.205],
  });
  const thud = knock([235, 131, 96], 167, 0.203, 3, 0.39);
  const crunch = (scale) => [
    thud,
    ...[0, 17, 39, 87, 103, 139].map((at, i) => {
      const base = scale * [415, 665, 364, 487, 274, 573][i];
      return {
        ...knock([base, base * 0.68, base * 0.34], 45 + (i % 3) * 10, 0.128 - (i % 3) * 0.017, at, 1.23),
        carrier: 1.81,
      };
    }),
  ];
  const effects = {
    on: { group: 'voice', layers: [call('hic', 0.441, 1.19), drop([218, 113], 117, 0.104)] },
    grab: { layers: [knock([345, 236, 169], 85, 0.136), knock([561, 468], 48, 0.052, 8, 0.26)] },
    toss: {
      layers: [
        {
          hz: [192, 465, 380, 139],
          ms: 146,
          gain: 0.141,
          attack: 24,
          hold: 24,
          bend: 0.16,
          tone: [1, 0.16, 0.048],
        },
      ],
    },
    slurp: {
      rest: 0.13,
      group: 'tongue',
      takes: [
        [call('tongue', 0.365, 1.335), drop([310, 572, 233], 98, 0.159, 43)],
        [call('glug', 0.37, 1.73), drop([187, 381, 119], 146, 0.144, 57)],
        [call('tongue', 0.348, 1.26), knock([589, 175, 98], 149, 0.132, 109)],
      ],
    },
    gulp: {
      rest: 0.122,
      group: 'meal',
      takes: [
        [call('hic', 0.447, 1.36), thud],
        [call('glug', 0.359, 1.53), drop([191, 107, 84], 139, 0.133, 51)],
        [call('hic', 0.378, 1.08), knock([214, 156, 94], 143, 0.15, 17, 0.29)],
      ],
    },
    crunch: {
      rest: 0.104,
      group: 'meal',
      takes: [
        [...crunch(0.89), call('ka', 0.262, 1.5, 71)],
        [...crunch(1.13), call('hic', 0.293, 1.49, 76)],
      ],
    },
    croak: {
      group: 'voice',
      rest: 0.264,
      takes: [
        [call('ribbit', 0.55, 1.03), drop([171, 96], 118, 0.1)],
        [call('ka', 0.367, 0.92), call('kwa', 0.395, 1.04, 237)],
        [call('rasp', 0.426, 1.21)],
      ],
    },
    belch: {
      rest: 0.44,
      group: 'voice',
      takes: [
        [call('burp', 0.55, 0.93), drop([102, 81, 55], 186, 0.135, 166), call('hic', 0.325, 1.32, 486)],
        [call('rasp', 0.429, 1.14), call('glug', 0.246, 1.41, 486)],
      ],
    },
    fire: {
      rest: 0.4,
      group: 'voice',
      layers: [
        {
          hz: [91, 162, 118, 94, 63],
          ms: 535,
          gain: 0.136,
          attack: 36,
          hold: 167,
          flutter: 19,
          wobble: 0.143,
          bend: 1.24,
          pulse: 0.57,
        },
        call('ka', 0.411, 1.12),
        call('kwa', 0.369, 1.34, 194),
        call('ka', 0.385, 1.5, 334),
      ],
    },
    boom: {
      rest: 0.4,
      group: 'voice',
      layers: [
        {
          hz: [192, 83, 61, 45],
          ms: 574,
          gain: 0.279,
          attack: 5,
          hold: 19,
          bend: 1.33,
          carrier: 2.12,
          tone: [0.82, 0.35, 0.16],
        },
        knock([407, 154, 109], 223, 0.182, 28, 1.59),
        knock([229, 96], 156, 0.167, 97),
        call('hic', 0.436, 0.84, 327),
      ],
    },
    freeze: {
      rest: 0.35,
      group: 'voice',
      layers: [
        knock([491, 457], 192, 0.137, 0, 0.3),
        knock([773, 746], 148, 0.056, 2, 0.09),
        knock([685, 650], 216, 0.112, 86, 0.35),
        knock([993, 912], 149, 0.038, 93, 0.1),
        call('kwa', 0.29, 1.55, 144),
        call('kwa', 0.277, 1.73, 275),
      ],
    },
    pop: { layers: [drop([222, 490, 566], 99, 0.194), drop([175, 114], 99, 0.105, 6)] },
    magic: {
      group: 'voice',
      layers: [
        {
          hz: [141, 193, 415, 556, 323],
          ms: 337,
          gain: 0.128,
          attack: 69,
          hold: 102,
          bend: 0.61,
          flutter: 12,
          wobble: 0.038,
        },
        knock([586, 618], 253, 0.086, 72, 0.19),
        knock([874, 819], 214, 0.061, 84, 0.11),
        call('pip', 0.254, 1.1, 254),
      ],
    },
    switch: {
      layers: [
        knock([268, 192, 142], 143, 0.141),
        knock([387, 291], 116, 0.129, 64),
        drop([209, 442, 478], 115, 0.14, 121),
      ],
    },
    bounce: {
      group: 'voice',
      layers: [
        {
          hz: [128, 336, 152, 284, 163, 201],
          ms: 338,
          gain: 0.162,
          attack: 8,
          hold: 84,
          bend: 0.62,
          carrier: 1.51,
        },
        call('burp', 0.335, 1.48, 171),
      ],
    },
    sour: {
      group: 'voice',
      layers: [call('ka', 0.335, 1.21), call('kwa', 0.315, 1.44, 187), call('rasp', 0.395, 1.57, 324)],
    },
    split: {
      group: 'voice',
      layers: [call('ribbit', 0.408, 1.08), call('ka', 0.323, 1.45, 319), call('kwa', 0.329, 1.78, 496)],
    },
    disco: {
      group: 'voice',
      layers: [
        {
          hz: [309, 118, 189, 147, 425, 136],
          ms: 354,
          gain: 0.158,
          attack: 11,
          hold: 182,
          bend: 1.71,
          carrier: 2.17,
          flutter: 17,
          wobble: 0.078,
        },
        call('kwa', 0.35, 1.32, 162),
        call('ribbit', 0.465, 1.23, 350),
      ],
    },
    donut: {
      group: 'voice',
      layers: [drop([212, 489], 113, 0.157), call('pip', 0.36, 0.83, 84), call('peep', 0.281, 1.02, 278)],
    },
    fly: {
      group: 'voice',
      layers: [
        {
          hz: [211, 313, 130, 78],
          ms: 221,
          gain: 0.139,
          bend: 1.5,
          attack: 19,
          hold: 116,
          flutter: 61,
          wobble: 0.145,
        },
        call('hic', 0.416, 1.27, 163),
      ],
    },
    last: {
      group: 'voice',
      layers: [call('glug', 0.471, 1.33, 215), drop([167, 83, 49], 214, 0.158, 302)],
    },
    friend: {
      group: 'voice',
      layers: [call('yip', 0.39, 0.88), call('peep', 0.35, 0.94, 197), call('ribbit', 0.468, 1.25, 469)],
    },
  };
  window.chowSound = window.createToyAudio(effects);
})();
