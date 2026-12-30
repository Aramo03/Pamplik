'use strict';
// Sparse dynamic guard hairs for the lightweight renderer.
const tuftCache = [];
function guardHairs(c, s) {
  const k = c.canvas.width / 3.2,
    t = s.t;
  c.setTransform(k, 0, 0, -k, 1.6 * k, 1.6 * k);
  c.clearRect(-1.6, -1.6, 3.2, 3.2);
  if (!tuftCache[s.index]) {
    const a = grow(4800, s.index),
      rows = Array.from({ length: 16 }, () => []);
    for (let i = 0; i < a.length; i += 12) {
      const h = a.slice(i, i + 12);
      if (h[2] < 0 || (h[2] > 0.42 && i % 36 !== 0)) continue;
      const light = clamp(h[8] * 0.82 + 0.085, 0, 0.999);
      rows[Math.floor(light * 16)].push(h);
    }
    tuftCache[s.index] = rows.map((row, j) => {
      const d = (j / 16) * 2.65,
        v = Math.floor(d),
        f = d - v;
      const color = [0, 1, 2].map((n) =>
        Math.min(255, Math.round((s.colors[3 * v + n] * (1 - f) + s.colors[3 * v + 3 + n] * f) * 255)),
      );
      return { row, color: 'rgb(' + color.join(',') + ')' };
    });
  }
  c.lineWidth = 0.0035;
  c.globalAlpha = 0.56;
  for (const { row, color } of tuftCache[s.index]) {
    c.strokeStyle = color;
    c.beginPath();
    for (const a of row) {
      const x = a[0],
        y = a[1],
        z = a[2],
        l = a[3] * 1.2;
      const phase = 2.45 * t + x * 6 + y * 8,
        curl = Math.sin(phase);
      const brush = s.comb * Math.max(0, 1 - 1.85 * ((s.px - x) ** 2 + (s.py - y) ** 2));
      const sc = s.zap * (0.2 + 0.12 * a[10] + 0.04 * Math.sin(35 * t + a[11])) + 0.035 * s.bounce;
      let tx =
        x * (l + sc) +
        a[4] * (1 - brush) +
        0.016 * curl +
        s.mx * 0.7 +
        s.wind * (s.wx * 0.3 + curl * 0.06) +
        s.dx * brush * 0.35;
      let ty =
        y * (l + sc) +
        a[5] * (1 - brush) +
        0.016 * Math.cos(phase * 0.77) +
        s.my * 0.7 +
        s.wind * (s.wy * 0.3 + Math.cos(phase) * 0.06) +
        s.dy * brush * 0.35;
      c.moveTo(x, y);
      c.quadraticCurveTo(x + tx * 0.49 + a[6] * 1.5, y + ty * 0.49 + a[7] * 1.5, x + tx, y + ty);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}
const bits = [],
  ink = '#18131c',
  gold = '#ffdf42',
  cream = '#fffcf6';
function particle(kind, x, y, vx, vy, size, color, life, g = 0) {
  if (bits.length > 125) bits.shift();
  bits.push({ kind, x, y, vx, vy, size, color, life, g, age: 0, turn: Math.random() * TAU });
}
function explode(x, y, n, kind = 'spark') {
  if (quiet) return;
  for (let i = 0; i < n; i++) {
    const a = ((i + Math.random()) / n) * TAU,
      sp = 1 + Math.random() * 2.7;
    const vx = Math.cos(a),
      vy = Math.sin(a);
    particle(
      kind,
      x + vx * 0.49,
      y + vy * 0.49,
      vx * sp,
      vy * sp - 0.9,
      0.038 + Math.random() * 0.058,
      [cream, gold, ink, '#ff618e'][i % 4],
      0.48 + Math.random() * 0.46,
      2.6,
    );
  }
}
function swirl(x, y) {
  if (quiet) return;
  for (let i = 0; i < 4; i++)
    particle(
      'heart',
      x + (Math.random() - 0.5) * 0.48,
      y - 0.21,
      Math.random() - 0.4,
      -0.83 - Math.random(),
      0.068 + Math.random() * 0.049,
      ['#ff3361', '#ff7695', cream][i % 3],
      0.88 + Math.random() * 0.4,
      0.7,
    );
}
function drawBits(c, dt) {
  for (let i = bits.length - 1; i >= 0; i--) {
    const p = bits[i];
    p.age += dt;
    if (p.age >= p.life) {
      bits.splice(i, 1);
      continue;
    }
    const u = p.age / p.life;
    p.x += p.vx * dt;
    p.vy += p.g * dt;
    p.y += p.vy * dt;
    const r = p.size * (1 - u ** 3);
    c.save();
    c.translate(p.x, p.y);
    c.fillStyle = p.color;
    c.strokeStyle = ink;
    if (p.kind === 'heart') {
      c.rotate(0.25 * Math.sin(u * 7 + p.turn));
      heart(c, 0, 0, r, p.color);
      c.lineWidth = 0.011;
      c.stroke();
    } else if (p.kind === 'sleep') {
      c.rotate(0.18 * Math.sin(u * 7));
      c.font = '700 ' + Math.round(r * 1000) + 'px Manrope';
      c.scale(0.001, 0.001);
      c.fillText('Z', 0, 0);
    } else if (p.kind === 'spark') {
      c.rotate(p.turn + u * 3.4);
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8,
          sz = k % 2 ? r * 0.315 : r;
        c.lineTo(Math.cos(a) * sz, Math.sin(a) * sz);
      }
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 0.01;
      c.fill();
      c.stroke();
    } else if (p.kind === 'ring') {
      c.globalAlpha = 1 - u;
      c.lineWidth = 0.035 * (1 - u);
      c.strokeStyle = p.color;
      c.beginPath();
      c.arc(0, 0, p.size * (0.5 + u), 0, TAU);
      c.stroke();
    } else if (p.kind === 'confetti') {
      c.rotate(p.turn + u * 6);
      c.fillRect(-r / 2, -r * 0.75, r * Math.cos(u * 7), r * 1.5);
    } else if (p.kind === 'puff') {
      ellipse(c, 0, 0, r, r, cream);
      c.strokeStyle = ink;
      c.lineWidth = 0.009;
      c.stroke();
    }
    c.restore();
  }
}
function electricity(c, x, y, z, t) {
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(x, y);
    const a = (i * TAU) / 6 + 0.1 * Math.sin(i * 3 + Math.floor(t * 16));
    c.rotate(a);
    const m = 1 + z * 0.25 + 0.08 * Math.sin(i * 5 + Math.floor(t * 17));
    c.beginPath();
    c.moveTo(1.01, -0.015);
    c.lineTo(m + 0.11, -0.11);
    c.lineTo(m + 0.06, 0.011);
    c.lineTo(m + 0.32, -0.026);
    c.lineTo(m - 0.046, 0.117);
    c.lineTo(m + 0.012, 0);
    c.closePath();
    c.fillStyle = i % 2 ? gold : cream;
    c.fill();
    c.lineJoin = 'round';
    c.lineWidth = 0.017;
    c.strokeStyle = ink;
    c.stroke();
    c.restore();
  }
}
function windLines(c, x, y, t) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.atan2(-s.wy, s.wx));
  c.lineWidth = 0.015;
  c.strokeStyle = cream;
  c.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const v = (t * 1.34 + i * 0.318) % 1,
      xx = -2.3 + 4.6 * v,
      yy = (i % 2 ? 1 : -1) * (0.35 + ((i * 0.713) % 1) * 0.83);
    if (Math.abs(xx) < 1.05 && Math.abs(yy) < 0.93) continue;
    const w = 0.19 + (i % 3) * 0.144;
    c.globalAlpha = 0.88 * Math.sin(v * Math.PI) * s.wind;
    c.beginPath();
    c.moveTo(xx, yy);
    c.quadraticCurveTo(xx + w / 2, yy + 0.12 * Math.sin(i + t * 3), xx + w, yy);
    c.stroke();
  }
  c.restore();
}
