'use strict';
const treatsA = (() => {
  function stops(spec) {
    const colors = spec.split(' ');
    return colors
      .map((item, i) => {
        const [color, at = (100 * i) / (colors.length - 1), alpha] = item.split(':');
        return (
          '<stop offset="' +
          at +
          '%" stop-color="#' +
          color +
          '"' +
          (alpha ? ' stop-opacity="' + alpha + '"' : '') +
          '/>'
        );
      })
      .join('');
  }
  function linear(id, spec, x = 0, y = 0, x2 = 0, y2 = 1) {
    return (
      '<linearGradient id="' +
      id +
      '" x1="' +
      x +
      '" y1="' +
      y +
      '" x2="' +
      x2 +
      '" y2="' +
      y2 +
      '">' +
      stops(spec) +
      '</linearGradient>'
    );
  }
  function radial(id, spec, x = 0.34, y = 0.24, r = 0.78) {
    return (
      '<radialGradient id="' +
      id +
      '" cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r +
      '">' +
      stops(spec) +
      '</radialGradient>'
    );
  }
  function art(prefix, defs, body) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>' +
      defs +
      '</defs>' +
      body +
      '</svg>'
    )
      .replace(/id="/g, 'id="' + prefix + '-')
      .replace(/url\(#/g, 'url(#' + prefix + '-');
  }
  function dots(n, x, y, w, h, palette, scale = 1) {
    let seed = 2510;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const f = (n) => n.toFixed(2);
    return Array.from(
      { length: n },
      (_, i) =>
        '<circle cx="' +
        f(x + rand() * w) +
        '" cy="' +
        f(y + rand() * h) +
        '" r="' +
        f((0.16 + rand() * 0.52) * scale) +
        '" fill="#' +
        palette[i % palette.length] +
        '" opacity="' +
        f(0.12 + rand() * 0.3) +
        '"/>',
    ).join('');
  }
  const dome =
    'M6.4 39.7C7.3 17.4 26.1 5.2 49.8 5.2S92.4 17.8 93.6 39.3Q94.3 44.5 88.6 46C70 51.5 31.9 51.6 11.6 46Q5.6 44.6 6.4 39.7Z';
  const steak =
    'M8.1 66Q5.8 62.3 12.2 60L88 60Q94.9 61.1 92 67Q96.4 70.9 92 74.1Q91.6 79.2 84.8 79.1Q79.1 82.4 75 81.3Q68 84.5 62 82.9C54 85 51.4 82.8 46.2 83.5Q39 84.6 33.7 82.7Q27.1 83.9 23.4 81.5Q16.7 81.3 14.5 79.2Q7.6 79.4 7.3 73.8Q4.2 70 8.1 66Z';
  const burger = art(
    'burger',
    radial('roll', 'fff0aa ffc04a:27 f68b1a:55 cc4305:82 98290b:95 c65c15', 0.34, 0.19, 0.84) +
      linear('bread', 'aa2708 c84a08:29 ffa92b:52 fa8c16:73 c75009:95 a33509') +
      linear('shine', 'fff3ba:0:.15 fff3ba:25:.55 fff3ba:50:0 7d0f01:100:.45', 0, 0, 1, 0) +
      linear('grill', '481215 77220d:32 ad4d19:54 732011:70 491117:94 701d0f') +
      linear('jack', 'e97103 ffb700:31 fffd55:55 ffc109:81 e07004') +
      linear('tomato', 'ad0d0b ff3710:38 ff6a28:52 ed170b:72 9e0d0f') +
      linear('leaf', '1a7c04 459703:34 9ddb00:57 d0ff32:70 5ab705:90 25800b') +
      linear('seed', 'fffabc fff7c4:40 ffc872') +
      `<clipPath id="d"><path d="${dome}"/></clipPath><clipPath id="s"><path d="${steak}"/></clipPath>`,
    `<path id="bottom" d="M9.2 71Q50 60 90.8 71C93.7 87 88 94.6 50 94.6S6.5 86.7 9.2 71Z" fill="url(#bread)"/>
    <path d="M9.2 71Q50 60 90.8 71C93.7 87 88 94.6 50 94.6S6.5 86.7 9.2 71Z" fill="url(#shine)"/>
    <path d="M11 75Q50 81 88 75Q90.1 82 73 84Q45 88 20 83Q10 82 11 75" fill="#9c2a0b" opacity=".65"/>
    <path d="${steak}" fill="url(#grill)"/>
    <g clip-path="url(#s)">${dots(160, 5, 66, 90, 18, ['ff9132', '530909', '331014', 'ffa94d'], 1.8)}</g>
    <path d="M9 66Q56 75 90 65L88 72Q82 75 78 74L68 80Q65 82 62 79L56 76Q32 76 27 74L21 78Q19 79 17 76Z" fill="#460a08" opacity=".66"/>
    <path d="M8 59L87 56Q98 61.5 95.3 66.2Q93.8 68.9 84.6 68.6Q79 68 74 73L68 78Q65 80.6 61.8 77.5L54.2 72.3Q49.4 70.5 31 70.7Q26.3 70.2 22.8 74.4Q19.2 77.7 16.6 74.5Q13.2 69.5 7.9 68.5Q-.2 66.1 8 59Z" fill="url(#jack)"/>
    <path d="M6.5 65Q16 63 19 71Q21 69 27 68.9M57.2 71.8Q65.6 76.6 68.3 74.4L73 71.4" stroke="#ffffa7" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".79"/>
    <path d="M10.5 51L89.4 48Q95.3 55 90.8 61.2Q88 66 60 66.9Q26.8 68 12 62.8Q5.7 59.9 10.5 51" fill="url(#tomato)"/>
    <path d="M13.8 59.9q5 1.8 10.6 2.5m3.8.5 2.5.3" fill="none" stroke="#ffc575" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M7 44Q12 40 50 39T93 44Q101 51 91 53Q87 59 80 56Q76 55 70 58.5Q65 62.4 58.8 59Q52 55 47 58.8Q39.6 63.8 32.8 58Q27 54 20.9 57.4Q13 60 10 54.4Q-2.4 53 7 44Z" fill="url(#leaf)"/>
    <path d="M8 47Q15 50 23 50Q15 51 12 54M34 51Q33 55 39 57Q36 53 40 52M45 52Q43 55 39 58Q48 56 50 52M62 51Q67 55 63 58Q70 55 70 51M80 50Q84 53 84 55L88 49" fill="#38960d" opacity=".72"/>
    <path d="M16 55q3 1 6-1t6-1m13 5q2.5 0 6-2.4m8-.5q3 0 5 2m6 .2q1-.2 3-1.9" stroke="#f0ff96" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <ellipse cx="50" cy="45.1" rx="41.8" ry="7.3" fill="#174007" opacity=".6"/>
    <path d="${dome}" fill="url(#roll)"/>
    <g clip-path="url(#d)">${dots(160, 6, 6, 87, 44, ['a33b01', 'ffeb8e', 'eb7506'])}</g>
    <path d="M12.6 29Q17 13 39.2 9.9Q20 16.5 12.6 29Z" fill="#fff7c4" opacity=".55"/>
    <path d="M8 41.5Q49 51.2 92 41Q87 49.2 48 49Q11 48 8 41.5Z" fill="#ffc24b" opacity=".45"/>
    ${[
      [21, 26, -40],
      [31, 19, 22],
      [40, 12, -14],
      [55, 14, 14],
      [66, 18, -37],
      [76, 25, 34],
      [44, 23, 48],
      [56, 26, -25],
      [30, 31, -15],
      [40, 36, 34],
      [66, 34, 21],
      [82, 35, -10],
      [15, 37, 18],
      [51, 39, -20],
    ]
      .map(
        ([x, y, a]) =>
          `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cy="1" rx="3.2" ry="1.4" fill="#9e3307" opacity=".44"/><ellipse rx="3" ry="1.35" fill="url(#seed)"/></g>`,
      )
      .join('')}`,
  );
  const glaze =
    'M5 43.7C5.5 21.3 22.8 6.7 50 6.7S95 22 95.2 43Q95.8 50 92 54Q90 56 89 60Q86 66 82 62Q77 58.5 74 65C71 73 68 78 62 74Q55 69 51 76C46 84 39.5 84.8 37 78Q35 74 31 75Q25 77 23 71Q21.4 62 17 64Q10 66.8 10 58Q10 54 7 51Q4 48 5 43.7Z M34.5 41.2C35 32.8 42 30 50.5 30S65.5 34.5 65.4 40.6C65.4 47.2 59 51 50 51C41 51 34 47.7 34.5 41.2Z';
  const donut = art(
    'donut',
    linear('roll', 'd14300 e2760b:40 ffc857:59 ffba40:77 e26203:90 a4370c') +
      radial('berry', 'ffdee9 ff9fc9:31 ff659f:58 f42c78:82 b50652', 0.37, 0.24, 0.76) +
      radial('inside', '940437 970334:28 c7084d:32 ee307c:41 ff84b9:54 ff80ae:64:0', 0.5, 0.475, 0.54) +
      linear('edge', 'ff599d:0:.3 ff65aa:65:.3 ffa3cd:88:.8 e72676:100:.8') +
      linear('hole', '8a2b11 c0480f:36 ffaf31:67 e97b12') +
      radial('pearl', 'ffffff fffef8:18 ffd884:77 f09a30') +
      `<clipPath id="f"><path d="${glaze}" clip-rule="evenodd"/></clipPath>`,
    `<g transform="rotate(-16 50 50)" fill-rule="evenodd">
    <path fill="url(#roll)" d="M3.6 49Q3 9 50 9Q96 9 96.4 49C97.1 80 74.9 93.5 50 93.5S2.5 78 3.6 49Z M36 49a14 10 0 1 0 28 0a14 10 0 1 0-28 0Z"/>
    <path fill="url(#hole)" d="M29 40a21 21 0 1 0 42 0a21 21 0 1 0-42 0Z M36 49a14 10 0 1 0 28 0a14 10 0 1 0-28 0Z"/>
    <path d="${glaze}" transform="translate(0 3)" fill="#a12422" opacity=".54"/>
    <path d="${glaze}" transform="translate(0 1.6)" fill="#a00745"/>
    <path d="${glaze}" fill="url(#berry)"/>
    <path d="${glaze}" fill="url(#inside)"/>
    <path d="${glaze}" stroke="url(#edge)" stroke-width="1.6" fill="none"/>
    <g clip-path="url(#f)">${dots(90, 5, 7, 90, 75, ['ffecf3', 'f94787'], 0.83)}</g>
    <path d="M11 40C13 24 30 11 48 12Q23 16 11 40M53 12Q69 12 76 22Q69 16 53 12" fill="#fff6fd" opacity=".65"/>
    <path d="M39 51Q50 59.5 62 51" stroke="#fff1fb" opacity=".66" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    ${[
      [20, 32, 30, 1],
      [28, 22, -32, 0],
      [41, 19, 43, 3],
      [53, 16, -20, 2],
      [63, 23, 30, 1],
      [76, 27, -43, 3],
      [83, 35, 25, 0],
      [16, 43, -28, 4],
      [26, 41, 63, 2],
      [22, 54, 27, 0],
      [34, 59, -48, 1],
      [46, 66, 12, 2],
      [57, 62, 65, 4],
      [69, 56, -28, 3],
      [82, 49, 52, 2],
      [73, 40, 79, 1],
      [66, 67, 35, 0],
      [43, 73, -28, 0],
      [29, 32, 45, 4],
    ]
      .map(
        ([x, y, a, c]) =>
          `<g transform="translate(${x} ${y}) rotate(${a})" stroke-linecap="round"><path d="M-2.55 1H2.9" stroke="#850a3c" opacity=".43" stroke-width="3.8"/><path d="M-2.7 0H2.7" stroke="#${['ffec21', '18e7f5', 'fffdfa', '6326de', 'fb3839'][c]}" stroke-width="3.35"/><path d="M-2.6 -.68H1.8" stroke="white" opacity=".55" stroke-width=".85"/></g>`,
      )
      .join('')}
    ${[
      [36, 24],
      [71, 20],
      [14, 51],
      [37, 66],
      [86, 43],
      [52, 59],
      [30, 51],
      [67, 33],
      [73, 61],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.55" fill="url(#pearl)"/>`)
      .join('')}</g>`,
  );
  const chili = art(
    'pepper',
    radial('skin', 'ffae63 ff4515:29 f71f08:52 db0011:72 9c0011:91 dd1310', 0.64, 0.2, 0.74) +
      linear('rim', 'ff843d:0:0 ff4214:52:.14 780018:92:.84 e7270c', 0.3, 0.2, 0.74, 0.84) +
      linear('leaf', 'c4fd31 8cd81d:24 429406:52 1c6502:76 338e08', 0.2, 0.25, 0.75, 0.8) +
      linear('shine', 'fff:0:.02 fff4c3:47:.9 ffc093:100:.2', 0, 1, 0.65, 0) +
      linear('cap', 'aeed16 64b303:28 318808:47 134804:100', 0.24, 0.1, 0.63, 0.77),
    `<path d="M5.4 87.2C22 80 38.6 66 41 39C43.3 15.3 66 12.5 80.4 27C97.1 44 81.6 68.3 61.7 80C46 89.3 22 94.4 6.6 91.7Q1 90.5 5.4 87.2Z" fill="url(#skin)"/>
    <path d="M5.4 87.2C22 80 38.6 66 41 39C43.3 15.3 66 12.5 80.4 27C97.1 44 81.6 68.3 61.7 80C46 89.3 22 94.4 6.6 91.7Q1 90.5 5.4 87.2Z" fill="url(#rim)"/>
    <path d="M9 89Q48 89 73 61Q56 87 9 89" fill="#ff5131" opacity=".55"/>
    <path d="M16 84C47 66 39 29 57 28Q65 28 59 34C45 48 45 71 16 84Z" fill="url(#shine)"/>
    <path d="M47 44Q50 32 56 31.4" fill="none" stroke="#fff8d8" stroke-width="2.7" stroke-linecap="round"/>
    <ellipse cx="45.1" cy="50" rx="1.5" ry="2.35" fill="#ffe9bc" transform="rotate(16,45.1,50)"/>
    <path d="M69 34Q84 39 71 58Q78 42 69 34" fill="#ff6d42"/>
    <path d="M80 39Q86 48 73 65Q89 51 84 40" fill="#ff5742" opacity=".69"/>
    <path d="M56 22C62 17 77 19 84 31Q88 37 84 47Q81 36 74 35Q66 35 65 25Q62 22 56 22" fill="#840b0d" opacity=".67"/>
    <path d="M71 25C75 14 79 7 91 4C97 2 99 10 94 12C86 14 81 18 79 30Z" fill="url(#leaf)"/>
    <path d="M75 19Q80 7 92 6.3" stroke="#dbff71" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M54 19.3C62 13.4 72 14.5 78 19.3C87 23.5 90 34 86 42Q81.1 32.3 75.3 31.8Q64.4 31.5 67.4 22.4Q62.3 18.6 54 19.3Z" fill="url(#cap)"/>
    <path d="M59 18Q68 15 75 21Q67 18 59 18M71 22Q69 28 75 29.1Q71.6 26 71 22M80 24Q86 28 86 36Q83 28 80 24" fill="#cefc42"/>`,
  );
  const cone = 'M26 49.3H74L52.4 95.1Q50 99 47.6 95.1Z';
  const pink =
    'M24 31Q21 26 25.1 22.9C27.4 12.4 37.4 3.1 50.3 3.1C67.4 3.1 76 14.7 76 24.8Q83 29 77 34Q77 40 70 38Q64 34 59 38Q50 42 46 38Q43 35 39 39Q37 41 32 39Q18 40 24 31Z';
  const blue =
    'M19 46Q18 37 31 29C40 21 66 23 74 34Q82 37 81.2 45.4C88 55 79 60 74.3 56.3Q70.2 56.6 69.2 64.3C67.3 72 61 69.6 62 62.8Q61 57.7 57.6 60.5Q52.2 64 44.8 60.9Q38 57 34 62.2Q30.7 65.4 28 59Q25 56 21 57Q10.4 53.8 19 46Z';
  const waffle = [-22, -12, -2, 8, 18, 28, 38, 48, 58, 68]
    .map((n) => 'M20 ' + (48 + n) + 'l60 47M80 ' + (48 + n) + 'L20 ' + (95 + n))
    .join('');
  const ice = art(
    'ice',
    linear('waffle', 'b4470b f89d27:22 ffc751:37 e67d12:55 b45606:76 642401', 0, 0, 1, 0) +
      linear('toast', 'fee28f ffc15b:35 fa9922:60 c05c0a:83 8a2f04', 0, 0, 1, 0) +
      linear('shade', '7a2207:0:.86 8c2b00:28:.5 992103:45:0 ac3308:100:.1') +
      radial('sorbet', 'fff3ed ffacce:30 ff6da2:57 e43c81:80 a61657', 0.36, 0.22, 0.78) +
      radial('frost', 'fdfffb b6fcff:26 52d6ff:51 218ee3:75 3263c6:90 3c91e1', 0.34, 0.3, 0.75) +
      radial('peach', 'fff6f1 ffbaee:33 f77ba6:55 e34870:80 f47398') +
      `<clipPath id="w"><path d="${cone}"/></clipPath><clipPath id="b"><path d="${blue}"/></clipPath><clipPath id="p"><path d="${pink}"/></clipPath>`,
    `<g transform="rotate(11 50 50)">
    <path d="${cone}" fill="url(#waffle)"/>
    <g clip-path="url(#w)" fill="none">
      <path d="${waffle}" stroke="#9a4204" opacity=".73" stroke-width="3.3"/>
      <path d="${waffle}" stroke="url(#toast)" stroke-width="2.4" transform="translate(0 -.8)"/>
      <path d="${waffle}" stroke="#fff6ac" opacity=".45" stroke-width=".75" transform="translate(0 -1.35)"/>
    </g>
    <path d="${cone}" fill="url(#shade)"/>
    <path d="${blue}" transform="translate(0 1.5)" fill="#8a3850" opacity=".4" clip-path="url(#w)"/>
    <path d="${blue}" fill="url(#frost)"/>
    <g clip-path="url(#b)">${dots(116, 16, 23, 68, 42, ['ffffff', '279ae0', '3e86dc'], 1.4)}</g>
    <path d="M17 51Q23 59 29 53Q25 56 25 57Q19 58 17 51M39 54Q43 59 51 57Q50 60 55 60C50 63 41 61 39 54M64 57Q69 55 68 52Q71 55 69 60Q67 70 64 68C69 65 65 58 64 57M71 53Q79 52 80 45Q85 54 78 55Z" fill="#87ecff" opacity=".69"/>
    <path d="M20 47Q21 40 29 38M21 51l.3 .6M30 56Q31 51 34 51M63.9 61v3" fill="none" stroke="#eeffff" stroke-linecap="round" stroke-width="2.5"/>
    <path d="${pink}" transform="translate(-.5 3.4)" fill="#2750b8" opacity=".48" clip-path="url(#b)"/>
    <path d="${pink}" fill="url(#sorbet)"/>
    <g clip-path="url(#p)">${dots(94, 22, 3, 56, 38, ['fffde8', 'ff62ab', 'e13d79'], 1.28)}</g>
    <path d="M28 24Q31 12.6 44.4 9.8C38 14.5 37 22 28 24M47 7Q56 5 63 11Q54 9 47 7" fill="#fffcf5" opacity=".9"/>
    <path d="M23 33.8Q28 40 37 32Q41 39 47 35Q55 37 59 34C64 30 74 41 78 29Q78 40 70 38Q64 34 59 38Q50 42 46 38Q43 35 39 39Q37 41 32 39Q21 40 23 33.8" fill="#ff96c5"/>
    <path d="M30 30Q35.5 22.5 40 29Q48 22 53 26Q59 29 66 24Q74 25 72 31Q67 25 63 31Q56 35 55 39L53 44Q50 49 46.8 44Q47 34 42 34Q36 35 30 30Z" fill="url(#peach)"/>
    <path d="M49 37v3M31 31q2-4 5-3M56 31q4-3 7-2" stroke="#ffe6ee" stroke-width="2" stroke-linecap="round" fill="none"/>
    ${[
      [49, 14, 20],
      [62, 19, -48],
      [38, 22, 40],
      [69, 26, 31],
      [58, 11, -21],
    ]
      .map(
        ([x, y, a]) =>
          `<ellipse cx="${x}" cy="${y}" rx="2.3" ry="1.15" transform="rotate(${a} ${x} ${y})" fill="#e23758"/>`,
      )
      .join('')}
    </g>`,
  );
  const bomb = art(
    'bomb',
    radial('steel', '7985a4 525c77:24 242b42:55 0a0d1c:77 080713:85 352b47:100', 0.33, 0.23, 0.77) +
      radial('inner', 'fff:0:0 fff:83:0 9ec1ff:95:.08 e1f0ff:100:.5', 0.5, 0.5, 0.51) +
      linear('neck', '100f1e 7a859c:22 3d465e:36 181b2e:74 443b51:93 12141f', 0, 0, 1, 0) +
      linear('gold', 'ab4501 ffea81:24 f7a91b:53 c85c08:77 ffc74e', 0, 0, 1, 0) +
      linear('rope', 'ffeb97 ffb137:36 a5430a:77 8d4018') +
      linear('glow', 'fff:0:.88 cce4ff:90:.07', 0.17, 0.04, 0.63, 0.9) +
      radial('flare', 'fffdf6 ffff5e:26 ffc000:48 ff6b00:75 f63404') +
      radial('heat', 'fff47f:0:.94 ffa413:35:.52 ff4912:100:0', 0.5, 0.5, 0.5),
    `<circle cx="41.7" cy="58.2" r="37.8" fill="url(#steel)"/>
    <circle cx="41.7" cy="58.2" r="37.8" fill="url(#inner)"/>
    <path d="M8 56Q10 27 44.3 24Q13 30 8 56" fill="#c9e7ff" opacity=".8"/>
    <path d="M13 48C15 39 21 32 29 30Q40 28 33 36L19 50Q10 57 13 48" fill="url(#glow)"/>
    <ellipse cx="14.8" cy="57" rx="2.3" ry="2.5" fill="#f6ffff" opacity=".73"/>
    <path d="M28 89Q59 100 74 63C73.5 85 46 99 28 89Z" fill="#98a1e5" opacity=".22"/>
    <path d="M73 69Q80 51 69 37Q81 49 73 69" fill="#ffb172" opacity=".57"/>
    <g transform="translate(54.5 25.5) rotate(28)">
      <ellipse cy="1.3" rx="15" ry="5.3" fill="#0e1121" opacity=".58"/>
      <path d="M-12.3-9V0Q0 5 12.3 0V-9Z" fill="url(#neck)"/>
      <path d="M-12.6-3Q0 1 12.6-3V-.2Q0 4 -12.6-.2Z" fill="url(#gold)"/>
      <ellipse cy="-9" rx="12.4" ry="3.8" fill="#7a819b"/>
      <ellipse cy="-9" rx="10.9" ry="2.8" fill="#42465c"/>
      <ellipse cy="-9" rx="5.3" ry="2.1" fill="#161123"/>
    </g>
    <g fill="none" stroke-linecap="round">
      <path d="M59 17Q68.3 .8 82.8 22" stroke="#703310" stroke-width="6.1"/>
      <path d="M59 16Q68.3 .8 82.8 21" stroke="url(#rope)" stroke-width="5.2"/>
      <path d="M60 13.5l4.5 1.4m-.6-5.1 3.8 3.2m2-4.1 1 4.3m5-2-1.5 3.6" stroke="#b75b12" stroke-width="1.8"/>
      <path d="M62 11Q69.3 4 78 13" stroke="#fff6be" opacity=".79" stroke-width="1.5"/>
    </g>
    <circle cx="82" cy="21.5" r="16.9" fill="url(#heat)"/>
    <path d="M81 3L85 15L94 8L89 19L99 21L89 25L96 33L85 29L84 41L79 29L70 36L75 25L64 23L75 19L69 11L79 15Z" fill="url(#flare)"/>
    <path d="M81.6 12L84.4 20L91 21.3L84.6 24L83.5 32L80 24.6L73 23L80 20Z" fill="#fffbd7"/>
    <path d="M91.8 4L89.2 8M95 15l2.1-.7M93.5 36l1.9 3M75 6l-.7-1.6" stroke="#ff8a09" stroke-width="2.8" stroke-linecap="round"/>`,
  );
  return { burger, donut, chili, ice, bomb };
})();
