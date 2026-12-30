'use strict';
function ellipse(c, x, y, w, h, col, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(w, 0), Math.max(h, 0), angle, 0, TAU);
  c.fillStyle = col;
  c.fill();
}
function line(c, col, lw, ...points) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineJoin = c.lineCap = 'round';
  c.stroke();
}
function gradient(c, x, y, r, x2, y2, r2, ...stops) {
  const g = c.createRadialGradient(x, y, r, x2, y2, r2);
  for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
  return g;
}
function arcLine(c, x, y, w, h, weight, col) {
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x, y + h * 2, x + w, y);
  c.lineWidth = weight;
  c.lineCap = 'round';
  c.strokeStyle = col;
  c.stroke();
}
function heart(c, x, y, r, color) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.beginPath();
  c.moveTo(0, 0.89);
  c.bezierCurveTo(-2.13, -0.47, -0.51, -1.54, 0, -0.59);
  c.bezierCurveTo(0.51, -1.54, 2.13, -0.47, 0, 0.89);
  c.fillStyle = color;
  c.fill();
  c.restore();
}
function faceDraw(c, s, spec) {
  const k = c.canvas.width / 2.2;
  c.setTransform(k, 0, 0, k, k * 1.1, k * 1.1);
  c.clearRect(-1.1, -1.1, 2.2, 2.2);
  const { blink, sleep, zap, wind, comb, press, lookX, lookY, t, bounce, bite } = s;
  const shock = zap > 0.31;
  const shut =
    clamp(Math.max(blink, sleep, s.sneeze, comb * 0.92, wind * 0.83, s.squint), 0, 1) * (shock ? 0.04 : 1);
  const gazeX = lookX * 0.105 + s.mx * 0.08,
    gazeY = -lookY * 0.113 - s.my * 0.08;
  c.translate(gazeX, gazeY);
  const ink = '#281117';
  const eyes = spec.eyes;
  for (const [x, y, r] of eyes) {
    c.save();
    c.globalAlpha = 1 - 0.77 * shut;
    c.translate(x, y);
    c.scale(r, r * (1 - 0.59 * shut));
    const g = gradient(
      c,
      0,
      0.04,
      0.2,
      0,
      0.2,
      1.6,
      0,
      '#210909ed',
      0.47,
      '#250609a8',
      0.6,
      '#30100970',
      0.74,
      '#35040836',
      1,
      '#4f080000',
    );
    ellipse(c, 0, 0.2, 1.6, 1.6, g);
    c.restore();
  }
  for (let i = 0; i < eyes.length; i++) {
    const [x, y, r] = eyes[i];
    const jitter = shock ? 0.018 * Math.sin(t * 72 + 3 * i) : 0;
    const size = r * (1 + zap * 0.12 + Math.max(-0.11, bounce * 0.087) + 0.09 * bite);
    c.save();
    c.translate(x + jitter, y);
    c.rotate(x * 0.13 - wind * 0.15);
    c.scale(size, size);
    if (shut > 0.79) {
      const mood = sleep > 0.4 ? 1 : comb > 0.3 ? -1 : 0;
      if (!mood) {
        const q = x > 0 ? 1 : -1;
        line(c, ink, 0.19, 0.53 * q, -0.4, -0.48 * q, 0.06, 0.52 * q, 0.35);
      } else arcLine(c, 0, mood * 0.04, 0.66, mood * 0.29, 0.172, ink);
    } else {
      c.scale(1 - 0.1 * shut, 1 - 0.86 * shut);
      const g = gradient(
        c,
        -0.28,
        -0.38,
        0.07,
        0,
        0,
        1.03,
        0,
        '#fff',
        0.45,
        '#fffef8',
        0.7,
        '#faf4ed',
        0.86,
        '#e7d9d2',
        0.97,
        '#c6a99d',
        1,
        '#896459',
      );
      ellipse(c, 0, 0, 1, 1, g);
      const inward = eyes.length === 3 ? -x * 0.31 : x ? Math.sign(-x) * 0.116 : 0;
      const xx = inward + lookX * 0.372 + 0.048 * Math.sin(54 * t + i) * zap + wind * s.wx * 0.17;
      const yy =
        0.039 - lookY * 0.379 + 0.075 * s.press + zap * 0.082 * Math.cos(46 * t + i) + 0.026 * (i % 2);
      c.save();
      c.beginPath();
      c.arc(0, 0, 0.997, 0, TAU);
      c.clip();
      c.translate(xx, yy);
      const rad =
        (0.526 + press * 0.056 - 0.2 * wind - 0.165 * zap + 0.093 * bite) * (1 + 0.05 * Math.sin(i * 2));
      c.scale(rad, rad * 1.055);
      const pupil = gradient(
        c,
        -0.32,
        -0.52,
        0,
        0,
        0,
        1.04,
        0,
        '#313039',
        0.38,
        '#18151b',
        0.71,
        '#0d0a0e',
        0.96,
        '#171014',
        1,
        '#462c29',
      );
      ellipse(c, 0, 0, 1, 1, pupil);
      ellipse(c, -0.32, -0.42, 0.205, 0.186, 'rgba(255,255,255,.96)', -0.58);
      ellipse(c, 0.02, -0.6, 0.074, 0.067, 'rgba(255,255,255,.66)');
      c.restore();
    }
    c.restore();
  }
  c.save();
  c.translate(0.009 + lookX * 0.044, spec.mouth + 0.018 * press + 0.032 * wind + 0.042 * zap);
  c.rotate(lookX * 0.082 + wind * 0.25 * s.wx);
  let open = clamp(Math.max(wind * 0.82, press * 0.39, zap, bite, s.sneeze, s.yawn), 0, 1);
  if (open > 0.14) {
    const w = 0.086 + bite * 0.12 + zap * 0.023,
      h = 0.025 + open * 0.105 + bite * 0.015;
    c.scale(w, h);
    ellipse(c, 0, 0, 1.17, 1.15, '#40100d38');
    ellipse(
      c,
      0,
      0,
      1,
      1,
      gradient(c, 0, -0.5, 0.1, 0, 0, 1.2, 0, '#0e090e', 0.7, '#2e0f1c', 1, '#633023'),
    );
    c.beginPath();
    c.ellipse(0, 0, 1, 1, 0, 0, TAU);
    c.clip();
    ellipse(c, -0.04, 1.15, 0.77, 0.63, '#de465e');
    if (bite > 0.23 || s.index === 2) {
      for (const j of [-1, 1]) {
        c.beginPath();
        c.moveTo(0.32 * j, -1.3);
        c.lineTo(0.83 * j, -1);
        c.quadraticCurveTo(0.72 * j, 0.93, 0.32 * j, -1.3);
        c.fillStyle = '#fffdec';
        c.fill();
      }
    }
  } else {
    const smile = sleep * 0.025 + comb * 0.064 + (s.index === 1 ? 0.037 : s.index === 2 ? -0.014 : 0);
    const w = 0.087 + comb * 0.049 + sleep * 0.003;
    arcLine(c, 0, 0.008, w, smile, 0.069, '#441b1347');
    arcLine(c, 0, 0, w, smile, 0.052, ink);
    if (s.index === 2) {
      for (const j of [-1, 1]) {
        c.beginPath();
        c.moveTo(0.013 * j, 0);
        c.lineTo(0.098 * j, 0);
        c.quadraticCurveTo(0.073 * j, 0.145, 0.013 * j, 0);
        c.fillStyle = '#fff6dc';
        c.fill();
      }
    }
  }
  c.restore();
}
