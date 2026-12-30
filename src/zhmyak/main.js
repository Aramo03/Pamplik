'use strict';
const cache = ['src/zhmyak/m0.webp', 'src/zhmyak/m1.webp', 'src/zhmyak/m2.webp', 'src/zhmyak/m3.webp'];
const $ = (s) => document.querySelector(s),
  TAU = Math.PI * 2,
  clamp = (x, min = -1, max = 1) => Math.min(max, Math.max(min, x));
const s = {
  index: 0,
  colors: cast[0].colors,
  t: 0,
  zap: 0,
  wind: 0,
  bounce: 0,
  px: 0,
  py: 0,
  comb: 0,
  press: 0,
  dx: 0,
  dy: 0,
  wx: 0,
  wy: 0,
  lookX: 0.02,
  lookY: 0,
  mx: 0,
  my: 0,
  blink: 0,
  sleep: 0,
  bite: 0,
  sneeze: 0,
  squint: 0,
  yawn: 0,
};
const face = $('#face').getContext('2d');
const body = $('#body'),
  target = $('#target'),
  still = $('#still'),
  coat = $('#coat'),
  shadow = $('#shadow'),
  help = $('#help');
const tuft = $('#tufts').getContext('2d'),
  fx = $('#fx').getContext('2d'),
  stage = $('#stage');
const words = $('#words'),
  mark = $('#annotation'),
  accent = $('#accents');
const buttons = [...document.querySelectorAll('[data-tool]')],
  letters = [...document.querySelectorAll('#headline path')];
const prefers = matchMedia('(prefers-reduced-motion: reduce)');
let quiet = prefers.matches;
prefers.addEventListener('change', (e) => {
  quiet = e.matches;
  bits.length = 0;
});
const { min, max, hypot, exp, abs, cos, sin, random } = Math;
const voicePitch = [1, 0.8, 1.17, 0.91];
const hit = (id, amt, pitch = 1) => window.foley.hit(id, amt, pitch);
const speak = (id, amt) => hit(id, amt, voicePitch[s.index]);
let W, H, R, cx, cy, dpr, headline;
const mix = (a, b, f) => a + (b - a) * f;
const rect = $('#mascot');
let lastFur = -1,
  lastFrame = 0,
  draw = null,
  slow = 0,
  fxDirty = false;
let t = 0,
  idle = 0,
  spent = 0,
  sec = -1,
  busy = 0,
  blinkAt = 2.9,
  glanceAt = 3,
  glance = [0, 0.02];
let tool = 'grab',
  hover = -1,
  holding = null,
  preview = -1,
  change = null;
let first = true,
  count = 0,
  sayUntil = 0,
  tapAt = -1,
  lastHeart = -1,
  lastZ = -1,
  lastPop = -1,
  zapped = false,
  sleepy = false;
let waveAt = -10,
  waveForce = 0.5;
const ptr = { x: 0, y: 0, sx: 0, sy: 0, moved: -10, vx: 0, vy: 0, inside: false };
const toolText = {
  grab: 'тяни и отпускай',
  wind: 'только не в глаза',
  comb: 'чеши за ушком',
  zap: 'зажми подольше',
};
const lines = {
  grab: [
    'у тебя палец\nлишний?',
    'руки где мыли?',
    'ай. ещё раз.',
    'мне вообще-то\nна работу',
    'а если я тебя\nтак же?',
    'я позову маму',
  ],
  wind: ['я и так сухой!', 'закрой окно', 'держите чёлку!', 'сдуло мысли'],
  comb: ['вот тут, да', 'м-р-р-р-р', 'ещё пять минут', 'а ты мне\nнравишься'],
  zap: ['искры между нами', 'пахнет тостами', 'где моё тело?', 'я всё вспомнил'],
};
const counters = { grab: 0, wind: 0, comb: 0, zap: 0 };
function say(text, seconds = 3) {
  if (words.textContent !== text) {
    words.textContent = text;
    words.style.fontSize = text.length > 16 || text.split('\n').some((x) => x.length > 13) ? '.82em' : '';
    if (!quiet)
      words.animate(
        [
          { opacity: 0.1, transform: 'translateY(8px) rotate(4deg) scale(.88)' },
          { opacity: 1, transform: 'translateY(-2px) rotate(-2deg) scale(1.05)', offset: 0.63 },
          { transform: 'none' },
        ],
        { duration: 310, easing: 'ease-out' },
      );
  }
  sayUntil = t + seconds;
}
function quip(id) {
  const set = lines[id];
  say(set[counters[id]++ % set.length]);
}
function wave(strength = 0.75) {
  waveAt = t;
  waveForce = strength;
  if (!quiet)
    accent.animate([{ scale: '1' }, { scale: '1.38', rotate: '10deg', offset: 0.33 }, { scale: '1' }], {
      duration: 380,
      easing: 'ease-out',
    });
}
function spring() {
  return {
    v: 0,
    n: 0,
    step(aim, stiff, drag, dt) {
      let laps = Math.ceil(dt * 110);
      for (let n = 0; n < laps; n++) {
        const h = dt / laps;
        this.v += ((aim - this.n) * stiff - this.v * drag) * h;
        this.n += h * this.v;
      }
      return this.n;
    },
  };
}
const X = spring(),
  Y = spring(),
  roll = spring(),
  squash = spring(),
  jump = spring(),
  pop = spring();
function resize() {
  const box = rect.getBoundingClientRect();
  W = stage.clientWidth;
  H = stage.clientHeight;
  cx = box.left;
  cy = box.top;
  R = parseFloat(getComputedStyle(body).width) / 3.2;
  dpr = min(2, window.devicePixelRatio || 1);
  headline = $('#headline').getBoundingClientRect();
  const pixels = Math.round(clamp(R * 3.2 * max(dpr, 1.25), 480, 1190));
  coat.width = coat.height = pixels;
  tuft.canvas.width = tuft.canvas.height = Math.round(pixels * 0.8);
  face.canvas.width = face.canvas.height = Math.round(clamp(R * 2.2 * max(1.5, dpr), 380, 1100));
  fx.canvas.width = Math.round(W * dpr);
  fx.canvas.height = Math.round(H * dpr);
  lastFur = -1;
}
function mild() {
  draw = null;
  coat.style.visibility = 'hidden';
  still.style.visibility = 'visible';
  tuft.canvas.style.display = 'block';
  lastFur = -1;
}
function cursors() {
  const icons = { grab: 'pointer', wind: 'wind', comb: 'brush', zap: 'bolt' };
  for (const [mode, id] of Object.entries(icons)) {
    const scale = mode === 'comb' ? 1.15 : 1;
    const fill =
      mode === 'wind' ? 'none' : mode === 'zap' ? '#ffdf42' : mode === 'comb' ? '#ffbbda' : '#fffdf6';
    const svg = $('#' + id).outerHTML.replace(/fill="none"/g, 'fill="' + fill + '"');
    const image =
      '<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42" viewBox="0 0 32 32"><g transform="translate(2 2) scale(' +
      scale +
      ')" stroke-linecap="round" stroke-linejoin="round">' +
      (mode === 'wind' ? '<g stroke-width="5.3" stroke="white">' + svg + '</g>' : '') +
      '<g stroke="#17131c" stroke-width="2">' +
      svg +
      '</g></g></svg>';
    const pos = mode === 'grab' ? '15 7' : mode === 'zap' ? '18 33' : '21 21';
    const cursor = 'url("data:image/svg+xml,' + encodeURIComponent(image) + '") ' + pos + ', pointer';
    target.style.setProperty('--' + mode, cursor);
  }
  target.style.cursor = 'var(--grab)';
}
function setCast(id) {
  s.index = id;
  s.colors = cast[id].colors;
  still.src = cache[id];
  document.documentElement.style.setProperty('--bg', cast[id].bg);
  document.documentElement.style.setProperty('--core', cast[id].core);
  $('meta[name=theme-color]').content = cast[id].bg;
  target.setAttribute('aria-label', 'Потрогать. Пушистик ' + cast[id].name);
  lastFur = -1;
}
function another() {
  if (change) return;
  release(true);
  preview = -1;
  change = { time: t, done: false };
  idle = 0;
  first = false;
  wave(1);
  hit('switch');
  if (!quiet)
    $('#next svg').animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
      duration: 530,
      easing: 'cubic-bezier(.2,.8,.4,1.35)',
    });
}
function swap() {
  const id = (s.index + 1) % cast.length;
  setCast(id);
  count = 0;
  s.sleep = s.yawn = s.sneeze = 0;
  for (const a of [X, Y, roll, jump, squash, pop]) a.n = a.v = 0;
  say(cast[id].intro, 4);
  speak('hello');
  explode(0, 0, 22);
}
function select(id) {
  if (change) return;
  release(true);
  zapped = false;
  preview = -1;
  tool = id;
  target.dataset.tool = id;
  target.style.cursor = 'var(--' + id + ')';
  idle = 0;
  buttons.forEach((btn) => btn.setAttribute('aria-pressed', btn.dataset.tool === id));
  if (id !== 'grab' && id !== 'zap') hit('select');
  say(toolText[id], 3.6);
  wave(0.38);
  preview = t;
  if (id === 'grab') {
    squash.v = 4.2;
    jump.v = -2.6;
    hit('pop', 0.38);
  }
  if (id === 'comb') swirl(0.25, -0.4);
  if (id === 'zap') hit('zap', 0.25);
}
function begin(x, y, id) {
  if (holding || help.open || change) return;
  preview = -1;
  idle = 0;
  busy = t;
  zapped = false;
  ptr.sx = ptr.x = x;
  ptr.sy = ptr.y = y;
  ptr.vx = ptr.vy = 0;
  ptr.moved = t;
  holding = { id, x: X.n, y: Y.n };
  target.classList.add('hold');
  count++;
  blinkAt = t + 2.7;
  if (sleepy) {
    say('а? я встал!');
    sleepy = false;
  } else if (first && tool === 'grab') {
    say(spent < 1 ? 'ни секунды!' : 'тебя хватило\nна ' + Math.floor(spent) + ' сек.', 3.5);
  } else quip(tool);
  first = false;
  if (tool === 'grab') {
    tapAt = t;
    wave(0.65);
    squash.v = 5.1;
    jump.v = -2;
    if (count % 4 === 0 || (s.index === 2 && count % 2 === 0)) {
      s.bite = 1;
      s.biteAt = t;
      speak('bite');
      say('кусь!');
      pop.v = 4.6;
      explode((x - cx) / R, (y - cy) / R, 8);
    } else speak('tap', 0.77);
  } else if (tool === 'comb') {
    swirl((x - cx) / R, (y - cy) / R);
    speak('content', 0.5);
  } else if (tool === 'zap') {
    wave(0.65);
    hit('zap', 0.75);
  } else {
    wave(0.38);
    speak('gust', 0.61);
  }
}
function release(silent = false) {
  if (!holding) return;
  const life = t - busy,
    id = holding.id;
  holding = null;
  target.classList.remove('hold');
  if (typeof id === 'number' && target.hasPointerCapture(id)) target.releasePointerCapture(id);
  foley.loop(null);
  idle = 0;
  if (tool === 'grab') {
    const dist = hypot(X.n, Y.n);
    X.v = clamp(X.v * 0.2 - X.n * 4.2, -8, 8);
    Y.v = clamp(Y.v * 0.2 - Y.n * 4.2, -6, 6);
    if (dist > 0.19) {
      if (!silent) hit('boing', min(0.85, 0.49 + dist * 0.19), 0.86 + min(0.32, dist * 0.15));
      squash.v = -4.8;
      explode(X.n, Y.n, 13);
      wave(1);
      say('я не рогатка!');
    } else {
      if (!silent && life > 0.15 && t - (s.biteAt ?? -1) > 0.29) hit('release', 0.46);
      jump.v = life < 0.15 ? -3.5 : -5;
      squash.v = life < 0.12 ? 4 : -3;
      explode(X.n, Y.n, 5);
    }
  } else {
    preview = life < 0.25 ? t - 0.04 : -1;
    if (tool === 'comb') swirl((ptr.x - cx) / R, (ptr.y - cy) / R);
    if (tool === 'wind') {
      jump.v = -3.7;
      if (!silent && life > 0.38) hit('release', 0.36);
    }
    if (tool === 'zap' && !zapped) explode(X.n, Y.n, 8);
  }
}
function move(e) {
  if (holding && e.pointerId !== holding.id) return;
  const x = e.clientX,
    y = e.clientY;
  ptr.vx = clamp(ptr.vx + ((x - ptr.x) / R) * 4);
  ptr.vy = clamp(ptr.vy + ((y - ptr.y) / R) * 4);
  ptr.x = x;
  ptr.y = y;
  ptr.moved = t;
  ptr.inside = true;
  const k = (x - headline.left) / headline.width,
    v = (y - headline.top) / headline.height;
  hover = v > 0.15 && v < 1 && k > 0 && k < 1 ? k : -1;
  if (holding) idle = 0;
}
stage.addEventListener('pointermove', move);
stage.addEventListener('pointerleave', () => {
  ptr.inside = false;
  hover = -1;
});
target.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || holding || change) return;
  e.preventDefault();
  target.setPointerCapture(e.pointerId);
  begin(e.clientX, e.clientY, e.pointerId);
});
for (const event of ['pointercancel', 'pointerup', 'lostpointercapture'])
  target.addEventListener(event, (e) => {
    if (holding && holding.id === e.pointerId) release(event !== 'pointerup');
  });
target.addEventListener('click', (e) => {
  if (e.detail === 0 && !holding && t - busy > 0.08) {
    begin(cx, cy, 'click');
    release();
  }
});
target.addEventListener('contextmenu', (e) => e.preventDefault());
buttons.forEach((btn) => btn.addEventListener('click', () => select(btn.dataset.tool)));
$('#next').addEventListener('click', another);
$('#audio').addEventListener('click', (e) => {
  const btn = e.currentTarget,
    on = btn.getAttribute('aria-pressed') !== 'true';
  foley.set(on);
  if (on) hit('on');
  btn.setAttribute('aria-pressed', on);
  btn.querySelector('span').textContent = on ? 'Звук вкл.' : 'Звук выкл.';
});
$('#info').addEventListener('click', () => {
  release(true);
  help.showModal();
  hit('pop', 0.38);
});
const close = () => {
  if (help.open) help.close();
};
$('#play').onclick = $('#close').onclick = close;
help.addEventListener('click', (e) => {
  if (e.target === help) close();
});
help.addEventListener('close', () => {
  idle = 0;
  lastFrame = performance.now();
});
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || help.open) return;
  if (e.code === 'Escape') {
    release(true);
    return;
  }
  if (e.code === 'Space' || (e.code === 'Enter' && e.target === target)) e.preventDefault();
  if (e.repeat) return;
  if (/^Digit[1-4]$/.test(e.code)) select(buttons[Number(e.code.at(-1)) - 1].dataset.tool);
  if (e.code === 'KeyN') another();
  if (e.code === 'Space' || (e.code === 'Enter' && e.target === target)) {
    e.preventDefault();
    begin(cx, cy, 'keys');
  }
});
window.addEventListener('keyup', (e) => {
  if (holding?.id === 'keys' && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    release();
  }
});
function reset() {
  release(true);
  preview = -1;
  hover = -1;
  ptr.inside = false;
  lastFrame = 0;
}
window.addEventListener('blur', reset);
document.addEventListener('visibilitychange', reset);
window.addEventListener('resize', resize);
coat.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  mild();
});
function updateTime(dt) {
  spent += dt;
  if (sec === Math.floor(spent)) return;
  sec = Math.floor(spent);
  $('time').textContent = [Math.floor(sec / 3600), Math.floor(sec / 60) % 60, sec % 60]
    .map((n) => ('0' + n).slice(-2))
    .join(':');
  if (sec > 0 && sec % 60 === 0 && !holding) {
    const minutes = sec / 60;
    say(minutes === 1 ? 'минуту назад\nу тебя были дела' : minutes + ' мин.\nмы тут живём', 4);
    wave(1.1);
    explode(0, -0.44, 41, 'confetti');
    jump.v = -5;
    hit('pop');
    idle = 0;
  }
}

function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden || help.open) {
    lastFrame = now;
    return;
  }
  const elapsed = lastFrame ? max(0, (now - lastFrame) * 0.001) : 0.016;
  lastFrame = now;
  const dt = min(0.052, elapsed);
  t += dt;
  s.t = t;
  updateTime(elapsed);
  if (draw && t > 1.1) {
    if (elapsed > 0.055) slow++;
    else slow = max(0, slow - 0.65);
    if (slow > 10) mild();
  }
  const fade = (n) => 1 - exp(-dt * n),
    live = quiet ? 0.12 : 1;
  if (!holding) idle += dt;
  let entry = 1,
    spin = 0;
  if (change) {
    const q = (t - change.time) / (quiet ? 0.15 : 0.57);
    if (q >= 0.314 && !change.done) {
      swap();
      change.done = true;
    }
    if (!quiet) {
      if (q < 0.314) {
        entry = max(0.05, 1 - 10 * q * q);
        spin = -q * 2;
      } else {
        const u = (q - 0.314) / 0.686;
        entry = max(0.05, 1 - Math.pow(1 - u, 3) * cos(5 * u));
        spin = 0.75 * (1 - u) ** 3;
      }
    }
    if (q >= 1) change = null;
  } else if (!quiet && t < 0.67) {
    const q = t / 0.67;
    entry = max(0.05, 1 - Math.pow(1 - q, 4) * cos(6.6 * q));
    spin = -0.25 * (1 - q) ** 3;
  }
  const previewing = preview > 0 && t - preview < 0.5;
  const held = Boolean(holding),
    active = held ? 1 : previewing ? 0.85 * clamp((0.5 - (t - preview)) * 5, 0, 1) : 0;
  const age = t - busy,
    DX = (ptr.x - cx) / R,
    DY = (ptr.y - cy) / R;
  let aimX = 0,
    aimY = 0,
    tilt = 0;
  let grab = tool === 'grab' && held;
  const zap = tool === 'zap' && !zapped ? active : 0;
  const blowing = tool === 'wind' ? active : 0,
    combing = tool === 'comb' ? active : 0;
  if (held && tool === 'zap' && !zapped && age > 1.38) {
    zapped = true;
    lastPop = t;
    wave(1.5);
    speak('discharge');
    jump.v = -6.8;
    pop.v = 7.1;
    explode(X.n, Y.n, 38, 'confetti');
    say('я заряжен\nна выходные');
    if (!quiet) particle('ring', X.n, Y.n, 0, 0, 1.56, cream, 0.57);
  }
  s.zap = mix(s.zap, zap, fade(16));
  s.wind = mix(s.wind, blowing, fade(12));
  s.comb = mix(s.comb, combing, fade(11));
  s.press = mix(s.press, grab ? 1 : 0, fade(19));
  if (held) {
    const id = grab ? 'rub' : tool;
    foley.loop(
      id,
      zapped && id === 'zap'
        ? 0
        : grab
          ? min(0.8, hypot(ptr.vx, ptr.vy) * 0.53 + min(0.24, hypot(X.n, Y.n) * 0.22))
          : id === 'zap'
            ? min(0.78, 0.25 + age * 0.42)
            : id === 'comb'
              ? min(0.84, 0.35 + hypot(ptr.vx, ptr.vy))
              : 0.64,
      grab ? min(1, hypot(X.n, Y.n) * 0.83) : undefined,
    );
  }
  if (zap > 0.15 && !quiet && random() < dt * 22) {
    let a = random() * TAU;
    particle('spark', cos(a), sin(a), cos(a) * 2, sin(a) * 2, 0.057, gold, 0.4);
  }
  if (blowing > 0.05) {
    const inv = 1 / max(0.1, hypot(DX, DY));
    const u = held && hypot(DX, DY) > 0.24 ? -DX * inv : 0.96;
    const v = held && hypot(DX, DY) > 0.24 ? DY * inv : 0.16;
    s.wx = mix(s.wx, u, fade(9));
    s.wy = mix(s.wy, v, fade(9));
  }
  if (held || previewing) {
    s.px = held ? clamp(DX - X.n) : -0.24;
    s.py = held ? clamp(Y.n - DY) : 0.35;
    s.dx = mix(s.dx, ptr.vx * 1.3, fade(13));
    s.dy = mix(s.dy, -ptr.vy * 1.3 - 0.3, fade(13));
  }
  if (combing > 0.15 && t - lastHeart > 0.24) {
    lastHeart = t;
    swirl(clamp(DX, -0.9, 0.9), clamp(DY, -0.9, 0.4));
  }
  if (grab) {
    const sx = ((ptr.x - ptr.sx) / R) * 0.82,
      sy = ((ptr.y - ptr.sy) / R) * 0.82;
    const maxX = max(0.19, W / (2 * R) - 0.94);
    aimX = clamp(sx + holding.x, -maxX, maxX);
    aimY = clamp(sy + holding.y, -1.36, 0.34);
    tilt = aimX * 0.23;
  } else {
    aimX = s.wx * s.wind * 0.35;
    aimY = -s.wy * s.wind * 0.23;
    tilt = s.wx * s.wind * 0.22 + s.comb * 0.105 * sin(8 * t);
  }
  if (!quiet && idle > 18 && idle < 24) {
    if (!sleepy) {
      sleepy = true;
      say('я на пять минут', 5.5);
      hit('sleep', 0.29);
    }
    if (t - lastZ > 0.71 && idle > 18.8) {
      lastZ = t;
      particle('sleep', 0.81, -0.48, 0.19, -0.48, 0.165, ink, 1.85);
    }
  } else if (sleepy) {
    sleepy = false;
    if (idle >= 24) {
      jump.v = -4.4;
      explode(0, 0, 8);
      speak('sneeze', 0.47);
      idle = 0;
    }
  }
  s.sleep = mix(s.sleep, sleepy && idle > 18.5 ? 1 : 0, fade(8));
  s.sneeze = 0;
  s.yawn = sleepy ? max(0, 1 - abs(idle - 18.57) * 1.8) : 0;
  if (quiet) idle = min(idle, 2);
  if (!quiet && t > blinkAt + 0.26) blinkAt = t + 2.3 + random() * 3.9;
  s.blink = quiet ? 0 : max(0, 1 - abs(t - blinkAt - 0.085) * 11.7);
  s.squint = max(0, 1 - abs(t - tapAt - 0.077) * 9.5, 1 - abs(t - lastPop - 0.06) * 6.1);
  if (s.biteAt) s.bite = clamp(1 - (t - s.biteAt - 0.21) * 6, 0, 1);
  if (t > glanceAt) {
    glanceAt = t + 1.05 + random() * 2.85;
    glance = random() > 0.45 ? [random() * 0.95 - 0.475, random() * 0.62 - 0.23] : [0, 0.034];
  }
  const follow = (ptr.inside && t - ptr.moved < 4.6) || held;
  const mag = max(1.1, hypot(DX - X.n, DY - Y.n));
  const gx = follow ? (DX - X.n) / mag : quiet ? 0 : glance[0],
    gy = follow ? -(DY - Y.n) / mag : quiet ? 0 : glance[1];
  s.lookX = mix(s.lookX, gx, fade(10));
  s.lookY = mix(s.lookY, gy, fade(10));
  const x = X.step(aimX, grab ? 198 : 126, grab ? 19 : 9.3, dt);
  const y = Y.step(aimY, grab ? 199 : 158, grab ? 22 : 11.8, dt);
  const j = jump.step(0, 120, 8.9, dt) * live;
  const rot = roll.step(tilt + 0.041 * s.lookX, 151, 13, dt);
  const sq = clamp(squash.step(s.press * 0.186 + 0.037 * s.comb, 234, 14.4, dt), -0.3, 0.3);
  const pulse = pop.step(0, 192, 12, dt);
  const breath = live * (sin(t * 2.23) * 0.014 + sin(3.7 * t) * 0.004);
  const bob = live * (sin(t * 2.23 + 0.2) * 0.025 + sin(t * 1.4) * 0.017);
  const z = s.zap * live;
  const jitterX = 0.033 * z * sin(t * 75),
    jitterY = 0.023 * z * cos(t * 84);
  const onX = x + jitterX,
    onY = y + j + bob + jitterY + 0.045 * s.sleep;
  const stretchy = live * min(0.18, abs(X.v) * 0.016 + abs(x) * 0.064);
  const tall = live * min(0.16, abs(Y.v) * 0.016 + max(0, -y) * 0.092);
  const size = (entry + pulse * live) * (1 + 0.038 * s.zap);
  const sx = size * (1 + 0.85 * sq + stretchy - 0.54 * tall - breath + 0.056 * s.wind);
  const sy = size * (1 - sq - 0.58 * stretchy + tall + breath - 0.044 * s.wind);
  const base = 'translate3d(' + onX * R + 'px,' + onY * R + 'px,0)';
  body.style.transform =
    base +
    ' rotate(' +
    (rot * live + spin + 0.018 * live * sin(t * 1.94) + s.sleep * 0.127) +
    'rad) scale(' +
    sx +
    ',' +
    sy +
    ')';
  target.style.transform = base + ' scale(' + clamp(sx, 0.9, 1.3) + ',' + clamp(sy, 0.92, 1.3) + ')';
  shadow.style.transform =
    'translateX(' + x * R * 0.79 + 'px) scale(' + max(0.5, 1 + onY * 0.37) * min(1.1, entry) + ')';
  shadow.style.opacity = clamp(0.72 + onY * 0.61, 0.12, 0.9);
  mark.style.opacity = clamp(1 + min(0, x) * 1.9, 0.08, 1);
  if (t > sayUntil && sayUntil > 0 && !sleepy) {
    say(
      first
        ? 'он кусается'
        : tool === 'grab'
          ? ['он кусается', 'смотрит на тебя', 'осторожно, зубы', 'укроп на связи'][s.index]
          : toolText[tool],
      -1,
    );
    sayUntil = 0;
  }
  const ease = fade(9);
  s.mx = mix(s.mx, clamp(-X.v * 0.023 - ptr.vx * 0.032, -0.14, 0.14), ease);
  s.my = mix(s.my, clamp((Y.v + jump.v) * 0.019 + ptr.vy * 0.025, -0.14, 0.14), ease);
  s.bounce = sq * 2 + pulse;
  ptr.vx *= exp(-dt * 10);
  ptr.vy *= exp(-dt * 10);
  const activeFur = held || previewing || abs(X.v) + abs(Y.v) > 1 || s.wind + s.zap + s.comb > 0.015;
  const redraw =
    lastFur < 0 ||
    ((activeFur || !quiet) && t - lastFur > (activeFur ? (draw ? 0.015 : 0.029) : draw ? 0.038 : 0.12));
  if (redraw) {
    if (draw) {
      draw(s);
      if (still.style.visibility !== 'hidden') {
        still.style.visibility = 'hidden';
        coat.style.visibility = 'visible';
      }
    } else {
      guardHairs(tuft, s);
      still.style.transform =
        'translate(' +
        s.wind * s.wx * 0.041 * R +
        'px,' +
        -s.wind * s.wy * 0.041 * R +
        'px) scale(' +
        (1 + z * 0.09) +
        ')';
    }
    lastFur = t;
  }
  faceDraw(face, s, cast[s.index]);
  if (fxDirty || bits.length || s.wind > 0.085 || z > 0.19) {
    fx.setTransform(dpr * R, 0, 0, dpr * R, dpr * cx, dpr * cy);
    fx.clearRect(-cx / R, -cy / R, W / R, H / R);
    fxDirty = Boolean(bits.length || s.wind > 0.085 || z > 0.19);
    if (z > 0.19) electricity(fx, onX, onY, z, t);
    if (s.wind > 0.085 && !quiet) windLines(fx, onX, onY, t);
    drawBits(fx, dt);
  }
  if (!quiet) {
    letters.forEach((e, i) => {
      const u = t - waveAt - 0.03 * abs(i - 4);
      const kick = u < 0 ? 0 : waveForce * exp(-u * 5) * sin(u * 17);
      const q = clamp((t - i * 0.033) / 0.545, 0, 1);
      const over = hover < 0 ? 0 : max(0, 1 - abs((i + 0.5) / 9 - hover) * 7.7);
      e.lift = mix(e.lift || 0, over, fade(16));
      const lift = (1 - q) ** 2 * 0.061 - 0.076 * kick - 0.042 * e.lift;
      e.style.transform =
        'translateY(' +
        lift * R +
        'px) scaleY(' +
        (1 - 0.24 * (1 - q) ** 2 + kick * 0.085 + 0.051 * e.lift) +
        ') rotate(' +
        (i % 2 ? 1 : -1) * (2.4 * kick + 2.2 * e.lift) +
        'deg)';
    });
  }
}
cursors();
setCast(0);
resize();
faceDraw(face, s, cast[0]);
try {
  draw = createCoat(coat);
} catch (e) {
  mild();
}
if (draw) tuft.canvas.style.display = 'none';
else mild();
requestAnimationFrame(animate);
