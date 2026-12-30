'use strict';
const bits = [],
  puffs = ['#ffeb50', '#ff5e87', '#fffaf2', '#88eeff', '#a58bff'];
const pick = (a) => a[Math.floor(random() * a.length)];
function spit(type, x, y, vx, vy, r, color, duration, gravity = 0) {
  if (quiet) return;
  if (bits.length > 172) bits.shift();
  bits.push({ type, x, y, vx, vy, r, color, duration, gravity, life: 0, a: random() * TAU });
}
function burst(x, y, amount, shape = 'star', fill = null, speed = 1) {
  for (let i = 0; i < amount; i++) {
    const angle = (TAU * (i + random())) / amount,
      f = speed * (1.25 + random() * 1.79);
    spit(
      shape,
      x,
      y,
      cos(angle) * f,
      sin(angle) * f - 1.47,
      0.026 + random() * 0.064,
      fill || pick(puffs),
      0.46 + random() * 0.56,
      4.2,
    );
  }
}
function floatHearts(n) {
  for (let i = 0; i < n; i++) {
    const x = (random() - 0.5) * 1.86;
    spit(
      'love',
      x,
      -0.28,
      x * 0.65,
      -random() * 1.9 - 0.8,
      0.04 + random() * 0.11,
      pick([cream, '#ff2970', '#fa456b']),
      0.68 + random() * 0.75,
      0.38,
    );
  }
}
function drawBits(c, dt) {
  for (let i = bits.length - 1; i >= 0; i--) {
    const p = bits[i];
    p.life += dt;
    if (p.life > p.duration) {
      bits.splice(i, 1);
      continue;
    }
    const u = p.life / p.duration,
      r = p.r * (1 - u ** 2);
    p.vy += dt * p.gravity;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    c.save();
    c.translate(p.x, p.y);
    c.fillStyle = p.color;
    c.strokeStyle = ink;
    c.lineWidth = 0.009;
    c.lineJoin = 'round';
    switch (p.type) {
      case 'love':
        c.rotate(0.3 * cos(u * 7 + p.a));
        heart(c, 0, 0, r, p.color);
        c.stroke();
        break;
      case 'crumb':
        c.rotate(u * 5 + p.a);
        c.fillRect(-r / 2, -r / 2, r, r * 0.74);
        break;
      case 'smoke':
        c.globalAlpha = 0.82 * (1 - u);
        oval(c, 0, 0, p.r * (u + 0.35), p.r * (u + 0.35), p.color);
        break;
      case 'pop':
        c.lineWidth = 0.022;
        c.strokeStyle = cream;
        c.globalAlpha = 1 - u;
        c.beginPath();
        c.arc(0, 0, p.r * u, 0, TAU);
        c.stroke();
        break;
      case 'bubble':
        c.globalAlpha = cap(2 - 2 * u);
        oval(c, 0, 0, r, r, '#fff9f438');
        c.lineWidth = 0.009;
        c.strokeStyle = cream;
        c.stroke();
        oval(c, -r * 0.34, -r * 0.43, r * 0.24, r * 0.136, '#fff', -0.59);
        break;
      case 'drop':
        oval(c, 0, 0, r * 0.78, r * 1.25, p.color, p.vx * 0.22);
        break;
      case 'snow':
        c.rotate(u * 2 + p.a);
        for (let j = 0; j < 3; j++) {
          c.rotate(PI / 3);
          line(c, cream, r * 0.23, -r, 0, r, 0);
        }
        break;
      default:
        star(c, 0, 0, 4, r, 0.36, p.color, u * 3 + p.a);
        c.stroke();
    }
    c.restore();
  }
}
function lasers(c, v, tm) {
  c.save();
  c.globalAlpha = v * 0.51;
  for (let i = 0; i < 6; i++) {
    const a = cos(i * 2 + t * 3) * 1.23;
    c.save();
    c.translate(i % 2 ? W / (2 * R) : -W / (2 * R), -CY / R);
    c.rotate((i % 2 ? 0.75 : -0.75) + a);
    const g = c.createLinearGradient(0, 0, 0, H / R);
    g.addColorStop(0, cream);
    g.addColorStop(0.43, puffs[i % 5]);
    g.addColorStop(1, '#fefaff00');
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-0.44, H / R);
    c.lineTo(0.44, H / R);
    c.fillStyle = g;
    c.fill();
    c.restore();
  }
  c.restore();
}
function flame(c, x, y, amt) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.36 + 0.14 * cos(t * 9));
  c.scale(amt, amt);
  for (let i = 0; i < 3; i++) {
    c.save();
    const h = 1 - i * 0.269;
    c.scale(h, h);
    const col = ['#fb3308', '#ff8610', '#ffe951'][i];
    c.beginPath();
    c.moveTo(0, 0);
    for (let j = 1; j < 36; j++) {
      const p = j / 36,
        w = 0.36 * (0.1 + 0.9 * sin(p * 2.62)) * (0.84 + 0.17 * cos(t * 26 + j * 2.16));
      c.lineTo(1.52 * p, -w * (0.59 + p) - p * p * 0.46);
    }
    c.lineTo(1.82 + 0.17 * sin(t * 16), -0.93);
    for (let j = 35; j > 0; j--) {
      const p = j / 36,
        w = 0.28 * (0.14 + 0.86 * sin(p * 3.09)) * (0.84 + 0.17 * cos(t * 26 + j * 2.16));
      c.lineTo(1.56 * p, w * (0.59 + p) - p * p * 0.39);
    }
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.restore();
  }
  c.restore();
}
function ice(c, v) {
  c.save();
  c.globalAlpha = v;
  c.rotate(-0.05);
  const gloss = c.createLinearGradient(-1, -1, 1, 1);
  for (const [a, col] of [
    [0, '#53d6ffa0'],
    [0.16, '#ebffffac'],
    [0.24, '#7fe9ff53'],
    [0.59, '#d7f7ff36'],
    [0.7, '#48cdff60'],
    [1, '#0094e196'],
  ])
    gloss.addColorStop(a, col);
  c.beginPath();
  c.roundRect(-1.29, -1.112, 2.58, 2.19, 0.15);
  c.fillStyle = gloss;
  c.fill();
  c.strokeStyle = '#edffff';
  c.lineWidth = 0.034;
  c.stroke();
  c.clip();
  line(c, '#fff9', 0.061, -1.14, -0.68, -1.14, -0.902, -1.061, -0.97, -0.43, -0.97);
  line(c, '#efffff44', 0.215, -1.41, 0.67, 0.07, -1.15);
  line(c, '#efffff55', 0.05, -1.4, 0.96, 0.279, -1.14);
  line(c, '#fff9', 0.018, 0.81, 1.12, 0.68, 0.74, 0.84, 0.61, 0.71, 0.28, 1.18, 0.38, 1.34, 0.13);
  c.restore();
}
function drawTongue(c, x, y, xx, yy, strength) {
  const len = hypot(xx - x, yy - y);
  if (strength < 0.005 || len < 0.02) return;
  c.save();
  c.translate(x, y);
  c.rotate(atan2(yy - y, xx - x));
  c.lineCap = 'round';
  const reach = len * strength,
    bend = min(0.245, len * 0.14) * sin(strength * PI + 0.45);
  for (const [a, b, width, col] of [
    [0, 0.012, 0.131, '#af1946'],
    [0, 0, 0.112, '#ff5980'],
    [-0.032, -0.024, 0.022, '#ffb6ae'],
  ]) {
    c.beginPath();
    c.moveTo(0.01, a);
    c.quadraticCurveTo(reach * 0.46, bend + a, reach, b);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
  }
  oval(c, reach, 0, 0.092, 0.104, '#ff6e92');
  c.restore();
}
function mini(c, x, y, z, twist = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(twist);
  c.scale(z, z);
  c.drawImage(clay, -1.4, -1.4, 2.8, 2.8);
  c.drawImage(face.canvas, -1.4, -1.4, 2.8, 2.8);
  c.restore();
}
function banner(c, x, y, word, phase) {
  if (phase < 0 || phase > 1) return;
  c.save();
  c.translate(x, y - 0.6 * phase);
  const scale = min(1, phase * 9) * cap((1 - phase) * 4) * (1 + 0.14 * sin(phase * 10));
  c.scale(scale * 0.001, scale * 0.001);
  c.rotate(-0.179);
  c.font = '800 218px Manrope, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 46;
  c.strokeStyle = ink;
  c.lineJoin = 'round';
  c.strokeText(word, 0, 0);
  c.fillStyle = cream;
  c.fillText(word, 0, 0);
  c.restore();
}
