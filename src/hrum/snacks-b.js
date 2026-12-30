'use strict';
// A second plate of pocket-sized absurdities. Standalone, resolution independent SVGs.
const treatsB = (() => {
  const { cos, sin, PI } = Math;
  const N = (n) => Math.round(n * 100) / 100;
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const paint = (c) => (c[0] === '@' ? 'url(#' + c.slice(1) + ')' : c);
  const path = (d, c, o = 1) => '<path fill="' + paint(c) + '" opacity="' + o + '" d="' + d + '"/>';
  const oval = (x, y, rx, ry, c, o = 1, a = 0) =>
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    rx +
    '" ry="' +
    ry +
    '" fill="' +
    paint(c) +
    '" opacity="' +
    o +
    '"' +
    (a ? ' transform="rotate(' + a + ' ' + x + ' ' + y + ')"' : '') +
    '/>';
  const group = (transform, body) => '<g transform="' + transform + '">' + body + '</g>';
  const clip = (id, body) => '<g clip-path="url(#' + id + ')">' + body + '</g>';
  const stops = (s) =>
    s
      .split(' ')
      .map((token, i, arr) => {
        const [c, pos, opacity] = token.split(':');
        return (
          '<stop offset="' +
          (pos ?? N(i / (arr.length - 1))) +
          '" stop-color="#' +
          c +
          '" stop-opacity="' +
          (opacity ?? 1) +
          '"/>'
        );
      })
      .join('');
  const radial = (id, x, y, r, s) =>
    '<radialGradient id="' +
    id +
    '" cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '">' +
    stops(s) +
    '</radialGradient>';
  const linear = (id, s, x = 1, y = 0) =>
    '<linearGradient id="' + id + '" x2="' + x + '" y2="' + y + '">' + stops(s) + '</linearGradient>';
  const white = radial('glow', 0.5, 0.5, 0.5, 'ffffff:0:1 ffffff:.5:.6 ffffff:1:0');
  const frame = (defs, body) =>
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs>' +
    white +
    defs +
    '</defs>' +
    body +
    '</svg>';
  const shine = (x, y, size, angle = 0) =>
    group(
      'translate(' + x + ' ' + y + ') scale(' + size + ') rotate(' + angle + ')',
      oval(0, 0, 1.7, 1.7, '@glow', 0.9) +
        path('M-1 0Q-.09-.08 0-1.23Q.09-.08 1 0Q.09.07 0 1.23Q-.09.08-1 0', '#fff'),
    );
  let seed = 245731;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lemon = frame(
    radial('peel', 0.21, 0.29, 0.87, 'fff494 ffe917 ffc900 f69402 dd6300') +
      radial('pith', 0.32, 0.16, 0.83, 'fffef4 fffdd4 fff7b5 ffdc4b') +
      radial('fruit', 0.34, 0.22, 0.86, 'fff074 ffdf10 ffb308 ff9500') +
      radial('juice', 0.43, 0.13, 0.9, 'fffdb3 ffe943 ffc400 ffae00') +
      radial('leaf', 0.2, 0.12, 0.94, 'c9f14a 82cc20 32a218 157333') +
      linear('leaf2', '157619 4ab51f a4df28', 1, 0.78) +
      '<clipPath id="zest"><path d="M-39 0Q-40 15-28 30Q-20 41 0 42L6 44Q10 44 12 41Q37 33 39 0Z"/></clipPath>',
    path('M52 30C53 14 67 1 87 7C85 24 72 39 52 30Z', '@leaf') +
      path('M52 30Q70 11 87 7Q82 34 52 30Z', '@leaf2') +
      path('M51 32Q64 16 81 11Q65 18 53 34Z', '#ddf691', 0.75) +
      path('M59 16Q70 5 83 8Q68 9 59 16', '#fff', 0.5) +
      group(
        'translate(46 47) rotate(-24)',
        path('M-39 0Q-40 15-28 30Q-20 41 0 42L6 44Q10 44 12 41Q37 33 39 0Z', '@peel') +
          clip(
            'zest',
            repeat(130, () =>
              oval(
                N(random() * 78 - 39),
                N(random() * 21 + 21),
                N(0.24 + random() * 0.47),
                0.42,
                random() > 0.44 ? '#fffbd4' : '#aa4300',
                0.25,
              ),
            ),
          ) +
          oval(0, 0, 39, 31.5, '#ffcb00') +
          oval(0, -0.8, 37.7, 30.5, '@pith') +
          group(
            'translate(0 -1) scale(1 .8)',
            oval(0, 0, 33.5, 33, '#fff8c0') +
              repeat(9, (i) =>
                group(
                  'rotate(' + (40 * i + 7) + ')',
                  path(
                    'M-1.45-4C-3-5-11-25-10-29Q-9-32 .6-32.3Q10-32.5 10-29C10-26 3-6 1.25-4Q0-2-1.45-4Z',
                    i % 2 ? '@fruit' : '@juice',
                  ) +
                    repeat(15, (j) => {
                      let y = N(8 + random() * 21),
                        x = N((random() - 0.5) * y * 0.5);
                      return oval(
                        x,
                        -y,
                        N(0.25 + random() * 0.59),
                        N(0.67 + random() * 2.4),
                        j % 4 ? '#fffed3' : '#ff9920',
                        j % 4 ? 0.42 : 0.32,
                        N(x * 2),
                      );
                    }) +
                    path('M-8-27Q-6-30 3-30Q-5-29-7-26Z', '#fff', 0.72),
                ),
              ) +
              oval(-5.4, 15, 1.8, 4.2, '#fffde2', 0.94, 13) +
              oval(12.5, -14, 1.7, 3.5, '#fffde5', 0.9, 45),
          ) +
          path('M-38 0Q-37-31-2-31Q-32-28-38 0', '#fff', 0.9) +
          oval(-30, 26, 7, 2, '@glow', 0.86, 42) +
          shine(-18, -20, 4, -8),
      ),
  );
  // The tessellation is projected from longitude/latitude bands. Two softboxes
  // and a few pin lights are reflected across individual pieces of mirror.
  const project = (a, b) => [N(49.6 + 39 * sin(a) * cos(b)), N(51 + 39 * sin(b))].join(' ');
  const tiles = repeat(14, (i) => {
    const n = Math.max(4, Math.round(14 * cos(((i - 6.5) * PI) / 14)));
    const delta = PI / 14;
    return repeat(n, (j) => {
      const a = ((j + 0.5) * PI) / n - PI * 0.5,
        b = (i - 6.5) * delta;
      const w = (PI / n) * 0.462,
        h = delta * 0.462;
      const x = sin(a) * cos(b),
        y = sin(b),
        z = cos(a) * cos(b);
      const key = Math.exp(-(((x + 0.4) ** 2 + (y + 0.42) ** 2) * 9));
      const bounce = Math.exp(-(((x - 0.73) ** 2 + (y - 0.23) ** 2) * 13));
      const l = Math.min(
        100,
        Math.round(66 + 29 * random() - 13 * z + 30 * key + 29 * bounce - 10 * y + 6 * sin(i * 2.55)),
      );
      const hue = [195, 212, 224, 242, 256, 267, 278, 293, 306][Math.floor(random() * 9)];
      const c = 'hsl(' + hue + ',' + Math.floor(55 + random() * 42) + '%,' + l + '%)';
      return path(
        'M' +
          project(a - w, b - h) +
          'L' +
          project(a + w, b - h) +
          ' ' +
          project(a + w, b + h) +
          ' ' +
          project(a - w, b + h) +
          'Z',
        c,
      );
    });
  });
  const disco = frame(
    radial('metal', 0.29, 0.22, 0.86, '99d9ff 837fc0 494178 211545') +
      radial(
        'light',
        0.35,
        0.24,
        0.79,
        'ffffff:0:.79 d7fdff:.33:.15 bc85ff:.61:.1 4f1baa:.86:.35 d6caff:1:.85',
      ) +
      linear('ring', '372096 dbf6ff 748ebb e1dbff 361866') +
      '<clipPath id="rim">' +
      oval(49.6, 51, 39, 39, '#fff') +
      '</clipPath>',
    group(
      'rotate(13 49.6 51)',
      '<circle cx="49.6" cy="10.4" r="5.3" fill="none" stroke="url(#ring)" stroke-width="3.4"/>' +
        oval(49.6, 51, 39.5, 39.5, '@metal') +
        clip('rim', tiles) +
        oval(49.6, 51, 39.2, 39.2, '@light') +
        oval(29, 31, 13, 14, '@glow', 0.84) +
        oval(78, 64, 14, 16, '@glow', 0.59) +
        path('M12 44Q16 19 46 12Q19 22 12 44', '#ecfbff', 0.95),
    ) +
      shine(28, 27, 12, 8) +
      shine(85, 32, 10.6, 12) +
      shine(16, 70, 8, -8) +
      shine(66, 61, 5.5, 12) +
      shine(71, 86, 6.8, 6),
  );
  const cap = 'M5 48C6 33 20 9 44 7C70 4 91 27 94 44C96 54 87 58 75 60C59 63 30 64 14 59Q4 56 5 48Z';
  const mushroom = frame(
    radial('stem', 0.37, 0.61, 0.68, 'fffef4:0 fff1c9:.46 e9b471:.67 a55325:.91 773118:1') +
      radial('underside', 0.5, 0.95, 0.71, 'fbde9e c45c35 9c301d 732522') +
      radial('cap', 0.31, 0.19, 0.86, 'ffaba0:0 ff4737:.24 f31323:.5 c40017:.81 940322:1') +
      radial('dot', 0.36, 0.14, 0.89, 'fffffe fffdf7 ffe3c3 eba48c') +
      '<clipPath id="dome">' +
      path(cap, '#fff') +
      '</clipPath>',
    group(
      'rotate(-8 50 50)',
      oval(50, 53, 43.2, 15, '@underside') +
        repeat(18, (i) =>
          path(
            'M49 50L' +
              N(50 + 42 * cos(i * 0.1848)) +
              ' ' +
              N(53 + 13.5 * sin(i * 0.1848)) +
              'L' +
              N(50 + 42 * cos(i * 0.1848 + 0.05)) +
              ' ' +
              N(53 + 13.5 * sin(i * 0.1848 + 0.05)) +
              'Z',
            '#ffce91',
            0.68,
          ),
        ) +
        path('M35 51Q36 60 29 72C22 86 34 94 50 94C68 94 76 84 70 72Q64 61 64 51Z', '@stem') +
        oval(33, 80, 2, 5, '@glow', 0.73, 12) +
        path(cap, '@cap') +
        clip(
          'dome',
          [
            [20, 29, 9.6, 6.1, -51],
            [47, 17, 10.1, 6.7, -5],
            [77, 28, 8.1, 6.5, 46],
            [38, 44, 11.2, 9.1, -12],
            [63.3, 40, 6, 5.7, 20],
            [85, 55, 7.6, 5.1, 12],
            [12.7, 55, 8, 5, -3],
            [63, 11, 3.4, 2.1, 20],
          ]
            .map(
              ([x, y, w, h, a]) =>
                oval(x + 0.1, y + 1, w, h, '#8b1221', 0.22, a) + oval(x, y, w, h, '@dot', 1, a),
            )
            .join(''),
        ) +
        oval(28, 20, 13, 4.2, '@glow', 0.81, -28) +
        path('M15 32Q23 14 42 12Q25 17 15 32', '#fff', 0.7) +
        path('M8 53C15 61 76 68 92 51Q81 65 36 62Q14 61 8 53', '#ff6e40', 0.52),
    ),
  );
  const can = 'M27 12Q27 18 21 23L21 80Q21 83 26 87L27 90Q49 99 73 90L74 87Q79 83 79 80V23Q73 18 73 12Z';
  const bolt = 'M53 31L32 58L46 58L40 78L68 46L55 46L63 31Z';
  const soda = frame(
    linear('tin', '687282:0 dde5ed:.065 f9fcff:.16 adb3bd:.35 e4ebf8:.57 818892:.8 353d44:.92 ccd5e4:1') +
      linear('lid', '798898 c4cedd eff6ff c4cedd 59616d', 0.2, 1) +
      linear('red', 'b50920:0 ed1224:.07 ff5242:.23 ff1a25:.42 f00816:.61 b4001b:.81 80001c:.94 b51732:1') +
      linear('yellow', 'fffaaa ffe21c ffa100', 0.15, 0.93) +
      radial(
        'drop',
        0.27,
        0.25,
        0.87,
        'ffffff:0:1 ffffff:.27:.35 960719:.53:.45 33011c:.74:.31 ffffff:1:.96',
      ) +
      '<clipPath id="label">' +
      path(can, '#fff') +
      '</clipPath>',
    group(
      'rotate(13 50 50)',
      path('M26 83V90Q26 96 50 96Q74 96 74 90V83Z', '@tin') +
        path(can, '@red') +
        clip(
          'label',
          path('M18 20Q49 31 82 20V30Q45 22 18 39Z', '#710012', 0.16) +
            path('M17 72Q38 67 82 30V44Q46 79 17 80Z', '#ff6a20', 0.61) +
            path('M18 54Q40 47 83 26Q53 48 18 60Z', '#fff9d7', 0.97) +
            path('M18 79Q52 67 82 38L81 44Q58 68 18 81Z', '#fff9d7', 0.97) +
            path('M22 82Q50 93 78 82L75 88Q50 97 25 88Z', '#7d001b', 0.43) +
            path('M28 21Q30 23 35 23L34 85L27 83Z', '#ffdbc6', 0.19) +
            group('translate(1.1 1.75)', path(bolt, '#8e0713', 0.59)) +
            '<path d="' +
            bolt +
            '" stroke="#fff9dd" stroke-width="2" stroke-linejoin="round" fill="url(#yellow)"/>' +
            path('M34 57L56 35L53 33Z', '#fff', 0.56) +
            [
              [39, 32, 1.7],
              [29, 42, 1.1],
              [38, 39, 0.7],
              [64, 67, 1.9],
              [69, 66, 0.7],
              [61, 74, 0.9],
              [30, 65, 1.6],
              [31, 69, 0.5],
              [69, 29, 1.1],
              [56, 76, 0.6],
              [26, 50, 0.55],
              [28, 34, 0.8],
              [44, 81, 1.1],
            ]
              .map(
                ([x, y, r]) =>
                  oval(x, y + 0.56, r, r * 1.2, '#660218', 0.34) + oval(x, y, r, r * 1.11, '@drop', 0.9),
              )
              .join('') +
            path('M30 16Q50 26 73 15L76 20Q47 30 25 21Z', '#ff9480', 0.32),
        ) +
        path('M25 11V14Q25 20 50 20Q75 20 75 14V11Z', '@tin') +
        oval(50, 11.5, 25, 6.5, '@tin') +
        oval(50, 11.6, 22.7, 5.3, '@lid') +
        oval(50, 11.4, 20.5, 4.4, '#6b737d') +
        oval(50, 11.9, 19.4, 4, '@lid') +
        oval(42, 11.4, 6.5, 2.35, '#23232c', 1, 3) +
        oval(55, 11.75, 8.2, 2.7, '#576171') +
        oval(55, 11.2, 8, 2.4, '#fbffff') +
        oval(57.7, 11.1, 3.4, 1.32, '#747884') +
        oval(50.1, 11, 1.6, 0.92, '#a0a5a7') +
        oval(32, 15, 8, 1.3, '@glow', 0.92, 11) +
        oval(28, 32, 2.5, 9, '@glow', 0.44),
    ),
  );
  const starShape =
    'M39 16C44 3 56 3 61 16L67 29L83 31C97 32 101 43 90 53L79 63L82 78C84 91 74 97 63 91L50 84L37 91C25 97 16 90 18 78L21 63L10 53C-1 43 3 32 17 31L33 29Z';
  const star = frame(
    radial('gold', 0.32, 0.24, 0.82, 'fff982:0 ffe33b:.28 ffb900:.59 f88700:.82 e95700:1') +
      radial('yellowGlow', 0.46, 0.45, 0.57, 'fffba7:0:1 fffc74:.54:.59 ffcb11:1:0') +
      linear('edge', 'ec8e00 ff9c04 fe6b01 d53700', 0.28, 0.93) +
      '<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.3"/></filter>' +
      '<clipPath id="outline">' +
      path(starShape, '#fff') +
      '</clipPath>',
    group(
      'rotate(7 50 50)',
      group('translate(.7 2.3)', path(starShape, '@edge')) +
        path(starShape, '@gold') +
        clip(
          'outline',
          '<g filter="url(#soft)">' +
            path('M6 40Q16 29 35 32Q48 8 51 9Q55 10 48 46L19 50Q6 49 6 40Z', '#ffffa8', 0.86) +
            path('M54 43Q81 28 91 37L72 54Z', '#ffed5a', 0.83) +
            path('M48 56Q36 83 22 84L28 57L49 50Z', '#fff260', 0.78) +
            path('M79 85Q76 94 62 87L48 73L20 90L46 66Z', '#e66d00', 0.84) +
            path('M38 29L50 53L24 62Q12 54 4 43Q32 58 38 29Z', '#ffa504', 0.61) +
            path('M93 40L74 61L81 86L56 51Q78 54 93 40Z', '#f37b00', 0.62) +
            path('M56 6L68 30L55 47Q65 19 56 6Z', '#f89100', 0.66) +
            '</g>' +
            oval(48, 47, 32, 31, '@yellowGlow', 0.94) +
            path('M10 43Q11 36 23 36L27 36Q19 38 15 42Q12 45 10 43Z', '#fffdea', 0.91) +
            path('M43 21Q45 11 52 12Q54 14 49 17L46 21Q43 23 43 21Z', '#fff', 0.87) +
            oval(41.8, 25.2, 1.1, 1.7, '#fff', 0.87, 22) +
            oval(24, 75, 1.4, 5.9, '#fff5ac', 0.83, 13) +
            oval(79, 35, 6.5, 1.6, '#fffece', 0.86, 9) +
            path('M57 82Q78 97 79 76Q79 96 57 82Z', '#ffe670', 0.75),
        ),
    ),
  );
  return { lemon, disco, mushroom, soda, star };
})();
