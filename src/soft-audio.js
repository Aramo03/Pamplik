'use strict';

// Shared by both toys. Each voice is a small set of resonances with a moving pitch.
// All the shapes go to zero at both ends, including the repeating gestures.
window.createToyAudio = function createToyAudio(effects, gestures = {}) {
  let ctx,
    output,
    enabled = false,
    current,
    timer;
  const cache = new Map(),
    playing = new Map(),
    last = new Map();
  const { sin, cos, PI, min, max } = Math;
  const tau = PI * 2;
  const clamp = (x) => min(1, max(0, Number(x) || 0));
  const ease = (x) => x * x * (3 - 2 * x);

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx = new Audio();
    cache.clear();
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 1350;
    soft.Q.value = -3;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 7;
    limiter.ratio.value = 10;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.105;
    const master = ctx.createGain();
    master.gain.value = 0.55;
    soft.connect(limiter).connect(master).connect(ctx.destination);
    output = soft;
  }

  // Times are milliseconds. The pitch passes through the whole curve while the
  // body is still audible. The last part is left to the resonance dying away.
  function render(layers, seconds) {
    const rate = ctx.sampleRate;
    const duration = seconds || Math.max(...layers.map(({ ms, at = 0 }) => (ms + at) / 1000));
    const buffer = ctx.createBuffer(1, Math.ceil(duration * rate), rate);
    const data = buffer.getChannelData(0);
    for (const {
      hz,
      ms,
      gain,
      at = 0,
      attack = 9,
      hold = 0,
      tone = [1, 0.18, 0.046],
      wobble = 0,
      flutter = 0,
      decay = 2.6,
    } of layers) {
      const length = Math.round((ms * rate) / 1000);
      const start = Math.round((at * rate) / 1000);
      const rise = attack / ms,
        release = (attack + hold) / ms;
      let phase = 0;
      for (let i = 0; i < length; i++) {
        const u = i / (length - 1),
          t = i / rate;
        const v = min(1, u / 0.78) * (hz.length - 1),
          j = Math.floor(v);
        const frequency = hz[j] + ((hz[j + 1] ?? hz[j]) - hz[j]) * ease(v - j);
        const wave = sin(tau * flutter * t + 0.45 * sin(tau * 4.1 * t));
        phase += (tau * frequency * (1 + wobble * wave)) / rate;
        const env = u < rise ? ease(u / rise) : u < release ? 1 : ((1 - u) / (1 - release)) ** decay;
        // A little movement of the upper partials gives the vowels their shape.
        const a = sin(phase),
          b = 2 * cos(phase) * a;
        const sample = tone[0] * a + tone[1] * b + tone[2] * (3 - 4 * a * a) * a * (1 - 0.56 * u);
        data[(start + i) % data.length] += gain * env * sample * (1 - 0.18 * wave);
      }
    }
    return buffer;
  }

  function release(node, fade = 0.012) {
    const voice = playing.get(node);
    if (!voice || voice.ending) return;
    const now = ctx.currentTime;
    voice.ending = true;
    voice.level.setTargetAtTime(0, now, fade);
    node.stop(now + fade * 7);
  }

  function stop() {
    if (current) release(current.node);
    current = null;
  }

  function set(on) {
    if (!on && !enabled) return false;
    try {
      if (!ctx || ctx.state === 'closed') init();
      clearTimeout(timer);
      enabled = !!on;
      if (enabled) {
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
      } else {
        stop();
        last.clear();
        for (const node of playing.keys()) release(node, 0.006);
        timer = setTimeout(() => {
          if (!enabled && ctx.state === 'running') ctx.suspend().catch(() => {});
        }, 140);
      }
    } catch {
      enabled = false;
    }
    return enabled;
  }

  function start(key, recipe, repeat, speed, gain) {
    if (!cache.has(key)) cache.set(key, render(recipe.layers, recipe.seconds));
    const node = ctx.createBufferSource(),
      amp = ctx.createGain();
    node.buffer = cache.get(key);
    node.loop = repeat;
    node.playbackRate.value = speed;
    amp.gain.value = gain;
    node.connect(amp).connect(output);
    const voice = { node, level: amp.gain };
    playing.set(node, voice);
    node.onended = () => {
      playing.delete(node);
      node.disconnect();
      amp.disconnect();
    };
    node.start();
    return voice;
  }

  function hit(id, strength = 0.6) {
    if (!enabled || !Object.hasOwn(effects, id) || !clamp(strength)) return;
    const recipe = effects[id],
      now = ctx.currentTime;
    if (now - (last.get(id) ?? -10) < (recipe.rest ?? 0.068)) return;
    last.set(id, now);
    if (ctx.state === 'interrupted') ctx.resume().catch(() => {});
    const variation = 0.956 + 0.088 * Math.random();
    start('hit/' + id, recipe, false, variation, Math.sqrt(clamp(strength)));
  }

  function loop(id, strength = 0) {
    const a = clamp(strength);
    if (!enabled || !Object.hasOwn(gestures, id) || a < 0.012) return stop();
    const recipe = gestures[id];
    if (current?.id !== id) {
      stop();
      current = start('hold/' + id, recipe, true, 0.78 + 0.47 * a, 0);
      current.id = id;
    }
    if (Math.abs(current.amount - a) < 0.009) return;
    current.amount = a;
    current.node.playbackRate.setTargetAtTime(0.78 + 0.47 * a, ctx.currentTime, 0.085);
    current.level.setTargetAtTime(a, ctx.currentTime, 0.043);
  }

  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  return { set, hit, loop };
};
