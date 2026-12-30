'use strict';
(() => {
  'use strict';
  let ctx,
    bus,
    mix,
    hiss,
    sleepTimer,
    enabled = false;
  const playing = new Map(),
    previous = new Map();
  const rand = (min, max) => min + (max - min) * Math.random();

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = hiss.getChannelData(0);
    for (let i = 0; i < samples.length; ++i) samples[i] = rand(-1, 1);
    bus = ctx.createBiquadFilter();
    bus.type = 'highpass';
    bus.frequency.value = 45;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.knee.value = 8;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.09;
    mix = ctx.createGain();
    mix.gain.value = 0;
    bus.connect(limiter).connect(mix).connect(ctx.destination);
  }

  function set(on) {
    if (!on && !enabled) return false;
    try {
      if (!ctx || ctx.state === 'closed') init();
      if (!ctx) return false;
      clearTimeout(sleepTimer);
      const t = ctx.currentTime;
      enabled = !!on;
      mix.gain.setTargetAtTime(enabled ? 0.38 : 0, t, 0.007);
      if (enabled) {
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
      } else {
        previous.clear();
        for (const [node, until] of playing) if (until > t + 0.05) node.stop(t + 0.05);
        sleepTimer = setTimeout(() => {
          if (!enabled && ctx.state === 'running') ctx.suspend().catch(() => {});
        }, 140);
      }
    } catch {
      enabled = false;
    }
    return enabled;
  }

  function hit(name, strength = 0.6) {
    if (!enabled || !(strength > 0)) return;
    if (ctx.state === 'interrupted') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const rest = /^(belch|magic|fire|boom|freeze|croak)$/.test(name) ? 0.24 : 0.045;
    if (now - (previous.get(name) ?? -1) < rest) return;
    previous.set(name, now);
    const vol = Math.sqrt(Math.min(1, strength)),
      pitch = rand(0.92, 1.08);

    function contour(param, hz, t, len) {
      param.setValueAtTime(hz[0] * pitch, t);
      for (let i = 1; i < hz.length; ++i) {
        param.exponentialRampToValueAtTime(hz[i] * pitch, t + (len * i) / (hz.length - 1));
      }
    }

    function play(src, t, len) {
      playing.set(src, t + len);
      src.onended = () => playing.delete(src);
      if (src.buffer) src.start(t, Math.random());
      else src.start(t);
      src.stop(t + len);
    }

    function envelope(gain, t, len, attack, hold) {
      const env = ctx.createGain();
      const peak = gain * vol;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(peak, t + attack);
      if (hold) env.gain.linearRampToValueAtTime(peak * 0.85, t + attack + hold);
      env.gain.exponentialRampToValueAtTime(0.00001, t + len);
      env.connect(bus);
      return env;
    }

    // Numeric source types are filtered air, with the number denoting resonance.
    function fx(type, hz, gain, len, delay = 0, attack = 0.005, hold = 0) {
      const t = now + delay;
      let src, end;
      if (typeof type === 'number') {
        src = ctx.createBufferSource();
        src.buffer = hiss;
        src.loop = true;
        end = ctx.createBiquadFilter();
        end.type = 'bandpass';
        end.Q.value = type;
        src.connect(end);
      } else {
        src = end = ctx.createOscillator();
        src.type = type;
      }
      contour(end.frequency, hz, t, len);
      end.connect(envelope(gain, t, len, attack, hold));
      play(src, t, len);
    }

    // A fluttering glottal pulse through two moving vocal resonances.
    function throat(hz, vowel, len, gain, delay, wobble) {
      const t = now + delay;
      const voice = ctx.createOscillator(),
        flutter = ctx.createOscillator();
      voice.type = 'sawtooth';
      contour(voice.frequency, hz, t, len);
      contour(flutter.frequency, [32, 21, 14], t, len);
      const depth = ctx.createGain();
      depth.gain.value = wobble;
      flutter.connect(depth).connect(voice.detune);
      const env = envelope(gain, t, len, 0.018, len * 0.63);
      for (const [mult, q] of [
        [1, 4.2],
        [2.38, 6],
      ]) {
        const mouth = ctx.createBiquadFilter();
        mouth.type = 'bandpass';
        mouth.Q.value = q;
        contour(
          mouth.frequency,
          vowel.map((x) => x * mult),
          t,
          len,
        );
        voice.connect(mouth).connect(env);
      }
      play(voice, t, len);
      play(flutter, t, len);
    }

    switch (name) {
      case 'on':
        fx('sine', [260, 585, 690, 620], 0.42, 0.17, 0, 0.006, 0.035);
        fx('sine', [190, 123, 86], 0.29, 0.14);
        break;
      case 'grab':
        fx('triangle', [192, 380, 311, 222], 0.36, 0.135, 0, 0.012, 0.044);
        fx(0.76, [740, 1340, 420], 0.77, 0.12, 0, 0.02, 0.016);
        break;
      case 'toss':
        fx(1.15, [490, 1660, 1250, 440], 1.05, 0.23, 0, 0.033, 0.064);
        fx('sine', [260, 680, 740, 490], 0.18, 0.195, 0, 0.021, 0.054);
        break;
      case 'slurp':
        fx(1.9, [550, 1630, 810, 2300, 680], 1.29, 0.236, 0, 0.023, 0.122);
        fx('triangle', [145, 450, 326, 639, 184], 0.25, 0.21, 0, 0.01, 0.133);
        fx('sine', [430, 180, 75], 0.45, 0.114, 0.158, 0.003, 0.014);
        break;
      case 'gulp':
        throat([180, 145, 92, 125], [790, 560, 290, 225], 0.216, 0.76, 0, 68);
        fx('sine', [232, 103, 81], 0.5, 0.196, 0.068, 0.009, 0.056);
        fx('sine', [252, 574, 620], 0.23, 0.092, 0.205, 0.004, 0.019);
        break;
      case 'crunch':
        fx('triangle', [287, 108, 71], 0.47, 0.17, 0, 0.004, 0.026);
        for (const t of [0, 0.021, 0.048, 0.091, 0.123, 0.173]) {
          fx(0.95, [rand(1700, 3950), 570], rand(0.65, 1.06), 0.081, t, 0.002, 0.007);
          fx('triangle', [rand(300, 680), 111], 0.16, 0.057, t, 0.001);
        }
        break;
      case 'belch':
        throat([79, 135, 99, 117, 80, 69, 55], [318, 593, 500, 431, 288, 205], 0.586, 1.12, 0, 319);
        fx('triangle', [92, 141, 99, 122, 81, 66, 55], 0.17, 0.586, 0, 0.036, 0.31);
        fx(2.5, [640, 540, 381, 163], 0.68, 0.62, 0, 0.046, 0.39);
        fx('sine', [212, 464, 550], 0.24, 0.103, 0.52, 0.006, 0.014);
        break;
      case 'fire':
        fx(0.5, [300, 1520, 650, 280], 1.06, 0.49, 0, 0.069, 0.159);
        fx(0.8, [105, 388, 153], 1.75, 0.55, 0, 0.044, 0.131);
        for (let i = 0; i < 6; i++) fx(1.3, [3300, 680], 0.51, 0.052, rand(0.074, 0.344), 0.002);
        break;
      case 'boom':
        fx('sine', [189, 69, 54, 47], 0.68, 0.47, 0, 0.003, 0.082);
        fx(0.7, [1850, 500, 183], 1.03, 0.32, 0, 0.003, 0.038);
        fx(0.61, [363, 184, 93], 1.66, 0.659, 0.01, 0.021, 0.133);
        fx('triangle', [510, 151, 85, 66], 0.24, 0.29, 0.026, 0.009, 0.058);
        break;
      case 'freeze':
        fx(1.3, [490, 2890, 1840], 0.78, 0.49, 0, 0.125, 0.077);
        for (let i = 0; i < 7; ++i) {
          const f = rand(1150, 3050);
          fx('sine', [f, f * 0.95], rand(0.042, 0.099), rand(0.134, 0.34), rand(0.024, 0.28), 0.002, 0.017);
        }
        break;
      case 'pop':
        fx('sine', [252, 862, 1020], 0.42, 0.096, 0, 0.005, 0.023);
        fx('sine', [179, 110, 96], 0.46, 0.112);
        break;
      case 'croak':
        fx(1.4, [1910, 920, 480], 1.22, 0.099, 0, 0.006, 0.009);
        throat([123, 218, 188, 161, 128], [340, 810, 743, 621, 357], 0.342, 1.12, 0.029, 123);
        fx('triangle', [123, 218, 188, 161, 128], 0.19, 0.329, 0.029, 0.018, 0.128);
        break;
      case 'magic':
        fx(3.5, [233, 830, 3110, 726], 1.18, 0.548, 0, 0.177, 0.119);
        for (let i = 0; i < 4; ++i) {
          const f = rand(135, 215);
          fx('sine', [f, f * 2.45, f * 6.7, f * 3.2], 0.092, 0.422, i * 0.017, 0.087, 0.13);
        }
        fx('sine', [317, 96, 82], 0.44, 0.179, 0.323, 0.005, 0.04);
        break;
      case 'switch':
        fx(0.71, [420, 1580, 530], 0.89, 0.239, 0, 0.066, 0.052);
        fx('sine', [179, 114, 436, 675], 0.31, 0.247, 0, 0.022, 0.094);
        break;
      case 'bounce':
        fx('sine', [124, 350, 162, 250, 199, 227], 0.36, 0.296, 0, 0.009, 0.104);
        fx('triangle', [247, 718, 319, 499, 409, 453], 0.1, 0.26, 0, 0.013, 0.081);
        break;
    }
  }

  window.chowSound = { set, hit };
})();
