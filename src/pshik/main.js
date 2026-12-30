'use strict';
(() => {
  const $ = (sel) => document.querySelector(sel);
  const { PI, abs, min, max, sin, cos, atan2, hypot, exp, random, floor } = Math;
  const TAU = 2 * PI,
    cap = (v, lo = 0, hi = 1) => min(hi, max(lo, v));
  const mix = (a, b, u) => a + (b - a) * u,
    smooth = (t) => cap(t) ** 2 * (3 - 2 * cap(t));
  const ink = '#1a1422',
    lemon = '#ffdf42',
    white = '#fffdf5',
    pink = '#ff729e',
    purple = '#8355f7';
  const palette = [white, lemon, pink, purple, '#57cfff'];
  const stage = $('#stage'),
    title = $('#title'),
    field = $('#action'),
    ctx = field.getContext('2d');
  const pump = $('#pump'),
    label = $('#call'),
    floorShadow = $('#floor'),
    message = $('#words'),
    gas = $('#gas'),
    meter = $('#score'),
    bar = $('.liquid');
  const guide = $('dialog'),
    actor = $('#actor'),
    orbit = $('#orbit');
  const skin = $('#skin'),
    fin = $('#fin'),
    guests = [$('#buddy1'), $('#buddy2')];
  const media = matchMedia('(prefers-reduced-motion:reduce)');
  const sound = window.puffSound;
  let reduced = media.matches;
  const glyphs = {
    Н: [112, 'M5 36h40v55h22V36h40v155H67v-59H45v59H5Z'],
    Е: [98, 'M5 36h88v35H45v23h42v35H45v26h49v36H5Z'],
    А: [117, 'M30 36h57l26 155H72l-3-26H47l-3 26H4ZM58 74l-8 58h16Z'],
    Д: [134, 'M19 36h99v120h11v53H95v-18H39v18H5v-53h7Q21 134 19 36ZM55 71q0 57-7 85h30V71Z'],
    У: [112, 'M4 36h43l14 60 10-60h37L79 151Q67 205 13 190l5-34q21 4 24-13Z'],
    В: [
      113,
      'M5 36h53q45 0 45 40 0 27-18 33 23 6 23 36 0 46-49 46H5ZM45 67v31h5q14 0 14-15.5T50 67ZM45 127v33h6q15 0 15-16.5T51 127Z',
    ],
    Й: [115, 'M5 36h37v78l30-78h38v155H72v-76l-30 76H5ZM21 4h26q1 9 10.5 9T68 4h26q-2 24-36.5 24T21 4Z'],
    '!': [54, 'M5 36h44l-5 101H10ZM27 149a22 22 0 1 1-.001 44 22 22 0 0 1 .001-44Z'],
  };
  const tiles = Array.from('НЕНАДУВАЙ!', (key, i) => {
    const [w, d] = glyphs[key],
      el = document.createElement('span');
    el.className = 'glyph';
    el.style.setProperty('--w', w);
    el.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 ' +
      w +
      ' 196" preserveAspectRatio="none"><path d="' +
      d +
      '"/></svg>';
    title.appendChild(el);
    return { el, svg: el.firstChild, key, path: new Path2D(d), w, i, broken: false, hover: 0, x: 0, y: 0 };
  });
  const gases = [
    { name: 'Воздух', message: 'я не шарик!', speed: 1, pitch: 1, gravity: 0.12, color: lemon },
    { name: 'Гелий', message: 'голос-то мой?', speed: 0.79, pitch: 1.31, gravity: -0.83, color: '#73d4ff' },
    { name: 'Турбо', message: 'тормозов нет!', speed: 1.37, pitch: 0.78, gravity: 0.02, color: '#ff80a0' },
  ];
  let W,
    H,
    U,
    X,
    Y,
    D,
    fit,
    gasIndex = 0,
    phase = 'idle',
    time = 0,
    last = 0,
    elapsed = 0,
    ready = false;
  let pointer = { x: 0, y: 0, at: -5 },
    hold = null,
    aim = -PI * 0.68,
    charge = 0,
    nextBlink = 2.61;
  let gazeX = 0,
    gazeY = 0,
    jump = 0,
    score = 0,
    shots = 0,
    rebounds = 0,
    split = false,
    boosts = 0,
    hits = 0,
    turns = 0;
  let fish = [],
    effects = [],
    shards = [],
    idleHint = 0,
    wordTimer = 0,
    wave = -3,
    hover = -1;
  let home = null,
    stars = [],
    flashing = 0,
    zoom = 0;
  const sounds = (name, strength = 0.6, tone = 1) =>
    sound.hit(name, strength, gases[gasIndex].pitch * tone);
  const pick = (a) => a[Math.floor(random() * a.length)];
  const animate = (el, frames, options) => !reduced && el.animate(frames, options);
  function say(text, life = 3.55) {
    message.textContent = text;
    wordTimer = time + life;
    message.style.fontSize = text.length > 16 ? '.85em' : '';
    animate(
      message,
      [
        { scale: '.7', rotate: '-4deg', opacity: 0 },
        { scale: '1.12', offset: 0.64, opacity: 1 },
        { scale: '1' },
      ],
      { duration: 293, easing: 'ease-out' },
    );
  }
  function setLabel(text) {
    if (label.textContent !== text) label.textContent = text;
  }
  function setPhase(name) {
    phase = name;
    stage.dataset.phase = name;
    elapsed = 0;
    orbit.hidden = name !== 'orbit';
    gas.disabled = name === 'charge' || name === 'flight' || name === 'return';
    gas.style.opacity = gas.disabled ? '.45' : '';
    actor.tabIndex = name === 'idle' ? 0 : -1;
    pump.setAttribute(
      'aria-label',
      {
        idle: 'Зажми и отпусти',
        flight: 'Ускорить',
        orbit: 'Вернуть на Землю',
        charge: 'Отпусти для запуска',
        return: 'Посадка',
      }[name],
    );
    setLabel(
      {
        idle: 'Зажми и отпусти',
        flight: 'Ещё пинок!',
        orbit: 'Вернуть на Землю',
        charge: 'Надуваюсь…',
        return: 'Приземляюсь!',
      }[name],
    );
    bar.style.transform = 'scaleX(0)';
  }
  function layout() {
    const rect = $('#anchor').getBoundingClientRect(),
      oldW = W,
      oldH = H;
    X = rect.left;
    Y = rect.top;
    U = $('#scale').getBoundingClientRect().width;
    W = stage.clientWidth;
    H = stage.clientHeight;
    fit = min(W, H);
    D = min(devicePixelRatio || 1, 2, 2200 / W);
    field.width = Math.round(W * D);
    field.height = Math.round(H * D);
    ctx.setTransform(D, 0, 0, D, 0, 0);
    for (const tile of tiles) {
      const b = tile.el.getBoundingClientRect();
      tile.x = b.left + b.width / 2;
      tile.y = b.top + b.height * 0.58;
      tile.rx = b.width * 0.441;
      tile.ry = b.height * 0.354;
      tile.scaleX = b.width / tile.w;
      tile.scaleY = b.height / 196;
    }
    if (oldW && oldH && (oldW !== W || oldH !== H)) {
      for (const f of fish) {
        f.x *= W / oldW;
        f.y *= H / oldH;
      }
      if (home) {
        home.x *= W / oldW;
        home.y *= H / oldH;
      }
      if (hold) cancel();
    }
    stars = Array.from({ length: 72 }, () => [
      random() * W,
      random() * H,
      0.65 + random() * 1.85,
      random() * TAU,
    ]);
  }
  function pulse(tile) {
    const a = tile?.i ?? 5;
    for (const b of tiles) {
      if (!b.broken)
        animate(
          b.svg,
          [
            { transform: 'none' },
            {
              transform: 'translateY(-6%) scaleY(1.064) rotate(' + (b.i % 2 ? 2 : -2) + 'deg)',
              offset: 0.35,
            },
            { transform: 'none' },
          ],
          { duration: 334, delay: abs(a - b.i) * 31, easing: 'ease-out' },
        );
    }
  }
  function changeGas() {
    if (phase !== 'idle' || guide.open) return;
    gasIndex = (gasIndex + 1) % gases.length;
    const mode = gases[gasIndex];
    $('#gasName').textContent = mode.name;
    gas.setAttribute('aria-label', 'Газ — ' + mode.name + '. Сменить газ');
    sounds('switch');
    jump = 0.52;
    say(mode.message);
    idleHint = time;
    animate($('#gas svg'), [{ rotate: '0deg' }, { rotate: '360deg' }], {
      duration: 400,
      easing: 'ease-out',
    });
    puff(X, Y, 0.62 * U, 9, 'bubble');
  }
  function particle(kind, x, y, dx, dy, r, col, life, g = 0) {
    if (reduced || effects.length > 145) return;
    effects.push({ kind, x, y, dx, dy, r, col, life, g, age: 0, angle: random() * TAU });
  }
  function puff(x, y, r, n, kind = 'star') {
    for (let i = 0; i < n; i++) {
      const a = (TAU * (i + random())) / n,
        spd = r * (1.3 + random() * 2.6);
      particle(
        kind,
        x + r * 0.25 * cos(a),
        y + r * 0.25 * sin(a),
        spd * cos(a),
        spd * sin(a) - r * 1.27,
        r * (0.042 + random() * 0.108),
        pick(palette),
        0.46 + random() * 0.49,
        kind === 'bubble' ? -1.5 * r : 5 * r,
      );
    }
  }
  function newAim() {
    const left = tiles.filter((a) => !a.broken);
    const target = left.find((b) => b.i === [3, 6, 1, 8, 4, 7, 2, 5, 0, 9][shots % 10]) || pick(left);
    return target ? atan2(target.y - Y, target.x - X) : -PI / 2;
  }
  function begin(x, y, id, source) {
    if (phase !== 'idle' || guide.open || !ready) return;
    hold = { x, y, id, source };
    aim = newAim();
    charge = 0;
    if (source === 'tile') aim = atan2(y - Y, x - X);
    setPhase('charge');
    sounds('inhale', 0.63);
    if (typeof id === 'number') stage.setPointerCapture(id);
  }
  function releasePointer() {
    const id = hold?.id;
    hold = null;
    if (typeof id === 'number' && stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    sound.loop(null);
  }
  function cancel() {
    if (!hold) return;
    releasePointer();
    charge = 0;
    setPhase('idle');
    idleHint = time;
  }
  function launch(overload = false) {
    if (phase !== 'charge' || !hold) return;
    releasePointer();
    const gasType = gases[gasIndex],
      p = max(0.16, charge);
    shots++;
    rebounds = hits = boosts = turns = 0;
    split = overload;
    zoom = 1 + charge * 0.35;
    const speed = fit * (0.91 + 1.22 * p) * gasType.speed * (reduced ? 0.69 : 1);
    const duration = (1.18 + 1.83 * p) * (gasIndex === 1 ? 1.21 : 1);
    fish = (overload ? [-0.84, 0, 0.84] : [0]).map((offset, i) => {
      const a = aim + offset;
      return {
        x: X,
        y: Y,
        dx: cos(a) * speed,
        dy: sin(a) * speed,
        a,
        r: U * 0.36,
        spin: 0,
        omega: (random() - 0.5) * 2,
        life: duration,
        left: duration,
        age: 0,
        hit: 0,
        seed: random() * TAU,
        trail: [],
        clock: 0,
        main: offset === 0,
      };
    });
    setPhase('flight');
    sounds(overload ? 'overload' : 'launch', 0.7);
    if (overload) {
      puff(X, Y, U, 36, 'confetti');
      pulse();
    } else puff(X, Y, U * 0.59, 11, 'bubble');
  }
  function redirect(x, y) {
    if (phase !== 'flight' || !fish.length || elapsed < 0.12) return;
    if (time - wave < 0.126) return;
    wave = time;
    turns++;
    if (boosts < 3) boosts++;
    fish.forEach((f, i) => {
      const a = atan2(y - f.y, x - f.x) + (f.main ? 0 : i === 0 ? -0.31 : 0.31);
      const speed = max(hypot(f.dx, f.dy), fit * 1.19 * gases[gasIndex].speed * (reduced ? 0.7 : 1));
      f.dx = cos(a) * speed;
      f.dy = sin(a) * speed;
      f.omega += sin(a) * 0.95;
      if (turns <= 3) {
        f.left += 0.35;
        f.life += 0.35;
      }
      f.hit = 0.72;
    });
    sounds('poke', 0.48);
    puff(x, y, U * 0.31, 7);
    particle('ring', x, y, 0, 0, U * 0.51, white, 0.35);
  }
  function redirectAuto() {
    const target = tiles.find((v) => !v.broken);
    if (target) redirect(target.x, target.y);
  }
  function smash(tile, f) {
    tile.broken = true;
    tile.el.classList.add('broken');
    tile.el.style.transform = '';
    tile.hover = 0;
    hits++;
    score++;
    meter.textContent = score;
    sounds('letter', 0.56, 0.88 + 0.028 * hits);
    animate(meter, [{ transform: 'scale(1.54) rotate(11deg)' }, { transform: 'none' }], {
      duration: 294,
      easing: 'ease-out',
    });
    if (!reduced)
      shards.push({
        ...tile,
        vx: f.dx * 0.19 + (random() - 0.5) * U * 2,
        vy: -U * (1.04 + random()),
        age: 0,
        omega: (random() > 0.5 ? 1 : -1) * (3 + random() * 3),
      });
    puff(tile.x, tile.y, U * 0.52, 11);
    particle('ring', tile.x, tile.y, 0, 0, U * 0.54, white, 0.29);
    f.hit = 0.73;
    if (score === 10) flashing = 0.41;
  }
  function step(f, h) {
    f.age += h;
    f.left -= h;
    f.hit *= exp(-h * 9);
    f.r = U * mix(0.178, split ? 0.312 : 0.386, cap(f.left / f.life) ** 0.61);
    const oldX = f.x,
      oldY = f.y;
    const drag = exp(-h * (gasIndex === 2 ? 0.228 : 0.292));
    f.dx *= drag;
    f.dy = f.dy * drag + h * fit * gases[gasIndex].gravity;
    if (f.age > 0.22) {
      const wobble = h * (sin(f.age * 9 + f.seed) * 0.87 + cos(f.age * 4.4) * 0.39) * (reduced ? 0.1 : 1);
      const vx = f.dx;
      f.dx -= f.dy * wobble;
      f.dy += vx * wobble;
    }
    f.x += f.dx * h;
    f.y += f.dy * h;
    const edge = f.r * 1.074,
      ex = W - edge,
      ey = H - edge;
    let bounced = false;
    if (f.x < edge || f.x > ex) {
      f.x = cap(f.x, edge, ex);
      f.dx = f.x === edge ? abs(f.dx) : -abs(f.dx);
      bounced = true;
    }
    if (f.y < edge || f.y > ey) {
      f.y = cap(f.y, edge, ey);
      f.dy = f.y === edge ? abs(f.dy) : -abs(f.dy);
      bounced = true;
    }
    if (bounced) {
      f.hit = 1;
      rebounds++;
      f.omega = (f.dx > 0 ? 1 : -1) * (2 + random() * 2.5);
      sounds('bounce', 0.36 + random() * 0.12, 0.92 + random() * 0.15);
      puff(f.x, f.y, f.r, 5, 'bubble');
    }
    f.spin += h * f.omega;
    f.omega *= exp(-h * 0.75);
    f.a = atan2(f.dy, f.dx);
    for (const l of tiles) {
      if (l.broken) continue;
      const dx = max(0, abs(l.x - f.x) - l.rx),
        dy = max(0, abs(l.y - f.y) - l.ry);
      if (dx * dx + dy * dy > (f.r * 0.99) ** 2) continue;
      smash(l, f);
    }
    f.clock += h;
    if (f.clock > 0.022) {
      f.clock -= 0.022;
      f.trail.push({ x: oldX, y: oldY });
      if (f.trail.length > 12) f.trail.shift();
      const k = TAU * random();
      particle(
        'bubble',
        f.x - cos(f.a) * f.r,
        f.y - sin(f.a) * f.r,
        -f.dx * 0.13 + f.r * cos(k),
        -f.dy * 0.12 + f.r * sin(k),
        f.r * (0.06 + random() * 0.18),
        white,
        0.24 + random() * 0.33,
        -U * 0.85,
      );
    }
  }
  function returnHome() {
    home = fish.find((f) => f.main) || fish[0];
    fish = [];
    setPhase('return');
    sound.loop(null);
    sounds('land', 0.52);
  }
  function land() {
    setPhase('idle');
    charge = 0;
    jump = 0.56;
    idleHint = time;
    nextBlink = time + 2.6;
    const quip =
      hits === 0
        ? 'я целился\nв стену'
        : split
          ? 'нас было трое!'
          : hits >= 4
            ? 'снесло полсайта'
            : rebounds > 6
              ? 'где тут тормоз?'
              : pick([
                  'это был план',
                  'пузырь с мотором',
                  'плавники целы',
                  'опять я крайний',
                  'кто выключил море?',
                ]);
    say(score === 9 ? 'ещё одна!' : quip, 3.24);
  }
  function win() {
    setPhase('orbit');
    sound.loop(null);
    sounds('win', 0.7);
    fish = [];
    charge = 0;
    $('#stats').textContent =
      shots === 1 ? 'С первого пшика!' : 'Запусков — ' + shots + '. И ни одной ракеты.';
    puff(X, Y, U, 55, 'confetti');
  }
  function restart() {
    for (const l of tiles) {
      l.broken = false;
      l.el.classList.remove('broken');
    }
    shots = score = 0;
    meter.textContent = 0;
    setPhase('idle');
    pulse();
    jump = 0.55;
    idleHint = time;
    say('я скучал по воде');
    sounds('land');
    effects = [];
    shards = [];
  }

  function ring(x, y, r, line, col) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.lineWidth = line;
    ctx.strokeStyle = col;
    ctx.stroke();
  }
  function particleStar(x, y, r, color) {
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4,
        d = k % 2 ? r * 0.36 : r;
      ctx.lineTo(x + cos(a) * d, y + sin(a) * d);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function paintLetters(dt) {
    const c = ctx;
    for (let i = shards.length - 1; i >= 0; i--) {
      const l = shards[i];
      l.age += dt;
      if (l.age > 1.31) {
        shards.splice(i, 1);
        continue;
      }
      l.x += dt * l.vx;
      l.vy += H * 2.16 * dt;
      l.y += dt * l.vy;
      c.save();
      c.globalAlpha = cap((1.07 - l.age) * 3);
      c.translate(l.x, l.y);
      c.rotate(l.age * l.omega);
      const k = 1 - 0.7 * smooth(l.age / 0.69);
      c.scale(l.scaleX * k, l.scaleY * k);
      c.translate(-l.w * 0.5, -113);
      c.fillStyle = ink;
      c.fill(l.path, 'evenodd');
      c.strokeStyle = white;
      c.lineWidth = 6;
      c.lineJoin = 'round';
      c.stroke(l.path);
      c.restore();
    }
  }
  function paintBits(dt) {
    const c = ctx;
    for (let i = effects.length - 1; i >= 0; i--) {
      const b = effects[i];
      b.age += dt;
      if (b.age >= b.life) {
        effects.splice(i, 1);
        continue;
      }
      b.x += b.dx * dt;
      b.y += b.dy * dt;
      b.dy += b.g * dt;
      const u = b.age / b.life,
        r = b.r * (1 - u * u);
      c.save();
      c.translate(b.x, b.y);
      if (b.kind === 'ring') {
        c.globalAlpha = 1 - u;
        ring(0, 0, u * b.r, U * 0.021, b.col);
      } else if (b.kind === 'bubble') {
        c.globalAlpha = 0.88 * (1 - u * u);
        ring(0, 0, r, max(1, r * 0.156), white);
        c.fillStyle = '#fff1';
        c.fill();
        c.beginPath();
        c.arc(-0.34 * r, -0.36 * r, 0.207 * r, 0, TAU);
        c.fillStyle = white;
        c.fill();
      } else if (b.kind === 'confetti') {
        c.rotate(u * 7 + b.angle);
        c.fillStyle = b.col;
        c.fillRect(-r / 2, -r, r * cos(b.angle + u * 5), r * 1.84);
      } else {
        c.rotate(b.angle + u * 3.5);
        particleStar(0, 0, r, b.col);
        c.lineWidth = max(0.4, r * 0.135);
        c.strokeStyle = ink;
        c.stroke();
      }
      c.restore();
    }
  }
  function drawFish(x, y, r, turn, sx, sy, pose) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(r * sx, r * sy);
    Puffer.draw(ctx, skin, fin, { time: reduced ? 0 : time, ...pose });
    ctx.restore();
  }
  function aimMarker() {
    const c = ctx;
    const targetX = cos(aim),
      targetY = sin(aim);
    const flightR = U * (0.178 + 0.208 * max(charge, 0.16));
    const maxStep = min(
      ((targetX < 0 ? X : W - X) - flightR) / max(abs(targetX), 0.0001),
      ((targetY < 0 ? Y : H - Y) - flightR) / max(abs(targetY), 0.0001),
    );
    const reach = min(2.15 * U, maxStep);
    c.save();
    c.translate(X, Y);
    c.rotate(aim);
    c.lineCap = 'round';
    const u = U * 0.074;
    for (
      let i = U * (0.93 + charge * 0.32) + (reduced ? 0 : (time * 128) % (2 * u));
      i < reach - u * 1.4;
      i += 2 * u
    ) {
      c.beginPath();
      c.arc(i, 0, u * 0.286, 0, TAU);
      c.fillStyle = white;
      c.lineWidth = max(1.5, U * 0.012);
      c.strokeStyle = ink;
      c.stroke();
      c.fill();
    }
    c.translate(reach, 0);
    c.beginPath();
    c.moveTo(u * 1.2, 0);
    c.lineTo(-u * 1.09, u * 1.18);
    c.lineTo(-u * 0.65, 0);
    c.lineTo(-u * 1.09, -u * 1.18);
    c.closePath();
    c.fillStyle = charge > 0.81 ? pink : lemon;
    c.fill();
    c.strokeStyle = ink;
    c.lineJoin = 'round';
    c.lineWidth = max(2, U * 0.017);
    c.stroke();
    c.restore();
  }
  function idleDraw(dt) {
    const charging = phase === 'charge';
    if (charging) {
      charge = cap(elapsed / 2.28);
      sound.loop('inflate', 0.5 + charge * 0.31, charge);
      const pct = Math.floor(charge * 100);
      setLabel((charge > 0.8 ? 'Ой-ой! ' : 'Отпусти! ') + pct + '%');
      bar.style.transform = 'scaleX(' + charge + ')';
      bar.style.backgroundColor = charge > 0.82 ? '#ff7594' : '#ffac46';
    }
    const a = charging ? cos(aim) : time - pointer.at < 3.6 ? pointer.x - X : 0;
    const b = charging ? sin(aim) : time - pointer.at < 3.6 ? pointer.y - Y : 0.052 * U;
    const dist = charging ? 1 : max(U, hypot(a, b));
    gazeX = mix(gazeX, a / dist, 1 - exp(-dt * 12));
    gazeY = mix(gazeY, b / dist, 1 - exp(-dt * 12));
    if (time > nextBlink + 0.28) nextBlink = time + 2.25 + random() * 3.4;
    const blink = charging || reduced ? 0 : cap(1 - abs(time - nextBlink - 0.078) * 12);
    const breath = reduced ? 0 : 0.012 * sin(time * 3.24);
    const bob = reduced ? 0 : U * 0.041 * sin(time * 2.54);
    const p = charging ? min(1, charge + 0.027 * sin(time * 26)) : 0;
    const factor = 1 + p * 0.37;
    const wide = min(factor, (W * 0.5 - U * 0.035) / (1.44 * U));
    const r = U;
    const jitter = reduced ? 0 : U * 0.025 * charge ** 3 * sin(time * 59);
    const tilt = reduced ? 0 : 0.051 * sin(time * 2.48) + 0.043 * gazeX + 0.036 * p * sin(time * 17);
    const lift = jump;
    jump *= exp(-dt * 9);
    const x = X + jitter,
      y = Y + bob - U * lift * 0.26;
    floorShadow.style.opacity = 0.84 + 0.15 * sin(time * 2.54);
    floorShadow.style.transform = 'scale(' + (1 + charge * 0.31 + breath * 3) + ')';
    const stretch = min(factor, 1.33);
    const pose = { lx: gazeX, ly: gazeY, blink, power: p, poke: lift };
    drawFish(x, y, r, tilt, wide - breath + lift * 0.08, stretch + breath - lift * 0.106, pose);
    if (charging) {
      aimMarker();
      if (charge >= 1) launch(true);
    }
    if (time > wordTimer && wordTimer) {
      message.textContent = score ? 'добей буквы!' : gases[gasIndex].message;
      message.style.fontSize = '';
      wordTimer = 0;
    }
    if (!charging && time - idleHint > 8.33) {
      idleHint = time;
      say(
        score
          ? 'целься в буквы'
          : pick(['только не гелий', 'куда полетим?', 'зажми меня', 'не держи долго']),
        3.27,
      );
      if (!reduced) jump = 0.31;
    }
  }
  function flyDraw(dt) {
    floorShadow.style.opacity = 0;
    const sub = Math.ceil(dt * 140) || 1;
    for (const f of fish) {
      if (score !== 10) for (let i = 0; i < sub; i++) step(f, dt / sub);
      else {
        f.x += f.dx * dt * 0.21;
        f.y += f.dy * dt * 0.21;
        f.age += dt;
      }
      if (!reduced) {
        for (let i = 0; i < f.trail.length; i++) {
          const p = f.trail[i],
            alpha = (i + 1) / f.trail.length;
          const color = gasIndex === 2 ? palette[(i + floor(time * 19)) % 5] : gases[gasIndex].color;
          ctx.globalAlpha = alpha * 0.39;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, f.r * 0.81 * alpha, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const q = smooth(f.age / (reduced ? 0.086 : 0.269));
      const r = mix(f.main ? U * zoom : U * 0.28, f.r, q);
      const turn = reduced ? 0 : f.spin + 0.147 * sin(f.age * 12 + f.seed);
      drawFish(f.x, f.y, r, turn, 1 + 0.17 * f.hit, 1 - 0.18 * f.hit, {
        lx: cos(f.a),
        ly: sin(f.a),
        flight: q,
        hit: f.hit,
        power: 1 - q,
        flap: f.seed,
      });
    }
    const f = fish[0];
    sound.loop('flight', 0.48 + 0.22 * cap(f.left / f.life), cap(f.left / f.life));
    if (score === 10) {
      flashing -= dt;
      if (flashing <= 0) win();
    } else if (f.left <= 0) returnHome();
    else setLabel(turns >= 3 ? 'Повернуть' : 'Ещё пинок!');
  }
  function settle() {
    const u = cap(elapsed / (reduced ? 0.14 : 0.68)),
      s = smooth(u);
    const q = 1 - (1 - s) ** 2;
    const lift = reduced ? 0 : sin(PI * u) * 0.52;
    drawFish(
      mix(home.x, X, q),
      mix(home.y, Y, q) - U * lift,
      U * (0.18 + 0.82 * q),
      home.spin * (1 - s),
      1 + 0.12 * lift,
      1 - 0.11 * lift,
      { dizzy: 1 - u, hit: 0.16 },
    );
    floorShadow.style.opacity = s;
    if (u === 1) land();
  }
  function space() {
    const c = ctx;
    const t = reduced ? 0.58 : elapsed;
    for (let i = 0; i < stars.length; i++) {
      const [x, y, r, a] = stars[i];
      c.globalAlpha = 0.71 + 0.24 * cos(t * 2.6 + a);
      particleStar(x, y, r * 1.72, white);
    }
    c.globalAlpha = 1;
    const r = min(0.71 * U, W * 0.154),
      px = X,
      py = H * 0.56;
    const dist = min(W * 0.352, U * 2.29);
    function buddy(i) {
      const a = t * 1.14 + i * PI,
        s = sin(a);
      const x = px + cos(a) * dist,
        y = py + s * r * 0.66 - cos(a) * dist * 0.17;
      const size = r * (1.07 + 0.24 * s);
      c.save();
      c.translate(x, y);
      c.rotate(0.21 * sin(t * 1.7 + i * 4));
      if (i === 0) {
        c.fillStyle = '#fb500b';
        c.beginPath();
        c.arc(0, 0, size * 0.34, 0, TAU);
        c.fill();
      }
      c.drawImage(guests[i], -size * 0.5, -size * 0.5, size, size);
      c.restore();
    }
    c.save();
    c.translate(px, py);
    c.rotate(-0.165);
    c.lineWidth = max(1.75, r * 0.021);
    c.strokeStyle = '#efe4ff72';
    c.setLineDash([8, 10]);
    c.beginPath();
    c.ellipse(0, 0, dist, r * 0.66, 0, 0, TAU);
    c.stroke();
    c.restore();
    const z = sin(t * 1.14) > 0 ? 1 : 0;
    buddy(z);
    c.save();
    c.translate(px, py);
    c.rotate(-0.089 * t);
    const g = c.createRadialGradient(0, 0, r * 0.73, 0, 0, r * 1.336);
    g.addColorStop(0, '#cceeff00');
    g.addColorStop(0.84, '#d6f8ff36');
    g.addColorStop(1, '#cce7ffcc');
    c.beginPath();
    c.arc(0, 0, r * 1.308, 0, TAU);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = '#faf9ffce';
    c.lineWidth = r * 0.029;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r * 1.195, 3.78, 4.19);
    c.strokeStyle = '#fffc';
    c.lineWidth = r * 0.068;
    c.stroke();
    c.restore();
    drawFish(px, py, r, 0.24 * sin(t * 1.7), 1, 1, {
      lx: cos(t * 1.14),
      ly: 0.29 * sin(t * 1.14),
      blink: cap((cos(t * 2.1) - 0.99) * 105),
    });
    buddy(1 - z);
  }
  function draw(now) {
    requestAnimationFrame(draw);
    if (document.hidden || guide.open || !ready) {
      last = 0;
      return;
    }
    const dt = last ? min(0.065, (now - last) * 0.001) : 0.016;
    last = now;
    time += dt;
    elapsed += dt;
    ctx.clearRect(0, 0, W, H);
    paintLetters(dt);
    if (phase === 'idle' || phase === 'charge') idleDraw(dt);
    else if (phase === 'flight') flyDraw(dt);
    else if (phase === 'return') settle();
    else space();
    paintBits(dt);
    for (const l of tiles) {
      const h = hover === l.i && phase === 'idle' && !l.broken ? 1 : 0;
      if (!reduced && (l.hover > 0.001 || h)) {
        l.hover = mix(l.hover, h, 1 - exp(-dt * 14));
        l.el.style.transform =
          'translateY(' + -l.hover * U * 0.048 + 'px) rotate(' + l.hover * (l.i % 2 ? 1.9 : -1.9) + 'deg)';
      }
    }
  }

  function move(e) {
    if (hold && hold.id !== e.pointerId) return;
    const x = e.clientX,
      y = e.clientY;
    pointer = { x, y, at: time };
    hover = tiles.findIndex((l) => abs(x - l.x) < l.rx * 1.12 && abs(y - l.y) < l.ry * 1.12);
    if (hold && hypot(x - hold.x, y - hold.y) > 8) {
      let dx = x - X,
        dy = y - Y;
      if (hold.source === 'pump' && dy > U * 0.86) {
        dx = (x - hold.x) * 1.82;
        dy = -U * 0.54;
      }
      if (hypot(dx, dy) > 8) aim = atan2(dy, dx);
    }
  }
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerleave', () => {
    hover = -1;
  });
  let pressedForReplay = false;
  stage.addEventListener('pointerdown', (e) => {
    pressedForReplay = phase === 'orbit' && !!e.target.closest('#pump');
    if (e.button !== 0 || hold || guide.open || e.target.closest('header,#gas')) return;
    if (phase === 'orbit') return;
    e.preventDefault();
    move(e);
    const onPump = e.target.closest('#pump');
    if (phase === 'flight') {
      if (onPump) redirectAuto();
      else redirect(e.clientX, e.clientY);
      return;
    }
    const near = phase === 'idle' && hypot(e.clientX - X, e.clientY - Y) < 1.5 * U;
    begin(e.clientX, e.clientY, e.pointerId, onPump ? 'pump' : near ? 'actor' : 'tile');
  });
  stage.addEventListener('pointerup', (e) => {
    if (hold && hold.id === e.pointerId) launch();
  });
  for (const ev of ['pointercancel', 'lostpointercapture']) {
    stage.addEventListener(ev, (e) => {
      if (hold && hold.id === e.pointerId) cancel();
    });
  }
  stage.addEventListener('contextmenu', (e) => {
    if (hold) e.preventDefault();
  });
  for (const el of [pump, actor])
    el.addEventListener('click', (e) => {
      if (phase === 'orbit' && el === pump) {
        if (!e.detail || pressedForReplay) restart();
        return;
      }
      if (e.detail !== 0 || hold) return;
      if (phase === 'flight') redirectAuto();
      else if (phase === 'idle') {
        begin(X, Y, 'click', 'actor');
        charge = 0.47;
        launch();
      }
    });
  $('#sound').onclick = (e) => {
    const btn = e.currentTarget,
      on = sound.set(btn.getAttribute('aria-pressed') !== 'true');
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('span').textContent = on ? 'Звук вкл.' : 'Звук выкл.';
    if (on) sounds('on');
  };
  $('#brand').onclick = () => {
    jump = 0.64;
    sounds('bubble');
    puff(X, Y, U, 24, 'bubble');
    if (phase === 'idle') say(pick(['пук? я сказал пшик', 'это не я!', 'рыба-дирижабль']));
  };
  gas.onclick = changeGas;
  $('#help').onclick = () => {
    cancel();
    sound.loop(null);
    guide.showModal();
    sounds('bubble', 0.42);
  };
  $('#ok').onclick = $('#close').onclick = () => guide.close();
  guide.addEventListener('click', (e) => {
    if (e.target === guide) guide.close();
  });
  guide.addEventListener('close', () => {
    idleHint = time;
    last = 0;
  });
  const arrows = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PI / 2, ArrowDown: PI / 2 };
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || guide.open) return;
    if (e.key === 'Escape') {
      cancel();
      return;
    }
    if (e.code === 'KeyG' && !e.repeat) changeGas();
    if (e.code === 'Space') {
      e.preventDefault();
      if (e.repeat) return;
      if (phase === 'orbit') restart();
      else if (phase === 'flight') redirectAuto();
      else if (phase === 'idle') begin(X, Y, 'key', 'key');
    }
    if (e.code in arrows && hold) {
      e.preventDefault();
      const value = arrows[e.code];
      aim = abs(value) === 1 ? aim + value * 0.102 : value;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && hold?.id === 'key') {
      e.preventDefault();
      launch();
    }
  });
  function pause() {
    cancel();
    sound.loop(null);
    last = 0;
    hover = -1;
  }
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', pause);
  window.addEventListener('resize', layout);
  media.addEventListener('change', (e) => {
    reduced = e.matches;
    effects = [];
    shards = [];
  });
  layout();
  setPhase('idle');
  Promise.all([skin, fin, ...guests].map((i) => i.decode())).then(() => {
    ready = true;
    layout();
    requestAnimationFrame(draw);
  });
})();
