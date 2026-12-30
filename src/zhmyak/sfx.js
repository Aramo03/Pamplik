'use strict';
(() => {
  const round = [1, 0.09, 0.015],
    plush = [0.88, 0.27, 0.068],
    hollow = [0.72, 0.34, 0.18];
  const effects = {
    on: {
      layers: [
        { hz: [185, 345, 313], ms: 149, gain: 0.207, tone: round, hold: 11 },
        { hz: [158, 105], ms: 111, gain: 0.09, attack: 12 },
      ],
    },
    select: {
      layers: [
        { hz: [348, 250, 217], ms: 84, gain: 0.157, attack: 6, tone: plush },
        { hz: [490, 387], ms: 48, gain: 0.029, at: 6, tone: round },
      ],
    },
    switch: {
      layers: [
        { hz: [189, 123, 185, 324, 292], ms: 254, gain: 0.163, attack: 27, hold: 68, tone: plush },
        { hz: [170, 99, 86], ms: 147, gain: 0.125, at: 161 },
      ],
    },
    tap: {
      layers: [
        { hz: [231, 128, 97, 91], ms: 167, gain: 0.248, attack: 7, tone: plush },
        { hz: [322, 252, 281], ms: 74, gain: 0.06, at: 8, tone: round },
      ],
    },
    grab: {
      layers: [{ hz: [158, 241, 187, 138], ms: 186, gain: 0.184, attack: 22, hold: 27, tone: plush }],
    },
    release: {
      layers: [
        { hz: [174, 325, 357, 235], ms: 141, gain: 0.186, at: 17, hold: 8, tone: round },
        { hz: [138, 102, 89], ms: 105, gain: 0.093, at: 15 },
      ],
    },
    boing: {
      layers: [
        {
          hz: [126, 294, 151, 249, 174, 221, 191, 203],
          ms: 436,
          gain: 0.199,
          attack: 12,
          hold: 73,
          tone: plush,
          decay: 1.84,
        },
        { hz: [157, 89, 79], ms: 158, gain: 0.127, at: 4 },
      ],
    },
    blink: { layers: [{ hz: [288, 170], ms: 71, gain: 0.108, tone: round }] },
    zap: {
      rest: 0.14,
      layers: [
        {
          hz: [260, 108, 225, 97],
          ms: 168,
          gain: 0.151,
          attack: 8,
          hold: 38,
          wobble: 0.07,
          flutter: 21,
          tone: hollow,
        },
        { hz: [311, 174, 139], ms: 101, gain: 0.099, at: 89 },
      ],
    },
    sneeze: {
      rest: 0.68,
      layers: [
        { hz: [131, 202, 243], ms: 193, gain: 0.129, attack: 99, hold: 12, tone: hollow },
        { hz: [259, 139, 90, 81], ms: 231, gain: 0.257, at: 206, attack: 11, hold: 16, tone: plush },
        { hz: [173, 227, 169], ms: 125, gain: 0.085, at: 338, tone: round },
      ],
    },
    sleep: {
      rest: 0.9,
      layers: [
        {
          hz: [89, 119, 102, 91],
          ms: 745,
          gain: 0.124,
          attack: 205,
          hold: 123,
          flutter: 12,
          wobble: 0.03,
          tone: hollow,
        },
      ],
    },
    pop: {
      layers: [
        { hz: [209, 372, 399], ms: 102, gain: 0.192, attack: 7, tone: round },
        { hz: [167, 114], ms: 113, gain: 0.102, at: 7 },
      ],
    },
    bite: {
      layers: [
        { hz: [233, 121, 90], ms: 126, gain: 0.187, attack: 6, tone: hollow },
        { hz: [275, 179, 140], ms: 86, gain: 0.132, at: 54, attack: 6 },
      ],
    },
  };

  // Overlapping soft pulses instead of steady tones during a long press.
  const gestures = {
    wind: {
      seconds: 2.6,
      layers: [
        {
          hz: [93, 132, 119, 150, 99],
          ms: 1760,
          gain: 0.055,
          attack: 501,
          hold: 240,
          wobble: 0.043,
          flutter: 3.8,
          tone: plush,
        },
        {
          hz: [105, 137, 99, 115],
          ms: 1710,
          at: 1250,
          gain: 0.052,
          attack: 508,
          hold: 210,
          wobble: 0.052,
          flutter: 3.1,
          tone: hollow,
        },
      ],
    },
    comb: {
      seconds: 1.8,
      layers: Array.from({ length: 9 }, (_, i) => ({
        hz: [103, 139 + 11 * Math.cos(i * 2), 114, 102],
        ms: 348,
        at: i * 200,
        gain: 0.056,
        attack: 76,
        hold: 63,
        tone: plush,
        wobble: 0.031,
        flutter: 24,
      })),
    },
    rub: {
      seconds: 1.6,
      layers: Array.from({ length: 5 }, (_, i) => ({
        hz: [127, 164 + 19 * Math.sin(i * 4), 119],
        ms: 473,
        at: i * 320,
        gain: 0.055,
        attack: 92,
        hold: 28,
        tone: round,
        wobble: 0.059,
        flutter: 8,
      })),
    },
    zap: {
      seconds: 1.2,
      layers: Array.from({ length: 12 }, (_, i) => ({
        hz: [141, 186 + i * 2, 123],
        ms: 179,
        at: i * 100,
        gain: 0.062,
        attack: 19,
        hold: 17,
        tone: plush,
        wobble: 0.055,
        flutter: 29,
      })),
    },
  };
  window.foley = window.createToyAudio(effects, gestures);
})();
