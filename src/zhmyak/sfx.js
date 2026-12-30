'use strict';
(() => {
  const chirp = (clip, gain = 0.4, speed = 1, at = 0) => ({ clip, gain, speed, at });
  const soft = [1, 0.09, 0.025],
    wood = [0.79, 0.34, 0.18],
    rubber = [0.74, 0.315, 0.27];
  function pluck(hz, ms, gain, at = 0, bend = 0.35) {
    return { hz, ms, at, gain, bend, tone: wood, attack: 5, decay: 3.1 };
  }
  const bump = pluck([238, 110, 72], 152, 0.24, 0, 0.54);
  const key = (base) => [
    pluck([base, base * 0.71, base * 0.65], 83, 0.164, 0, 0.52),
    pluck([base * 1.8, base * 1.67], 54, 0.066, 4, 0.12),
  ];
  const effects = {
    on: { layers: [pluck([280, 175, 151], 128, 0.105), chirp('pip', 0.43, 0.94, 32)] },
    select: { takes: [key(358), key(431), key(313), key(395)] },
    switch: {
      layers: [
        {
          hz: [135, 112, 316, 468],
          ms: 179,
          gain: 0.139,
          attack: 28,
          hold: 54,
          bend: 0.67,
          flutter: 17,
          wobble: 0.12,
        },
        pluck([330, 117, 84], 149, 0.173, 127),
      ],
    },
    hello: { group: 'voice', layers: [chirp('yip', 0.34, 0.93), chirp('peep', 0.34, 1.11, 177)] },
    tap: {
      group: 'voice',
      rest: 0.095,
      takes: [
        [bump, chirp('pip', 0.46, 0.89, 29)],
        [bump, chirp('peep', 0.45, 1.14, 27)],
        [bump, chirp('yip', 0.39, 0.94, 31), chirp('pip', 0.255, 1.22, 169)],
        [bump, chirp('yip', 0.43, 0.79, 25)],
      ],
    },
    grab: {
      layers: [
        {
          hz: [118, 260, 184, 150],
          ms: 204,
          gain: 0.163,
          attack: 13,
          hold: 51,
          flutter: 17,
          wobble: 0.072,
          bend: 0.61,
        },
      ],
    },
    release: {
      layers: [
        { hz: [149, 412, 496, 294], ms: 129, gain: 0.168, attack: 7, hold: 13, tone: soft },
        pluck([222, 110, 98], 111, 0.088, 6),
      ],
    },
    boing: {
      group: 'voice',
      layers: [
        {
          hz: [107, 411, 135, 326, 154, 269, 193, 231, 194],
          ms: 503,
          gain: 0.213,
          attack: 9,
          hold: 59,
          tone: rubber,
          decay: 1.65,
          bend: 0.58,
          carrier: 1.45,
        },
        pluck([132, 82, 64], 153, 0.138, 0, 0.27),
        chirp('peep', 0.26, 0.84, 146),
      ],
    },
    blink: { layers: [pluck([346, 203, 171], 67, 0.068)] },
    zap: {
      layers: [
        {
          hz: [512, 117, 311, 95],
          ms: 155,
          gain: 0.143,
          attack: 5,
          hold: 43,
          flutter: 34,
          wobble: 0.138,
          bend: 1.15,
          carrier: 1.45,
        },
        pluck([371, 292, 112], 102, 0.077, 70),
      ],
    },
    discharge: {
      rest: 0.5,
      group: 'voice',
      layers: [
        {
          hz: [319, 109, 53, 73],
          ms: 331,
          gain: 0.259,
          attack: 5,
          hold: 29,
          bend: 1.3,
          carrier: 2.74,
          tone: rubber,
        },
        chirp('yip', 0.43, 1.13, 55),
        chirp('peep', 0.381, 0.83, 201),
        pluck([466, 342, 194], 144, 0.105, 369, 0.85),
      ],
    },
    sneeze: {
      rest: 0.69,
      group: 'voice',
      layers: [chirp('achoo', 0.52, 0.93), pluck([182, 104, 72], 198, 0.183, 182)],
    },
    sleep: {
      rest: 0.95,
      group: 'voice',
      layers: [
        {
          hz: [73, 107, 99, 75],
          ms: 694,
          gain: 0.159,
          attack: 195,
          hold: 183,
          flutter: 18,
          wobble: 0.14,
          pulse: 0.57,
          tone: rubber,
          bend: 0.52,
        },
        chirp('peep', 0.196, 0.76, 532),
      ],
    },
    pop: {
      layers: [
        { hz: [250, 524, 612], ms: 93, gain: 0.187, attack: 5, hold: 15, tone: soft },
        pluck([176, 118], 96, 0.114),
      ],
    },
    bite: {
      group: 'voice',
      layers: [
        pluck([186, 137, 91], 104, 0.193, 21, 0.89),
        pluck([423, 266], 61, 0.127, 57, 1.07),
        chirp('ka', 0.353, 1.48, 85),
        pluck([211, 137], 85, 0.117, 103),
      ],
    },
    gust: {
      group: 'voice',
      layers: [
        chirp('squeal', 0.423, 1.17),
        {
          hz: [112, 182, 128],
          ms: 254,
          gain: 0.094,
          attack: 35,
          hold: 48,
          flutter: 23,
          wobble: 0.16,
          pulse: 0.56,
          tone: rubber,
        },
      ],
    },
    content: { group: 'voice', takes: [[chirp('pip', 0.27, 0.72)], [chirp('peep', 0.24, 0.86)]] },
  };
  const gestures = {
    // The purr was crossfaded at a breath. Stroke speed changes its tempo.
    comb: { base: 0.88, range: 0.36, layers: [chirp('purr', 0.602)] },
    wind: {
      seconds: 1.62,
      base: 0.74,
      range: 0.45,
      layers: [
        {
          hz: [95, 163, 129, 192, 106],
          ms: 1110,
          gain: 0.086,
          attack: 235,
          hold: 385,
          wobble: 0.064,
          flutter: 16,
          pulse: 0.72,
          tone: rubber,
        },
        {
          hz: [113, 139, 176, 111],
          ms: 1100,
          at: 770,
          gain: 0.077,
          attack: 255,
          hold: 290,
          wobble: 0.122,
          flutter: 14,
          pulse: 0.75,
          tone: wood,
        },
      ],
    },
    // Tension shifts the pitch of the little sticking points in the rubber.
    rub: {
      seconds: 1.06,
      base: 0.68,
      range: 1.29,
      layers: Array.from({ length: 8 }, (_, i) => ({
        hz: [192, 263 + 21 * Math.sin(i * 2), 243, 190],
        ms: 203,
        at: i * 132.5,
        gain: 0.118,
        attack: 24,
        hold: 57,
        bend: 0.64,
        carrier: 1.73,
        tone: rubber,
        wobble: 0.049,
        flutter: 31,
        pulse: 0.29,
      })),
    },
    zap: {
      seconds: 0.84,
      base: 0.62,
      range: 1.52,
      layers: Array.from({ length: 9 }, (_, i) => ({
        hz: [192, 236 + i * 5, 112],
        ms: 132,
        at: (i * 840) / 9,
        gain: 0.122,
        attack: 11,
        hold: 21,
        bend: 1.16,
        carrier: 2.31,
        tone: wood,
        wobble: 0.1,
        flutter: 26,
        pulse: 0.38,
      })),
    },
  };
  window.foley = window.createToyAudio(effects, gestures);
})();
