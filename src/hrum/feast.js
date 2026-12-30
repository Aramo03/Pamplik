'use strict';
// The fiftieth bite takes over rendering until the player rebuilds Hrum.
// All timings are based on the game's clock so a hidden tab pauses the gag.
const feastLimit = 50;
const dinner = $('#after-dinner');
const dinnerTargets = [tray, title, fly, frog, $('#more'), $('#logo'), $('#help')];
let feast = null;
function bigBite() {
  putDown(true);
  flights.length = 0;
  bits.length = 0;
  endAt = t;
  scene = '';
  hover = null;
  s.open = s.shut = s.swallow = s.jaw = s.faceY = s.reaction = 0;
  s.gazeX = s.gazeY = 0;
  s.mood = '';
  stage.style.backgroundColor = '';
  clay.style.filter = '';
  model.style.visibility = '';
  for (const el of keys) el.style.transform = '';
  for (const el of dinnerTargets) el.inert = true;
  const snacks = Object.keys(names);
  feast = {
    start: t,
    popped: false,
    squeak: false,
    dust: [],
    food: Array.from({ length: 20 }, (_, i) => {
      const a = (TAU * (i + 0.26 * random())) / 20;
      const speed = 2.42 + 2.27 * random();
      return {
        img: pics[snacks[i % snacks.length]],
        vx: cos(a) * speed,
        vy: sin(a) * speed - 1.58,
        omega: (i % 2 ? 1 : -1) * (2.1 + random() * 7),
        r: 0.224 + 0.185 * random(),
      };
    }),
  };
  stage.dataset.feast = 'full';
  say('ещё один…', 1);
  hit('last', 0.83);
}
function popHrum() {
  feast.popped = true;
  stage.dataset.feast = 'boom';
  model.style.visibility = 'hidden';
  shadow.style.opacity = '0';
  hit('boom', 0.98);
  if (quiet) return;
  burst(0, 0, 51, 'star', null, 1.72);
  burst(0, 0, 52, 'crumb', null, 1.22);
  for (let i = 0; i < 13; i++) {
    const a = (TAU * i) / 13;
    feast.dust.push({ x: cos(a), y: sin(a), r: 0.24 + random() * 0.22 });
  }
  for (const el of keys) {
    if (el.disabled) continue;
    const r = ref(el),
      skew = cap(r.x, -1.75, 1.75);
    motion(
      el,
      [
        { transform: 'none' },
        { transform: 'translate(' + skew * 39 + '%,-37%) rotate(' + skew * 27 + 'deg)', offset: 0.19 },
        { transform: 'translateY(5%) rotate(' + -skew * 6 + 'deg)', offset: 0.65 },
        { transform: 'none' },
      ],
      { duration: 998, easing: 'ease-out' },
    );
  }
}
function comicBlast(c, u) {
  const punch = quiet ? 1 : cap(u * 8.2) * (1 + 0.19 * exp(-3 * u) * sin(18 * u));
  const fall = quiet ? 1 : 1 - smooth((u - 0.64) / 0.39);
  const fit = min(1, W / (3.91 * R));
  c.save();
  c.scale(fit * punch * fall, fit * punch * fall);
  c.rotate(-0.091);
  c.lineJoin = 'round';
  function jagged(x, y, col, thickness) {
    c.save();
    c.scale(x, y);
    c.beginPath();
    for (let i = 0; i < 40; i++) {
      const a = (TAU * i) / 40,
        r = i % 2 ? 0.63 + 0.053 * sin(i * 9) : 0.92 + 0.13 * cos(i * 2.5);
      c.lineTo(cos(a) * r, sin(a) * r);
    }
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = thickness;
    c.stroke();
    c.restore();
  }
  jagged(1.79, 1.33, '#ff5a2f', 0.023);
  jagged(1.53, 1.085, gold, 0.025);
  c.scale(0.001, 0.001);
  c.font = '800 454px Manrope, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 78;
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.strokeText('КВА-БУМ!', 15, 28);
  c.strokeText('КВА-БУМ!', 0, -6);
  c.fillStyle = cream;
  c.fillText('КВА-БУМ!', 0, -6);
  c.restore();
}
function feastFrame(dt) {
  const c = fx,
    age = t - feast.start,
    delay = quiet ? 0.29 : 0.78,
    u = age - delay;
  c.setTransform(D * R, 0, 0, D * R, D * CX, D * CY);
  c.clearRect(-CX / R, -CY / R, W / R, H / R);
  if (u < 0) {
    const swell = quiet ? 0 : smooth(age / delay);
    const twitch = 0.039 * swell * sin(age * 49);
    model.style.transform =
      'translateY(' +
      -R * 0.088 * swell +
      'px) scale(' +
      min(((W / R) * 0.5 - 0.038) / 1.35, 1 + 0.42 * swell + twitch) +
      ',' +
      (1 + 0.3 * swell - twitch) +
      ')';
    clay.style.filter = 'hue-rotate(' + -84 * swell + 'deg) saturate(' + (1 + 0.27 * swell) + ')';
    shadow.style.transform = 'scale(' + (1 + swell * 0.27) + ')';
    shadow.style.opacity = 1;
    s.open = 0.33 + 0.64 * swell;
    s.gazeY = -0.37 * swell;
    renderFace();
    return;
  }
  if (!feast.popped) popHrum();
  if (!quiet && u < 1.95) {
    const fade = 1 - smooth((u - 0.31) / 0.86);
    for (const p of feast.dust) {
      c.save();
      c.globalAlpha = fade;
      const k = 0.33 + 1.72 * (1 - exp(-u * 3.8));
      const x = p.x * k,
        y = p.y * k * 0.71 - u * 0.27,
        r = p.r * (0.96 + u * 0.83);
      oval(
        c,
        x,
        y,
        r,
        r,
        rad(c, x - 0.2 * r, y - 0.4 * r, 0.05 * r, x, y, r, 0, '#fffef9', 0.72, '#fff9eb', 1, '#ebc9cc'),
      );
      c.restore();
    }
    for (const f of feast.food) {
      const x = f.vx * u,
        y = f.vy * u + 3.5 * u * u;
      if (u < 1.27)
        drawItem(
          c,
          { w: f.r, h: f.r, img: f.img },
          x,
          y,
          (1 - smooth((u - 0.86) / 0.41)) * min(1, u * 11),
          f.omega * u,
        );
    }
    drawBits(c, dt);
  }
  if (u < (quiet ? 0.98 : 1.03)) comicBlast(c, u);
  if (u > 0.88 && !feast.squeak) {
    feast.squeak = true;
    hit('pop', 0.49);
  }
  if (u >= 0.98) {
    if (stage.dataset.feast !== 'tiny') {
      stage.dataset.feast = 'tiny';
      dinner.hidden = false;
      model.style.visibility = 'visible';
      clay.style.filter = 'saturate(.16) brightness(.39)';
      shadow.style.opacity = '.64';
      $('#rebuild').focus({ preventScroll: true });
      hit('croak', 0.47);
    }
    const life = u - 0.98,
      scale = quiet ? 0.435 : 0.435 * (1 - exp(-life * 7) * cos(17 * life));
    model.style.transform =
      'scale(' + scale + ') rotate(' + (quiet ? 0 : -0.072 + 0.031 * sin(3 * life)) + 'rad)';
    s.open = 0.29;
    s.gazeY = 0.51;
    s.gazeX = quiet ? 0 : sin(life * 3) * 0.64;
    s.shut = quiet ? 0 : cap((cos(life * 3.3) - 0.98) * 48);
    renderFace();
    shadow.style.transform = 'translateY(' + -0.54 * R + 'px) scale(.42)';
    if (!quiet) {
      for (let i = 0; i < 5; i++) {
        const p = (life * 0.59 + i * 0.2) % 1;
        c.save();
        c.globalAlpha = 0.47 * (1 - p);
        oval(
          c,
          0.13 + 0.085 * sin(p * 9 + life * 2),
          -0.388 - 0.49 * p,
          0.04 + 0.054 * p,
          0.046 + 0.064 * p,
          '#5a3a5e',
        );
        c.restore();
      }
    }
  }
}
function rebuild() {
  if (!feast || stage.dataset.feast !== 'tiny') return;
  feast = null;
  delete stage.dataset.feast;
  dinner.hidden = true;
  for (const el of dinnerTargets) el.inert = false;
  model.style.visibility = '';
  clay.style.filter = '';
  eaten = 0;
  total.textContent = '0';
  seen.clear();
  ready = 0;
  idle = 0;
  last = 0;
  fxDrawn = true;
  s.open = s.gazeY = s.gazeX = s.shut = 0;
  resetLetters();
  say('с меня хватит.\nнаверное.');
  motion(model, [{ scale: '.43' }, { scale: '1.086', offset: 0.72 }, { scale: '1' }], {
    duration: 448,
    easing: 'ease-out',
  });
  frog.focus({ preventScroll: true });
}
$('#rebuild').addEventListener('click', rebuild);
