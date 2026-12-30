'use strict';
const $ = (sel) => document.querySelector(sel),
  { PI, abs, min, max, hypot, sin, cos, random, exp, atan2 } = Math;
const TAU = 2 * PI,
  cap = (x, l = 0, h = 1) => min(h, max(l, x)),
  lerp = (a, b, u) => a + u * (b - a),
  smooth = (x) => cap(x) ** 2 * (3 - 2 * cap(x));
const stage = $('#world'),
  model = $('#model'),
  face = $('#face').getContext('2d'),
  clay = $('#clay'),
  shadow = $('#floor'),
  vac = $('#midnight'),
  frog = $('#frog'),
  tray = $('#tray'),
  title = $('#title'),
  fly = $('#fly'),
  fx = $('#fx').getContext('2d'),
  guide = $('dialog');
const lib = { ...treatsA, ...treatsB };
const pics = {},
  names = {
    burger: 'Бургер',
    donut: 'Пончик',
    chili: 'Острый перец',
    ice: 'Мороженое',
    bomb: 'Бомба',
    lemon: 'Лимон',
    disco: 'Диско-шар',
    mushroom: 'Гриб',
    soda: 'Газировка',
    star: 'Звезда',
  };
const menus = [Object.keys(treatsA), Object.keys(treatsB)];
const rate = matchMedia('(prefers-reduced-motion:reduce)');
let quiet = rate.matches;
rate.addEventListener('change', (e) => {
  quiet = e.matches;
});
const ink = '#201322',
  gold = '#ffdd34',
  pink = '#ff6696',
  cream = '#fffdf2';
const hit = (id, n) => chowSound.hit(id, n);
function oval(c, x, y, w, h, fill, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, max(0, w), max(0, h), angle, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}
function line(c, color, width, ...pts) {
  c.strokeStyle = color;
  c.lineJoin = c.lineCap = 'round';
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let j = 2; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
  c.stroke();
}
function rad(c, x, y, r, X, Y, R, ...colors) {
  const g = c.createRadialGradient(x, y, r, X, Y, R);
  for (let i = 0; i < colors.length; i += 2) g.addColorStop(colors[i], colors[i + 1]);
  return g;
}
function heart(c, x, y, r, col) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.beginPath();
  c.moveTo(0, 0.93);
  c.bezierCurveTo(-2.02, -0.54, -0.56, -1.43, 0, -0.55);
  c.bezierCurveTo(0.56, -1.43, 2.02, -0.54, 0, 0.93);
  c.fillStyle = col;
  c.fill();
  c.restore();
}
function star(c, x, y, n, r, k, color, angle = -PI / 2) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = angle + (PI * i) / n,
      l = i % 2 ? k * r : r;
    c.lineTo(x + l * cos(a), y + l * sin(a));
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
let W,
  H,
  R,
  CX,
  CY,
  D = 1,
  t = 0;
const s = { gazeX: 0, gazeY: 0, open: 0, shut: 0, faceY: 0, mood: '', reaction: 0, jaw: 0, swallow: 0 };
function renderFace() {
  const c = face,
    k = c.canvas.width / 2.8;
  c.setTransform(k, 0, 0, k, k * 1.4, k * 1.4);
  c.clearRect(-1.4, -1.4, 2.8, 2.8);
  const { gazeX: gx, gazeY: gy, open, shut, mood, reaction: v, jaw, swallow } = s;
  const has = (name) => (mood === name ? v : 0);
  c.save();
  c.translate(0.023 * gx, 0.023 * gy + s.faceY);
  for (const dir of [-1, 1]) {
    c.save();
    c.translate(0.476 * dir, -0.51);
    c.scale(0.342, 0.355);
    c.globalAlpha = 1 - 0.75 * shut;
    oval(
      c,
      0,
      0.045,
      1.48,
      1.48,
      rad(
        c,
        0,
        0.04,
        0.51,
        0,
        0.055,
        1.4,
        0,
        '#203512bc',
        0.33,
        '#1b350e85',
        0.57,
        '#213e0947',
        1,
        '#153b0500',
      ),
    );
    c.globalAlpha = 1;
    if (shut > 0.8) {
      c.lineWidth = 0.103;
      c.lineCap = 'round';
      c.strokeStyle = '#25152a';
      if (mood === 'lemon' || mood === 'chili')
        line(c, ink, 0.134, 0.56 * dir, -0.28, -0.42 * dir, 0.08, 0.51 * dir, 0.42);
      else {
        c.beginPath();
        c.moveTo(-0.65, 0.18);
        c.quadraticCurveTo(0, -0.43, 0.65, 0.18);
        c.stroke();
      }
    } else {
      c.scale(1, 0.99 - shut * 0.84);
      const g = rad(
        c,
        -0.27,
        -0.32,
        0.1,
        0,
        0,
        1.04,
        0,
        '#ffffff',
        0.44,
        '#fffefb',
        0.68,
        '#faf9f0',
        0.86,
        '#e7e4d9',
        0.96,
        '#ccc5bc',
        1,
        '#979076',
      );
      oval(c, 0, 0, 1, 1, g);
      c.clip();
      const x = -dir * 0.122 + gx * 0.269 + dir * has('bomb') * 0.19,
        y = 0.103 + gy * 0.253 - 0.28 * has('soda') + 0.032 * jaw;
      c.translate(x, y);
      const r = 0.626 + open * 0.061 - has('bomb') * 0.29 - has('chili') * 0.2 + has('mushroom') * 0.116;
      c.scale(r, r * 1.045);
      if (has('donut') > 0.1)
        heart(
          c,
          0,
          0.07,
          1.09,
          rad(c, -0.35, -0.5, 0.1, 0, 0, 1.06, 0, '#ff7ea3', 0.34, '#ff2764', 1, '#b8002e'),
        );
      else if (has('star') > 0.15) {
        oval(c, 0, 0, 1, 1, ink);
        star(c, 0, 0, 5, 0.91, 0.48, gold, t * 1.8);
      } else {
        oval(
          c,
          0,
          0,
          1,
          1,
          rad(c, -0.32, -0.52, 0.06, 0, 0, 1, 0, '#342633', 0.46, '#1a1020', 0.84, '#120b17', 1, '#422439'),
        );
        oval(c, -0.331, -0.395, 0.221, 0.194, '#fff', -0.76);
        oval(c, 0.077, -0.578, 0.081, 0.077, '#ffffffcf');
        oval(c, 0.36, 0.55, 0.153, 0.053, '#fff2ff25', -0.48);
      }
    }
    c.restore();
  }
  if (has('disco') > 0.05) {
    c.save();
    c.translate(0, -0.522);
    c.rotate(0.034 * sin(t * 9));
    c.scale(1, 0.92);
    c.lineWidth = 0.051;
    c.strokeStyle = '#130923';
    c.lineJoin = 'round';
    for (const q of [-1, 1]) {
      c.save();
      c.scale(q, 1);
      c.beginPath();
      c.moveTo(0.052, -0.213);
      c.lineTo(0.948, -0.25);
      c.quadraticCurveTo(0.89, 0.44, 0.5, 0.35);
      c.quadraticCurveTo(0.13, 0.346, 0.052, -0.213);
      c.fillStyle = rad(
        c,
        0.62,
        -0.67,
        0,
        0.35,
        -0.59,
        1.1,
        0,
        '#fac3f2',
        0.42,
        '#7543fa',
        0.92,
        '#12061e',
      );
      c.fill();
      c.stroke();
      c.clip();
      line(c, '#fff9', 0.067, 0.67, -0.23, 0.315, 0.36);
      line(c, '#fff7', 0.036, 0.81, -0.23, 0.455, 0.36);
      c.restore();
    }
    line(c, '#130923', 0.09, -0.13, -0.13, 0.13, -0.13);
    c.restore();
  }
  c.save();
  c.translate(0.018 * gx, 0.018 * gy - 0.035 * open + 0.035 * swallow);
  for (const dir of [-1, 1]) {
    const x = dir * 0.084;
    oval(c, x, -0.146, 0.027, 0.039, '#e7ff886e', dir * -0.35);
    oval(c, x, -0.154, 0.023, 0.036, '#427818', dir * -0.4);
    oval(c, x, -0.161, 0.016, 0.024, '#294d06', dir * -0.4);
  }
  const round = cap(max(has('bomb'), has('chili'), has('soda'), has('lemon'), has('ice')));
  const w = 0.484 + 0.139 * open - 0.333 * round + 0.037 * jaw;
  const y0 = 0.003 - 0.033 * open + 0.072 * round + 0.032 * jaw;
  const h = max(0.04, 0.281 + 0.371 * open - 0.193 * jaw - 0.15 * swallow - 0.091 * round);
  c.save();
  c.translate(0, y0);
  c.scale(w, h);
  function outline() {
    c.beginPath();
    c.moveTo(-1, 0.083);
    c.bezierCurveTo(-1, -0.11, -0.74, 0.04 - 0.22 * open, -0.012, -0.19 * open);
    c.bezierCurveTo(0.74, 0.04 - 0.22 * open, 1, -0.11, 1, 0.083);
    c.bezierCurveTo(0.977, 0.49, 0.556, 1, 0, 1);
    c.bezierCurveTo(-0.556, 1, -0.977, 0.49, -1, 0.083);
    c.closePath();
  }
  c.save();
  c.translate(0, 0.016 / h);
  outline();
  c.lineWidth = 0.087;
  c.strokeStyle = '#e7ff815c';
  c.stroke();
  c.restore();
  outline();
  c.lineWidth = 0.062;
  c.strokeStyle = '#3d200c94';
  c.stroke();
  c.fillStyle = rad(c, 0, -0.05, 0.18, 0, 0, 1.2, 0, '#160919', 0.67, '#37101f', 1, '#701d2b');
  c.fill();
  c.clip();
  const tongue = rad(
    c,
    -0.08,
    0.633,
    0.09,
    0,
    0.9,
    0.55,
    0,
    '#ff8aa0',
    0.23,
    '#ff6180',
    0.73,
    '#ee3f67',
    1,
    '#bd1947',
  );
  oval(c, 0, 1.152, 0.728, 0.619, tongue);
  oval(c, -0.21, 0.665, 0.135, 0.039, '#ffccca85', -0.18);
  if (round < 0.76 && h > 0.119) {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * 0.64, -0.047 - 0.091 * open);
      c.rotate(side * 0.09);
      c.scale(1, 0.3 / h);
      c.beginPath();
      c.moveTo(-0.136, -0.37);
      c.lineTo(0.136, -0.37);
      c.quadraticCurveTo(0.1, 0.39, 0, 0.37);
      c.quadraticCurveTo(-0.1, 0.39, -0.136, -0.37);
      const g = c.createLinearGradient(0, 0, 0, 0.39);
      g.addColorStop(0, '#dacdc2');
      g.addColorStop(0.46, '#fffefa');
      g.addColorStop(1, '#fff2d9');
      c.fillStyle = g;
      c.fill();
      c.restore();
    }
  }
  c.restore();
  c.restore();
  c.restore();
}
function size() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  D = min(devicePixelRatio || 1, 2);
  const a = $('#actor').getBoundingClientRect();
  CX = a.x;
  CY = a.y;
  R = parseFloat(getComputedStyle(model).width) / 2.8;
  face.canvas.width = face.canvas.height = Math.round(cap(R * 2.8 * max(D, 1.35), 490, 1240));
  fx.canvas.width = Math.round(W * D);
  fx.canvas.height = Math.round(H * D);
  renderFace();
}
