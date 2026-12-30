'use strict';
window.Puffer = (() => {
  const TAU = Math.PI * 2,
    { sin, cos, min, max, abs, PI } = Math;
  const ink = '#20142b';
  function oval(c, x, y, w, h, fill, tilt = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, tilt, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }
  function rad(c, x, y, r, a, b, d, ...stops) {
    const g = c.createRadialGradient(x, y, r, a, b, d);
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function line(c, col, weight, x, y, xx, yy, xxx, yyy) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(xx, yy);
    c.lineTo(xxx, yyy);
    c.lineWidth = weight;
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = col;
    c.stroke();
  }
  function face(c, pose = {}) {
    const {
      lx = 0,
      ly = 0.1,
      time = 0,
      blink = 0,
      power = 0,
      hit = 0,
      dizzy = 0,
      flight = 0,
      poke = 0,
    } = pose;
    c.save();
    c.translate(lx * 0.066, ly * 0.068 + 0.023 * hit);
    const size = 0.316 - power * 0.043 + poke * 0.016;
    for (const q of [-1, 1]) {
      const x = q * (0.351 + 0.045 * power),
        y = -0.196;
      c.save();
      c.translate(x, y);
      c.scale(size, size * 1.056);
      const close = Math.max(blink, hit * 0.92);
      c.globalAlpha = 1 - close * 0.84;
      oval(
        c,
        0,
        0.118,
        1.448,
        1.449,
        rad(
          c,
          0,
          0.069,
          0.523,
          0,
          0.123,
          1.454,
          0,
          '#1e064bd5',
          0.37,
          '#22064ab6',
          0.54,
          '#26043e59',
          0.82,
          '#2a055315',
          1,
          '#2a055300',
        ),
      );
      c.globalAlpha = 1;
      if (close > 0.81) {
        if (hit > 0.5) line(c, ink, 0.161, q * 0.57, -0.32, -q * 0.52, 0.05, q * 0.55, 0.43);
        else {
          c.strokeStyle = ink;
          c.lineWidth = 0.139;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-0.58, 0);
          c.quadraticCurveTo(0, 0.42, 0.58, 0);
          c.stroke();
        }
      } else {
        c.scale(1, 1 - close * 0.82);
        oval(
          c,
          0,
          0,
          1,
          1,
          rad(
            c,
            -0.29,
            -0.349,
            0.055,
            0,
            0,
            1.045,
            0,
            '#fff',
            0.49,
            '#fffefa',
            0.76,
            '#f9f2ed',
            0.91,
            '#e4d8dc',
            0.988,
            '#c5adc2',
            1,
            '#806782',
          ),
        );
        c.clip();
        const pupil = 0.621 - power * 0.23 + poke * 0.113 - flight * 0.055;
        c.translate(
          -q * (0.147 + 0.081 * power) + lx * 0.289 + q * power * 0.037 * sin(time * 41),
          0.071 + ly * 0.312 + power * 0.06 * cos(time * 42),
        );
        if (dizzy > 0.15) {
          c.rotate(q * time * 8);
          c.lineWidth = 0.092;
          c.strokeStyle = ink;
          c.lineCap = 'round';
          c.beginPath();
          for (let k = 0; k < 80; k++) {
            const a = k * 0.202,
              r = 0.019 + k * 0.0071;
            c.lineTo(cos(a) * r, sin(a) * r);
          }
          c.stroke();
        } else {
          c.scale(pupil, pupil * 1.024);
          oval(
            c,
            0,
            0,
            1,
            1,
            rad(
              c,
              -0.28,
              -0.5,
              0.05,
              0,
              0,
              1.04,
              0,
              '#392a3e',
              0.45,
              '#1a1123',
              0.75,
              '#110d18',
              0.958,
              '#1b1023',
              1,
              '#552c45',
            ),
          );
          oval(c, -0.322, -0.418, 0.218, 0.2, '#fff', -0.72);
          oval(c, 0.031, -0.612, 0.082, 0.074, '#ffffffda');
          oval(c, 0.396, 0.586, 0.171, 0.067, '#fff3ff26', -0.67);
        }
      }
      c.restore();
    }
    const gap = min(1, power * 0.97 + poke * 0.43 + flight * 0.73);
    c.save();
    c.translate(0.028 * lx, 0.159 + 0.016 * ly + gap * 0.024);
    c.rotate(lx * 0.067);
    c.scale(0.194 + 0.012 * power - 0.04 * flight + 0.026 * hit, 0.142 + gap * 0.049 - 0.027 * hit);
    oval(
      c,
      0.02,
      0.293,
      1.45,
      1.448,
      rad(c, 0, 0.22, 0.39, 0, 0.266, 1.4, 0, '#42134f8c', 0.53, '#3a075638', 1, '#3a075600'),
    );
    const w = 0.466 + 0.168 * gap,
      h = 0.245 + 0.31 * gap;
    // A soft ring around the opening with a shadow tucked beneath the upper lip.
    oval(
      c,
      0,
      0,
      1.03,
      1,
      rad(
        c,
        -0.26,
        -0.44,
        0.22,
        0,
        -0.054,
        1.118,
        0,
        '#ffb840',
        0.44,
        '#ff9828',
        0.7,
        '#f47213',
        0.92,
        '#c13e11',
        1,
        '#f78033',
      ),
    );
    oval(
      c,
      -0.075,
      -0.132,
      0.936,
      0.826,
      rad(
        c,
        -0.235,
        -0.85,
        0,
        -0.041,
        -0.175,
        1.04,
        0,
        '#fffab1',
        0.35,
        '#ffd363',
        0.58,
        '#ffad25',
        0.91,
        '#ff8421',
        1,
        '#f97617',
      ),
    );
    oval(
      c,
      -0.016,
      0.024,
      0.858,
      0.603,
      rad(c, 0, 0.206, 0.18, 0, 0, 0.858, 0, '#d33915', 0.46, '#e44a0e', 0.75, '#f9731399', 1, '#ff750600'),
    );
    oval(c, -0.015, 0.049, w + 0.062, h + 0.079, '#c64210');
    oval(
      c,
      -0.015,
      0.063,
      w,
      h,
      rad(c, 0, 0.018, 0, 0, 0.123, 0.61, 0, '#190b1b', 0.59, '#3d1023', 1, '#7b2822'),
    );
    c.clip();
    oval(c, 0.026, 0.118 + h * 1.1, w * 0.848, h * 0.58, '#ff6475');
    c.restore();
    c.save();
    c.translate(0.028 * lx, 0.159 + 0.016 * ly + gap * 0.024);
    oval(c, -0.065, -0.092 - 0.034 * gap, 0.052, 0.014, '#fff7cdaf', -0.304);
    oval(c, -0.008, -0.105 - 0.035 * gap, 0.009, 0.007, '#fff8c98a');
    c.restore();
    c.restore();
  }
  function draw(c, skin, fin, pose = {}) {
    const { time = 0, flight = 0, power = 0, flap = 0 } = pose;
    const wave = sin(time * 5.4 + flap);
    for (const q of [-1, 1]) {
      c.save();
      c.scale(q, 1);
      c.translate(0.82, 0.082);
      c.rotate(-0.028 + wave * 0.158 + flight * 0.34 + power * 0.105 * sin(26 * time) + q * 0.055);
      c.scale(1 - 0.08 * wave - power * 0.18, 1 + 0.17 * wave);
      c.drawImage(fin, -0.075, -0.232, 0.713, 0.489);
      c.restore();
    }
    c.drawImage(skin, -1.29, -1.29, 2.58, 2.58);
    face(c, pose);
  }
  return { face, draw };
})();
