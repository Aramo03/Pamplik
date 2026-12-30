'use strict';
(() => {
  'use strict';
  let ctx, noise, bus, master, gesture, suspendTimer;
  let enabled = false;
  const last = new Map();
  const clamp = (a) => Math.max(0, Math.min(1, Number(a) || 0));
  const random = (a, b) => a + Math.random() * (b - a);

  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    noise = ctx.createBuffer(1, Math.round(1.73 * ctx.sampleRate), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; ++i) data[i] = random(-1, 1);
    bus = ctx.createBiquadFilter();
    bus.type = 'highpass';
    bus.frequency.value = 40;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 9;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.09;
    master = ctx.createGain();
    master.gain.value = 0;
    bus.connect(limiter).connect(master).connect(ctx.destination);
  }

  function set(on) {
    if (!on && !enabled) return;
    try {
      if (!ctx) init();
      clearTimeout(suspendTimer);
      enabled = !!on;
      master.gain.setTargetAtTime(enabled ? 0.4 : 0, ctx.currentTime, 0.008);
      if (enabled) {
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
      } else {
        stop();
        last.clear();
        suspendTimer = setTimeout(() => {
          if (!enabled) ctx.suspend().catch(() => {});
        }, 1000);
      }
    } catch {
      enabled = false;
    }
  }

  function air(q) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    src.connect(filter);
    return [src, filter];
  }

  function hit(id, amount = 0.6) {
    if (!enabled || !clamp(amount)) return;
    const now = ctx.currentTime;
    if (now - (last.get(id) ?? -10) < (id === 'sneeze' || id === 'sleep' ? 0.75 : 0.045)) return;
    last.set(id, now);
    const volume = Math.sqrt(clamp(amount));
    const pitch = random(0.93, 1.08);
    // A pitch curve through the gesture, followed by a short natural decay.
    function sound(type, hz, gain, duration, delay = 0, attack = 0.005, hold = 0) {
      const t = now + delay;
      let src, out;
      if (typeof type === 'number') {
        [src, out] = air(type);
      } else {
        src = out = ctx.createOscillator();
        src.type = type;
      }
      out.frequency.setValueAtTime(hz[0] * pitch, t);
      for (let i = 1; i < hz.length; i++) {
        out.frequency.exponentialRampToValueAtTime(hz[i] * pitch, t + (duration * i) / (hz.length - 1));
      }
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(gain * volume, t + attack);
      if (hold) env.gain.linearRampToValueAtTime(gain * volume * 0.8, t + attack + hold);
      env.gain.exponentialRampToValueAtTime(0.00001, t + duration);
      out.connect(env).connect(bus);
      if (src.buffer) src.start(t, Math.random() * noise.duration);
      else src.start(t);
      src.stop(t + duration + 0.005);
    }
    switch (id) {
      case 'on':
        sound('sine', [340, 730, 810, 740], 0.34, 0.165, 0, 0.009, 0.036);
        sound('sine', [194, 118, 86], 0.26, 0.13);
        break;
      case 'switch':
        sound(0.7, [390, 1600, 570], 0.95, 0.24, 0, 0.07, 0.05);
        sound('sine', [180, 105, 430, 650], 0.3, 0.24, 0, 0.03, 0.107);
        break;
      case 'select':
        sound('triangle', [720, 405, 320], 0.31, 0.068, 0, 0.003);
        sound(1, [1830, 1100], 0.55, 0.043);
        break;
      case 'tap':
        sound('sine', [245, 114, 90, 77], 0.54, 0.15, 0, 0.004, 0.019);
        sound('triangle', [440, 670, 820], 0.16, 0.087);
        sound(0.85, [1400, 390], 0.62, 0.08);
        break;
      case 'grab':
        sound('triangle', [165, 335, 218, 128], 0.27, 0.19, 0, 0.021, 0.067);
        sound(0.85, [730, 1350, 310], 0.91, 0.21, 0, 0.025, 0.051);
        break;
      case 'release':
        sound('sine', [270, 530, 640, 500], 0.34, 0.14, 0, 0.006, 0.032);
        sound('sine', [160, 96, 81], 0.29, 0.18);
        break;
      case 'boing':
        sound('sine', [148, 380, 183, 276, 197, 240, 215], 0.31, 0.44, 0, 0.014, 0.16);
        sound('triangle', [266, 760, 360, 555, 391, 480, 426], 0.08, 0.425, 0, 0.013, 0.105);
        break;
      case 'blink':
        sound('sine', [380, 170, 150], 0.15, 0.06);
        sound(1.2, [1480, 560], 0.39, 0.067);
        break;
      case 'zap':
        sound('triangle', [920, 120, 540, 82], 0.21, 0.153, 0, 0.003, 0.081);
        for (const t of [0, 0.048, 0.103]) sound(0.9, [2500, 760], 0.66, 0.068, t, 0.002);
        break;
      case 'sneeze':
        sound(1.3, [550, 1100, 1350], 0.96, 0.244, 0, 0.144);
        sound('triangle', [265, 390, 445], 0.11, 0.2, 0, 0.109);
        sound(0.64, [1560, 2230, 940, 300], 1.36, 0.45, 0.25, 0.009, 0.064);
        sound('triangle', [420, 178, 143, 112], 0.32, 0.285, 0.262, 0.01, 0.063);
        break;
      case 'sleep':
        sound(1.8, [270, 590, 360], 0.77, 0.81, 0, 0.34, 0.075);
        sound('triangle', [104, 134, 124, 98], 0.096, 0.73, 0, 0.301);
        break;
      case 'pop':
        sound('sine', [312, 875, 1020], 0.42, 0.091, 0, 0.005, 0.02);
        sound('sine', [174, 106, 93], 0.41, 0.108);
        break;
      case 'bite':
        sound('triangle', [212, 88, 67], 0.51, 0.162, 0, 0.005, 0.019);
        for (const t of [0, 0.024, 0.061, 0.095])
          sound(0.68, [random(1100, 2300), 330], 0.95, 0.072, t, 0.002);
        break;
    }
  }

  function stop() {
    if (!gesture) return;
    const t = ctx.currentTime;
    gesture.level.setTargetAtTime(0, t, 0.014);
    for (const src of gesture.sources) src.stop(t + 0.094);
    gesture = null;
  }

  // Modulate the texture itself so a slow stroke and a quick swipe feel different.
  const textures = {
    // band centre, range, Q, gain, flutter rate, depth
    wind: [240, 555, 0.64, 0.59, 2, 0.15],
    comb: [660, 1170, 1.4, 0.48, 42, 0.77],
    rub: [330, 740, 0.85, 0.39, 11, 0.37],
    zap: [860, 1400, 2.2, 0.36, 93, 0.72],
  };
  function loop(id, amount = 0) {
    if (!enabled) return;
    const a = clamp(amount);
    if (!Object.hasOwn(textures, id) || !a) return stop();
    const [base, range, q, gain, rate, depth] = textures[id];
    const t = ctx.currentTime;
    if (gesture?.id !== id) {
      stop();
      const [src, filter] = air(q);
      const output = ctx.createGain(),
        pulse = ctx.createGain(),
        mod = ctx.createGain();
      const lfo = ctx.createOscillator(),
        sources = [src, lfo];
      mod.gain.value = depth;
      lfo.frequency.value = rate * (0.45 + a);
      filter.frequency.value = base + a * range;
      lfo.connect(mod).connect(pulse.gain);
      filter.connect(pulse).connect(output).connect(bus);
      output.gain.value = 0;
      if (id === 'zap') {
        const buzz = ctx.createOscillator(),
          trim = ctx.createGain();
        buzz.type = 'triangle';
        buzz.frequency.value = 103;
        trim.gain.value = 0.18;
        buzz.connect(trim).connect(pulse);
        sources.push(buzz);
      }
      for (const source of sources) source.start();
      gesture = { id, sources, level: output.gain, freq: filter.frequency, rate: lfo.frequency };
    }
    if (Math.abs(gesture.amount - a) < 0.005) return;
    gesture.amount = a;
    gesture.freq.setTargetAtTime(base + a * range, t, 0.042);
    gesture.rate.setTargetAtTime(rate * (0.45 + a), t, 0.033);
    gesture.level.setTargetAtTime(gain * a, t, 0.029);
  }

  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.foley = { set, hit, loop };
})();
