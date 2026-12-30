'use strict';
const glyphs = [
  ['Н', 112, -3, 'M5 6h39v51h24V6h39v148H68V96H44v58H5Z'],
  ['Е', 96, -1, 'M5 6h86v34H44v22h41v33H44v24h48v35H5Z'],
  ['К', 113, -2, 'M5 6h40v57L68 6h40L78 76l31 78H65L45 94v60H5Z'],
  ['О', 120, 2, 'M60 4q55 0 55 76t-55 76T5 80 60 4ZM60 39q-14 0-14 41t14 41 14-41-14-41Z'],
  ['Р', 107, -3, 'M5 6h49Q103 6 103 56T54 107H45v47H5ZM45 39v36h5q13 0 13-18T50 39Z'],
  ['М', 144, 1.8, 'M5 6h45l22 61L94 6h45v148h-37V80l-19 53H61L42 80v74H5Z'],
  ['И', 113, -0.6, 'M6 6h36v73L73 6h35v148H71V84l-29 70H6Z'],
  ['!', 49, 5.8, 'M4 6h41l-4 95H9ZM25 114a21 21 0 1 1-.001 42A21 21 0 0 1 25 114Z'],
];
const keys = [];
for (const [char, width, tilt, path] of glyphs) {
  const btn = document.createElement('button');
  btn.className = 'glyph';
  btn.dataset.item = 'letter' + keys.length;
  btn.setAttribute('aria-label', 'Скормить ' + (char === '!' ? 'восклицательный знак' : 'букву ' + char));
  btn.style.cssText = '--w:' + width + ';--a:' + tilt + 'deg';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    width +
    ' 160" preserveAspectRatio="none"><path d="' +
    path +
    '" stroke-width="6.8" stroke-linejoin="round" stroke="' +
    ink +
    '" fill="' +
    ink +
    '" fill-rule="evenodd"/></svg>';
  btn.innerHTML = svg;
  title.appendChild(btn);
  keys.push(btn);
  lib[btn.dataset.item] = svg;
}
const icon = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);
for (const [name, svg] of Object.entries(lib)) {
  const img = new Image();
  img.src = icon(svg);
  pics[name] = img;
}
let menu = 0;
function serve() {
  tray.replaceChildren();
  menus[menu].forEach((id, i) => {
    const b = document.createElement('button');
    b.dataset.item = id;
    b.className = 'treat';
    b.setAttribute('aria-label', names[id]);
    b.setAttribute('aria-keyshortcuts', String(i + 1));
    b.append(pics[id].cloneNode());
    tray.append(b);
  });
}
serve();
size();
window.addEventListener('resize', size);

const pointer = { x: 0, y: 0, moved: -10 },
  seen = new Set(),
  flights = [];
const card = $('#message'),
  faceLabel = $('#say'),
  total = $('#total');
const rates = {
  burger: 2.24,
  donut: 2.3,
  chili: 2.45,
  ice: 2.53,
  bomb: 2.13,
  lemon: 1.97,
  disco: 4.1,
  mushroom: 3.27,
  soda: 2.42,
  star: 3.18,
  fly: 1.12,
  letter: 0.92,
  belch: 1,
  croak: 0.77,
  friend: 3.98,
};
const texts = {
  burger: 'я на массе',
  donut: 'люблю тебя\nкак пончик',
  chili: 'ПОЖАР!',
  ice: 'зубы свело',
  bomb: 'кто это\nприготовил?',
  lemon: 'а-а-а, кисло!',
  disco: 'ква-ква-клуб',
  mushroom: 'нас теперь трое',
  soda: 'ой. пардон',
  star: 'я звезда!',
  fly: 'комплимент\nот шефа',
  friend: 'этого я не ем!',
  croak: 'ква',
  belch: 'это был стул',
};
const tidbits = ['а буквы можно?', 'тут всё съедобно', 'попробуй муху', 'а ещё что есть?'];
let eaten = 0,
  alphabet = 0,
  hold = null,
  scene = '',
  started = -12,
  apex = 0,
  last = 0,
  blink = 2.7,
  said = 0,
  idle = 0;
let endAt = 0,
  kick = -10,
  waveBeat = 0,
  flyBack = 0,
  wobble = 0;
let rot = 0,
  lean = 0,
  mouth = { x: 0, y: 0.148 },
  ready = 0,
  chewAt = -9,
  hover = null,
  fxDrawn = false;
const pal = new Image();
pal.src = 'assets/zhmyak.webp';
function motion(el, frames, opts) {
  if (!quiet) return el.animate(frames, opts);
}
function say(text, seconds = 3.25) {
  faceLabel.textContent = text;
  said = t + seconds;
  faceLabel.style.fontSize = text.split('\n').some((line) => line.length > 14) ? '.86em' : '';
  motion(
    faceLabel,
    [
      { transform: 'scale(.6) rotate(-8deg)', opacity: 0.12 },
      { transform: 'scale(1.08) rotate(2deg)', opacity: 1, offset: 0.68 },
      { transform: 'scale(1)' },
    ],
    { duration: 299, easing: 'ease-out' },
  );
}
const ref = (el) => {
  const rect = el.getBoundingClientRect();
  return {
    x: (rect.left + rect.width * 0.5 - CX) / R,
    y: (rect.top + rect.height * 0.5 - CY) / R,
    w: rect.width / R,
    h: rect.height / R,
  };
};
const pt = (e) => ({ x: (e.clientX - CX) / R, y: (e.clientY - CY) / R });
function track(e) {
  if (hold && hold.id !== e.pointerId) return;
  const { x, y } = pt(e);
  Object.assign(pointer, { x, y, moved: t });
  if (hold) {
    const v = 0.001 * max(8, e.timeStamp - hold.lastMove);
    hold.vx = lerp(hold.vx, cap((x - hold.x) / v, -9, 9), 0.68);
    hold.vy = lerp(hold.vy, cap((y - hold.y) / v, -9, 9), 0.68);
    hold.lastMove = e.timeStamp;
    hold.x = x;
    hold.y = y;
    hold.moved ||= hypot(x - hold.startX, y - hold.startY) > 0.067;
  }
}
function pickUp(el, ev) {
  if (!el || guide.open || endAt || hold || el.disabled || el.classList.contains('gone')) return;
  if (eaten + flights.length >= feastLimit) return;
  const kind = el.dataset.item,
    letter = kind.startsWith('letter'),
    flying = kind === 'fly';
  const { x, y, w, h } = ref(el);
  const p = ev ? pt(ev) : { x, y };
  hold = {
    el,
    id: ev?.pointerId,
    kind,
    letter,
    flying,
    x,
    y,
    startX: p.x,
    startY: p.y,
    vx: 0,
    vy: 0,
    lastMove: ev?.timeStamp || 0,
    moved: false,
    w: flying ? 0.28 : letter ? min(0.79, w) : h * 0.79,
    h: flying ? 0.28 : letter ? min(1, h) : h * 0.79,
    start: t,
    img: pics[kind],
  };
  if (letter || flying) {
    el.style.visibility = 'hidden';
    el.disabled = true;
  } else el.classList.add('held');
  if (ev) {
    stage.setPointerCapture(ev.pointerId);
    document.body.classList.add('carry');
    hit('grab', 0.44);
  }
  idle = 0;
}
function putDown(cancel = false) {
  if (!hold) return;
  const a = hold;
  hold = null;
  if (a.id !== undefined && stage.hasPointerCapture(a.id)) stage.releasePointerCapture(a.id);
  document.body.classList.remove('carry');
  a.el.classList.remove('held');
  if (cancel) {
    a.el.style.visibility = '';
    a.el.disabled = false;
    return;
  }
  if (a.letter) {
    a.el.classList.add('gone');
    a.el.style.visibility = '';
  }
  if (a.flying) flyBack = t + 4.5;
  if (!a.moved) {
    a.vx = 0;
    a.vy = 0;
  } else if (performance.now() - a.lastMove > 130) {
    a.vx *= 0.14;
    a.vy *= 0.14;
  }
  const distance = hypot(a.x - mouth.x, a.y - mouth.y);
  a.duration = quiet ? 0.14 : distance < 0.66 ? 0.16 : a.moved ? 0.465 : 0.535;
  a.age = 0;
  a.up = quiet ? 0 : a.moved ? min(0.18, distance * 0.17) : min(0.42, distance * 0.24);
  a.twist = quiet ? 0 : (a.x > 0 ? -1 : 1) * (0.35 + random() * 0.59);
  a.chomp = distance <= 0.8 || quiet;
  hit(a.chomp ? 'slurp' : 'toss', 0.49);
  flights.push(a);
}
function eatFrom(el) {
  if (!hold) {
    pickUp(el);
    putDown();
  }
}
const flyIcon =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g fill="#fffdf4" stroke="#231018" stroke-width="3.5"><path d="M23 38Q-5 14 10 6 23-1 24 34 M24 34Q32-2 47 8 62 19 24 38"/></g><ellipse cx="24" cy="40" rx="18" ry="12" fill="#211223"/><circle cx="16" cy="38" r="4" fill="white"/></svg>';
pics.fly = new Image();
pics.fly.src = icon(flyIcon);
fly.dataset.item = 'fly';
function drawItem(c, a, x, y, scale, angle) {
  if (!a.img.complete || !a.img.naturalWidth) return;
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.shadowColor = '#3c1b3650';
  c.shadowBlur = 8;
  c.shadowOffsetY = 5;
  c.drawImage(a.img, -a.w / 2, -a.h / 2, a.w, a.h);
  c.restore();
}
function digest(a) {
  eaten++;
  total.textContent = eaten;
  idle = 0;
  motion(total, [{ transform: 'scale(1.56) rotate(-8deg)' }, { transform: 'none' }], {
    duration: 280,
    easing: 'ease-out',
  });
  const name = a.kind;
  chewAt = t;
  waveBeat = t;
  kick = t;
  wobble = 0.176;
  burst(mouth.x, mouth.y, 11, 'crumb', a.letter ? ink : pick([gold, '#ffbc66', cream]), 0.8);
  hit(a.letter || name === 'burger' ? 'crunch' : 'gulp');
  if (eaten === feastLimit) {
    bigBite();
    return;
  }
  if (a.letter) {
    alphabet++;
    const ch = glyphs[+name.slice(6)][0];
    const script = [
      'вкусный шрифт',
      'а теперь слог',
      'я почти грамотный',
      'пол-алфавита!',
      'буква со вкусом\nбуквы',
      'ещё две!',
      'осталась одна',
      'упс…',
    ];
    say(script[alphabet - 1], 3.15);
    react('letter', false);
    if (alphabet === 8) {
      endAt = t;
      hit('last');
      return;
    }
    if (ch === '!' && alphabet < 6) say('зачем орать?');
    if (keys[0].disabled && keys[1].disabled && alphabet === 2) say('теперь можно!');
  } else {
    if (!a.flying) seen.add(name);
    react(name);
    if (eaten === 48) say('всё, я сыт!');
    if (eaten === 49) say('ещё кусок —\nи я лопну!');
  }
}
function react(name, show = true) {
  scene = name;
  started = t;
  apex = 0;
  idle = 0;
  kick = t;
  if (show) say(texts[name] || 'хрум!');
  if (name === 'croak' || name === 'belch') {
    hit(name);
    wobble = 0.14;
    waveBeat = t;
    spit('pop', mouth.x, mouth.y, 0, 0, 0.96, cream, 0.5);
  }
  if (name === 'friend') {
    hit('friend');
    waveBeat = t;
    burst(0, -0.51, 24);
  }
}
function changeMenu() {
  if (hold || endAt) return;
  menu = 1 - menu;
  serve();
  hit('switch');
  idle = 0;
  [...tray.children].forEach((el, i) =>
    motion(
      el,
      [
        { transform: 'translateY(27%) scale(.27) rotate(-30deg)', opacity: 0 },
        { transform: 'translateY(-13%) scale(1.13) rotate(4deg)', opacity: 1, offset: 0.67 },
        { transform: 'none' },
      ],
      { duration: 356, delay: i * 38, fill: 'backwards', easing: 'ease-out' },
    ),
  );
  motion($('#more svg'), [{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 470, easing: 'ease-out' });
}
function resetLetters() {
  for (const el of keys) {
    el.disabled = false;
    el.classList.remove('gone');
    el.style.visibility = '';
  }
  alphabet = 0;
  endAt = 0;
  scene = '';
  started = -10;
  bits.length = 0;
  flights.length = 0;
  kick = t;
  vac.hidden = true;
  flyBack = 0;
  fly.style.visibility = '';
  fly.disabled = false;
  for (const el of [title, card, tray, $('header'), $('#eaten'), $('#more'), frog, fly]) el.inert = false;
  say('ещё по одной?');
  hit('belch');
  waveBeat = t;
  wobble = 0.23;
  burst(0, -0.57, 41);
}
function vanish() {
  vac.hidden = false;
  hit('pop');
  $('#again').focus({ preventScroll: true });
  motion(vac, [{ clipPath: 'circle(5% at 50% 53%)' }, { clipPath: 'circle(105% at 50% 53%)' }], {
    duration: 370,
    easing: 'ease-out',
  });
  for (const el of [title, card, tray, $('header'), $('#eaten'), $('#more'), frog, fly]) el.inert = true;
}
function clear() {
  putDown(true);
  hover = null;
  pointer.moved = -10;
  last = 0;
}
stage.addEventListener('pointermove', track);
stage.addEventListener('pointerdown', (ev) => {
  if (ev.button !== 0 || hold) return;
  const el = ev.target.closest('[data-item]');
  if (!el) return;
  ev.preventDefault();
  track(ev);
  pickUp(el, ev);
});
stage.addEventListener('pointerover', (ev) => {
  hover = ev.target.closest('.glyph');
});
stage.addEventListener('pointerout', () => {
  hover = null;
});
stage.addEventListener('pointerup', (ev) => {
  if (hold?.id === ev.pointerId) putDown();
});
for (const e of ['pointercancel', 'lostpointercapture'])
  stage.addEventListener(e, (ev) => {
    if (hold?.id === ev.pointerId) putDown(true);
  });
stage.addEventListener('click', (e) => {
  if (e.detail) return;
  const el = e.target.closest('[data-item]');
  if (el) eatFrom(el);
});
stage.addEventListener('contextmenu', (e) => {
  if (e.target.closest('[data-item]')) e.preventDefault();
});
window.addEventListener('blur', clear);
document.addEventListener('visibilitychange', clear);
$('#sound').onclick = (e) => {
  const el = e.currentTarget,
    enabled = chowSound.set(el.getAttribute('aria-pressed') !== 'true');
  el.setAttribute('aria-pressed', String(enabled));
  el.querySelector('span').textContent = enabled ? 'Звук вкл.' : 'Звук выкл.';
  if (enabled) hit('on');
};
$('#help').onclick = () => {
  if (!endAt) {
    clear();
    guide.showModal();
    hit('pop');
  }
};
$('#ok').onclick = $('#close').onclick = () => guide.close();
guide.onclick = (e) => {
  if (e.target === guide) guide.close();
};
guide.onclose = () => {
  idle = 0;
  last = 0;
};
$('#again').onclick = resetLetters;
$('#more').onclick = changeMenu;
$('#logo').onclick = () => {
  if (!endAt) react('friend');
};
frog.onclick = () => {
  if (!endAt && !hold) react(eaten && random() < 0.38 ? 'belch' : 'croak');
};
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || guide.open || endAt) return;
  if (e.code === 'Escape') {
    putDown(true);
    return;
  }
  if (e.code === 'Space') {
    e.preventDefault();
    frog.click();
    return;
  }
  if (e.code === 'KeyN') changeMenu();
  if (/^Digit[1-5]$/.test(e.code)) eatFrom(tray.children[+e.code.at(-1) - 1]);
});

function tick(now) {
  requestAnimationFrame(tick);
  if (document.hidden || guide.open || !vac.hidden) {
    last = 0;
    return;
  }
  const dt = last ? min(0.062, (now - last) / 1000) : 0.016;
  t += dt;
  last = now;
  idle += dt;
  if (feast) {
    feastFrame(dt);
    return;
  }
  const damp = (n) => 1 - exp(-dt * n),
    movement = quiet ? 0.12 : 1;
  if (endAt && t - endAt > 0.62) {
    vanish();
    return;
  }
  if (flyBack && t >= flyBack) {
    flyBack = 0;
    fly.style.visibility = '';
    fly.disabled = false;
    motion(fly, [{ scale: '.04' }, { scale: '1.31', offset: 0.66 }, { scale: '1' }], { duration: 390 });
  }
  if (!quiet && !flyBack && hold?.kind !== 'fly') {
    fly.style.transform =
      'translate(' +
      cos(2.2 * t) * R * 0.067 +
      'px,' +
      sin(3.9 * t) * R * 0.073 +
      'px) rotate(' +
      cos(3.9 * t) * 8 +
      'deg)';
  }
  const front = flights[0],
    want = hold || front;
  if (!hold && !front && idle > 7.8 && !endAt) {
    if (seen.size === 10 && !ready) {
      ready = 1;
      react('friend');
    } else {
      say(alphabet ? 'доешь буквы!' : pick(tidbits), 3);
      idle = 0;
      if (!alphabet && !quiet)
        motion(keys[5], [{ translate: '0 0' }, { translate: '0 -10%' }, { translate: '0 0' }], {
          duration: 380,
          iterations: 2,
        });
    }
  }
  if (said && t > said) {
    say(alphabet ? 'вкусный шрифт' : 'тащи еду сюда', 0);
    said = 0;
  }
  const age = t - started,
    duration = rates[scene] || 1,
    pass = age / duration;
  if (scene && age >= duration) {
    scene = '';
    if (seen.size === 10 && !ready && !want && !endAt) {
      ready = 1;
      react('friend');
    }
  }
  const v = scene ? smooth((age - 0.095) / 0.28) * smooth((duration - age) / 0.43) : 0;
  const mode = (id) => (scene === id ? v : 0);
  if (scene && age > 0.239 && !apex) {
    apex = 1;
    const noises = {
      burger: 'bounce',
      disco: 'disco',
      mushroom: 'split',
      bomb: 'boom',
      chili: 'fire',
      lemon: 'sour',
      ice: 'freeze',
      donut: 'donut',
      fly: 'fly',
      star: 'magic',
      soda: 'belch',
    };
    if (noises[scene]) hit(noises[scene], 0.78);
    if (scene === 'donut') floatHearts(13);
    if (scene === 'bomb') {
      burst(0, -0.27, 32, 'star', gold, 1.3);
      waveBeat = t;
      for (let i = 0; i < 26; i++) {
        const q = TAU * random();
        spit(
          'smoke',
          0,
          0.1,
          3.34 * cos(q),
          3.34 * sin(q) - 0.81,
          0.18 + random() * 0.33,
          pick(['#383043', '#211b2b', '#78707c']),
          0.42 + random() * 0.41,
        );
      }
    }
    if (scene === 'star' || scene === 'disco') burst(0, -0.6, 28);
    if (scene === 'ice') burst(0, -0.32, 27, 'snow');
    if (scene === 'soda') burst(0, 0.12, 21, 'bubble', cream, 0.91);
  }
  let aim = want || (t - pointer.moved < 4.5 ? pointer : null);
  if (!aim && t > 6.3 && !quiet) aim = sin(t * 1.3) > 0.37 ? ref(fly) : { x: 0, y: 0.13 };
  const aimLen = aim ? max(0.89, hypot(aim.x, aim.y + 0.45)) : 1;
  s.gazeX = lerp(s.gazeX, aim ? aim.x / aimLen : 0, damp(14));
  s.gazeY = lerp(s.gazeY, aim ? (aim.y + 0.44) / aimLen : 0, damp(14));
  const anticipation = hold ? cap(1.39 - hypot(hold.x, hold.y - 0.15) * 0.59, 0.27, 1) : 0;
  s.open = lerp(s.open, front ? 1 : anticipation, damp(front ? 23 : 13));
  if (t > blink + 0.23) blink = t + 2.32 + random() * 3.92;
  s.shut = max(
    quiet ? 0 : cap(1 - abs(t - blink - 0.083) * 12),
    mode('lemon'),
    mode('chili') * cap(1.7 - age),
    mode('ice') * 0.13,
  );
  const timeChew = t - chewAt;
  s.jaw = cap(1 - abs(timeChew - 0.061) * 6.7) + 0.71 * cap(1 - abs(timeChew - 0.31) * 7.15);
  s.swallow = cap(1 - abs(timeChew - 0.46) * 4.8);
  s.faceY = 0.047 * s.swallow - 0.022 * s.open;
  s.mood = scene;
  s.reaction = v;
  const impulse = t - kick;
  const squeeze = movement * (wobble * sin(impulse * 25) * exp(-5.66 * impulse) + 0.006 * sin(3 * t));
  const fat = mode('burger'),
    frozen = mode('ice'),
    groove = mode('disco'),
    miniature = mode('mushroom'),
    burn = mode('chili'),
    acid = mode('lemon'),
    expl = mode('bomb'),
    soda = mode('soda');
  const jitter =
    movement * (frozen * 0.017 * cos(66 * t) + acid * 0.026 * sin(48 * t) + burn * 0.012 * cos(45 * t));
  const hop =
    movement *
    max(
      mode('croak') * 0.33,
      mode('belch') * 0.182,
      expl * 0.25 * max(0, 1 - age),
      groove * 0.255 * abs(sin(age * 7.4)),
      mode('star') * 0.145 * (1 + cos(t * 4)),
    );
  const launch = quiet ? 1 : 1 - 0.39 * (1 - smooth(t / 0.34)) + 0.092 * sin(t * 17) * exp(-3.9 * t);
  const wide = 1 + squeeze + 0.166 * fat + 0.069 * s.swallow + 0.05 * acid;
  const high =
    1 -
    squeeze +
    (0.014 * sin(t * 2.65) + s.open * 0.029 + groove * 0.069 * cos(age * 14)) * movement +
    0.08 * fat +
    0.059 * s.swallow;
  const mul = (1 - miniature * 0.46) * launch;
  const dx = min(wide * mul, ((W / R) * 0.5 - 0.099) / 1.346),
    dy = high * mul;
  lean = lerp(lean, cap(s.gazeX, -1, 1) * (want ? 0.077 : 0.026), damp(8));
  rot =
    movement * (groove * 0.127 * sin(age * 7.4) + lean * 0.58 - 0.096 * burn + acid * 0.031 * sin(t * 45));
  const reach = max(0, (W / R) * 0.5 - dx * 1.34 - 0.044);
  const ox = cap(movement * (lean + groove * 0.225 * cos(age * 7.4) + jitter), -reach, reach);
  const oy = (1 - dy) * 0.92 - hop;
  const pose =
    'translate3d(' + R * ox + 'px,' + R * oy + 'px,0) rotate(' + rot + 'rad) scale(' + dx + ',' + dy + ')';
  model.style.transform = pose;
  frog.style.transform = pose;
  shadow.style.transform = 'translateX(' + ox * R + 'px) scale(' + dx * (1 - 0.68 * hop) + ')';
  shadow.style.opacity = 1 - 1.42 * hop;
  mouth.x = ox + s.gazeX * 0.035 - 0.14 * rot;
  mouth.y = oy + (0.136 + 0.157 * s.open + s.faceY) * dy;
  const shiftHue = burn * -92 + frozen * 114 + soda * -9 + mode('star') * -47 + groove * (age * 146);
  const filter = Math.abs(shiftHue) > 0.5 || expl > 0.01 || acid > 0.01;
  clay.style.filter = filter
    ? 'hue-rotate(' +
      shiftHue +
      'deg) saturate(' +
      (1 - expl * 0.92 + acid * 0.72) +
      ') brightness(' +
      (1 - 0.77 * expl + frozen * 0.22) +
      ')'
    : '';
  stage.style.backgroundColor =
    groove > 0.03 ? 'hsl(' + (318 + age * 83) + ' 88% ' + (85 - groove * 18) + '%)' : '';
  renderFace();
  for (let i = 0; i < keys.length; i++) {
    const el = keys[i];
    if (el.disabled) continue;
    const u = t - waveBeat - 0.041 * i;
    const kick = u < 0 ? 0 : exp(-5 * u) * sin(17.3 * u);
    el.lift = lerp(el.lift || 0, hover === el ? 1 : 0, damp(15));
    if (!quiet)
      el.style.transform =
        'translateY(' +
        -R * (0.127 * kick + 0.061 * el.lift + 0.052 * groove * sin(age * 12 + i)) +
        'px) rotate(' +
        (i % 2 ? 1 : -1) * (kick * 4 + el.lift * 2.35) +
        'deg) scaleY(' +
        (1 + kick * 0.079) +
        ')';
  }
  const painting = hold || flights.length || bits.length || scene || endAt;
  if (!painting && !fxDrawn) return;
  fxDrawn = !!painting;
  const c = fx;
  c.setTransform(D * R, 0, 0, D * R, D * CX, D * CY);
  c.clearRect(-CX / R, -CY / R, W / R, H / R);
  if (!painting) return;
  if (frozen > 0.02) {
    ice(c, frozen);
    if (random() < dt * 24)
      spit('snow', random() * 2.5 - 1.25, -1.19, 0.3 * random(), 1, 0.049 + random() * 0.039, cream, 1.96);
  }
  if (quiet === false && groove > 0.02) {
    lasers(c, groove, t);
    if (random() < dt * 16)
      spit('star', random() * 2 - 1, -0.49, random() - 0.5, -2, 0.1, pick(puffs), 0.64);
  }
  if (burn > 0.06) {
    flame(c, mouth.x + 0.022, mouth.y + 0.025, burn);
    if (random() < dt * 24) spit('crumb', 1.17, -0.17, 1.72 + random(), -2 * random(), 0.047, gold, 0.6);
  }
  if (acid > 0.014 && random() < dt * 46) {
    for (const q of [-1, 1])
      spit('drop', q * 0.56, -0.45, 2 * q, -1.1 + random(), 0.051, '#8becff', 0.54, 8.3);
  }
  if (soda > 0.01) {
    if (random() < dt * 52)
      spit(
        'bubble',
        mouth.x,
        0.134,
        (random() - 0.5) * 2,
        -1.1 - random() * 1.37,
        0.08 + random() * 0.18,
        cream,
        1.24,
      );
    banner(c, 0.82, -0.62, 'БУРП!', pass);
  }
  if (mode('croak') > 0.01) banner(c, 0.77, -0.74, 'КВА!', pass);
  if (mode('belch') > 0.01) banner(c, 0.94, -0.25, 'БУ-Э!', pass);
  if (mode('bomb') > 0.07) banner(c, 0.95, -0.34, 'БУМ!', pass * 2);
  if (mode('donut') > 0.01 && random() < dt * 6) floatHearts(1);
  if (miniature > 0.01) {
    for (const q of [-1, 1]) {
      const x = 0.958 * q * miniature;
      mini(
        c,
        x,
        0.95 - miniature * 0.39 - 0.19 * abs(sin(8 * age + q * 0.65)) * movement,
        0.383 * miniature,
        0.14 * cos(6 * age) * q,
      );
    }
  }
  if (mode('star') > 0.01) {
    c.save();
    c.translate(ox, oy);
    c.rotate(rot);
    const y = -0.83;
    const p = mode('star');
    c.translate(0, y);
    c.scale(p, p);
    c.beginPath();
    c.moveTo(-0.34, 0);
    c.lineTo(-0.48, -0.49);
    c.lineTo(-0.18, -0.28);
    c.lineTo(0, -0.61);
    c.lineTo(0.18, -0.28);
    c.lineTo(0.48, -0.49);
    c.lineTo(0.34, 0);
    c.closePath();
    c.fillStyle = gold;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.024;
    c.stroke();
    for (const q of [-1, 0, 1]) {
      oval(c, q * 0.48, q ? -0.49 : -0.61, 0.06, 0.06, cream);
      c.stroke();
    }
    star(c, 0, -0.208, 5, 0.101, 0.52, '#ee484e');
    c.restore();
    if (random() < dt * 23)
      spit('star', random() * 2.4 - 1.2, -1.34, random() - 0.5, 1.59, 0.093, gold, 1.6);
  }
  if (scene === 'friend' && pal.complete && pal.naturalWidth) {
    const q = smooth(age / 0.61),
      z = mode('friend') * 0.88;
    const x = min(0.99, W / (2 * R) - 0.56) * q,
      y = 0.41 - 0.95 * abs(sin(5.7 * age)) * exp(-0.87 * age) - 0.15 * (1 - q);
    c.save();
    c.translate(x, y);
    c.rotate(0.2 * sin(7 * age));
    c.drawImage(pal, -z * 0.5, -z * 0.5, z, z);
    c.restore();
  }
  drawBits(c, dt);
  for (let i = flights.length - 1; i >= 0; i--) {
    const a = flights[i];
    a.age += dt;
    const k = cap(a.age / a.duration);
    if (k >= 1) {
      flights.splice(i, 1);
      digest(a);
      if (feast) return;
      continue;
    }
    if (k > 0.22 && !a.chomp) {
      a.chomp = 1;
      hit('slurp', 0.38);
    }
    const u = smooth((k - 0.42) / 0.58),
      q = sin(k * PI);
    const x = lerp(a.x + cap(a.vx * 0.069, -0.63, 0.63) * q, mouth.x, u);
    const y = lerp(a.y + cap(a.vy * 0.061, -0.63, 0.63) * q - a.up * q, mouth.y, u);
    if (!quiet) drawTongue(c, mouth.x, mouth.y, x, y, smooth((k - 0.105) / 0.33));
    drawItem(c, a, x, y, (1 + 0.23 * q) * (1 - 0.87 * smooth((k - 0.68) / 0.31)), q * a.twist);
  }
  if (hold) drawItem(c, hold, hold.x, hold.y, 1.15 + sin(t * 8) * 0.05, cap(hold.vx * 0.04, -0.33, 0.33));
}
requestAnimationFrame(tick);
