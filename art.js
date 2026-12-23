// 小尺寸图标按像素格绘制，统一使用整数坐标，避免缩放时边缘发虚。
const Art = (() => {
  const palette = {
    k:'#253347', K:'#5a3426', w:'#ffffff', a:'#fff1cb', y:'#ffd443', Y:'#fff882', o:'#ec8a23', O:'#ba5426',
    r:'#f3584b', R:'#ba3944', p:'#ff96a7', P:'#ff597a', b:'#488de9', B:'#2e57ac', c:'#9edfff', C:'#4bd0d8',
    g:'#57cf67', G:'#198a5b', l:'#b8ef54', d:'#536780', h:'#adbed1', e:'#edf6ff', v:'#8c71ed', V:'#6044aa', t:'#d4b493'
  };
  const sprites = {
    cat:[
      '....................',
      '...KK..........KK...',
      '..KyoK........KoyK..',
      '..KypoKKKKKKKKopyK..',
      '..KyaoyyoyyoyyoayK..',
      '..KyyyyyoyyoyyyyyK..',
      '.KoyyyyyyyyyyyyyyoK.',
      '.KyyyKKyywwyyKKyyyK.',
      '.KoyyKKywwwwyKKyyoK.',
      '.KyyppwwwKKwwwppyyK.',
      '.KwwwwwwKwwKwwwwwwK.',
      '..KwwwwwwwwwwwwwwK..',
      '...KKwwwwwwwwwwKK...',
      '....KGGggggggGGK....',
      '...KyyGGggggGayyK...',
      '..KoywwwaGGawwwyoK..',
      '..KoywwwwwwwwwwyoK..',
    ],
    book:[
      '..............',
      '..kkkkkkkkkkk.',
      '.kccwwwwwwwwk.',
      'kcbbbbbbbbbbkk',
      'kBkkkkkkkkkkBk',
      'kBkbccccccbkBk',
      'kBkbwwwwwwbkBk',
      'kBkbccbbbbbkBk',
      'kBkbbyyyyybkBk',
      'kBkbbooooobkBk',
      'kBkbbbbbbbbkBk',
      'kBkbbbbbbbbkBk',
      'kBkkkkkkkkkkBk',
      'kkwwwwwwwwwkkk',
      'kwhhhhrrhwhhk.',
      '.kkkkkrRkkkkk.',
      '......r.......',
    ],
    letter:[
      '.................',
      '.......KKK.......',
      '.....KKaaaKK.....',
      '...KKaaaaaaaKK...',
      '..KawwwwwwwwwaK..',
      '.KawwwwwwwwwwwaK.',
      'KaaaaRRaaRRaaaaaK',
      'KKaaRppRRppRaaaKK',
      'KaKtRPPPPPPRatKaK',
      'KaaKtRPPPPRatKaaK',
      'KaaaKtRPPPatKaaaK',
      'KaaKawtRRtawaKaaK',
      'KaKawwwwwwwwwaKaK',
      'KKaaaaaaaaaaaaaKK',
      'KtttttttttttttttK',
      '.KKKKKKKKKKKKKKK.'
    ],
    robot:[
      '.......kkk.......',
      '.......kyk.......',
      '.......kkk.......',
      '........k........',
      '...kkkkkkkkkkk...',
      '..kwwwwwwwwwwhk..',
      '.kweeeeeeeeeeehk.',
      '.kwekkkkkkkkkehk.',
      'kkwkkdddddddkkhkk',
      'kvwkkkCkkkCkkkhvk',
      'kVwkkkCkkkCkkkhVk',
      'kkwekkkkkkkkkehkK',
      '.khppppeeeeppphk.',
      '..khheeeeeeehhk..',
      '...kkkkkkkkkkk...',
      '.....kVvvvVk.....',
      '.....kkkkkkk.....'
    ],
    target:[
      '..............kk..',
      '.....kkkkk...kgk..',
      '...kkrrrrrkkkglkkk',
      '..krrrrrrrrkglggk.',
      '.krrwwwwwwkggkkk..',
      '.krwwrrrrkdkkrk...',
      'krwwrrwwkdkwwrrk..',
      'krwrrwrkdkrrwrrk..',
      'krwrrwkrkwrrwrrk..',
      'krwwrrwwwrrwwrrk..',
      '.krwwrrrrrwwrrk...',
      '.krrwwwwwwwrrRk...',
      '..krrrrrrrrrRk....',
      '...kkRRRRRRkk.....',
      '.....kkkkkk.......'
    ],
    heart:[
      '..KKK...KKK..',
      '.KpwwK.KpPPK.',
      'KpwwppKppPPRK',
      'KpwpPPPPPPPRK',
      'KppPPPPPPPRRK',
      'KPPPPPPPPPRRK',
      '.KPPPPPPPRRK.',
      '..KPPPPPRRK..',
      '...KPPPRRK...',
      '....KPRRK....',
      '.....KRK.....',
      '......K......'
    ],
    flame:[
      '......K......',
      '.....KyK.....',
      '.....KoyK....',
      '..K.KooyK....',
      '..KKoooyyK.K.',
      '.KooyooyyKKyK',
      '.KoooyyyyyyoK',
      'KoooyyYyyyyoK',
      'KroyyYYyyyorK',
      'KroyYwwYyyorK',
      '.KoyYwwwYyrK.',
      '.KroyYwYYorK.',
      '..KrooyyorK..',
      '...KKrrrKK...',
      '.....KKK.....'
    ],
    star:[
      '......K......',
      '.....KYK.....',
      '.....KYK.....',
      '....KYyyK....',
      'KKKKYyyyYKKKK',
      'KYwwyyyyyyyoK',
      '.KYyyyyyyyoK.',
      '..KyyyyyyoK..',
      '...KyyyyyK...',
      '..KYyyyyyoK..',
      '..KyyyooyoK..',
      '..KyoKKKooK..',
      '.KoKK...KKoK.',
      '.KK.......KK.'
    ],
    spark:[
      '......KK........',
      '.....KYYK.......',
      '.....KYYK....o..',
      '....KYYYYK..oyo.',
      '..KKYYwwYYKK.o..',
      'KKYYwwwwYYYYKK..',
      'KoYYwwwwYYyyoK..',
      '.KKoyYwwYyoKK...',
      '...KKyYYyKK.....',
      '....KoyyoK....o.',
      '.....KyyK....oyo',
      '.....KooK.....o.',
      '......KK........'
    ],
    sprout:[
      '.........kkkkkk.',
      '........kllggGk.',
      '.......kllggGGk.',
      '.kkkkk.klggGGk..',
      '.kllggkkgGGkk...',
      '.klggGGkGkk.....',
      '..kggGGkk.......',
      '...kkkkGk.......',
      '......kGk.......',
      '....kkkGkkk.....',
      '...ktoooooOk....',
      '..ktooOooOOOk...',
      '.kkkkkkkkkkkkk..'
    ],
    scroll:[
      '..KKKKKKKKKKKKK...',
      '.KaaaaaaaaaaaayK..',
      'KaaKKKKKKKKKKaaaK.',
      'KawKwwwwwwwKKKaaK.',
      '.KKKwwwwwwwaaKKK..',
      '...KaaKKKKKaaK....',
      '...KawwwwwwaaK....',
      '...KaaKKKKaaaK....',
      '...KawwwwwwaaK....',
      '...KaaKKKKKaaK....',
      '...KawwwwwwaaK....',
      '..KKaaaaaaawKKKK..',
      '.KyyKKKKKKKyyoyoK.',
      '.KyooyyyyyKoyooyK.',
      '..KKKKKKKKKKKKKK..'
    ],
    calendar:[
      '....kk....kk....',
      '....khk..khk....',
      '..kkkkkkkkkkkk..',
      '.krrahrrrrharrk.',
      '.krrrrrrrrrrrrk.',
      '.kRRRRRRRRRRRRk.',
      '.kkkkkkkkkkkkkk.',
      '.kwwwwwwwwwwwek.',
      '.kwwddwddwddwek.',
      '.kwwwwwwwwwwwek.',
      '.kwwddwddwrrwek.',
      '.kwwwwwwwwwwwek.',
      '.keeeeeeeeeeehk.',
      '..kkkkkkkkkkkk..'
    ],
    medal:[
      '..kkk....kkk..',
      '.kccbK..KbbBk.',
      '.kcbbK..KbbBk.',
      '..kbBbKKbbBk..',
      '..kbbBKKbBBk..',
      '...KKKKKKKK...',
      '..KYyyyyyyoK..',
      '.KYyoKKKKoyoK.',
      '.KYyKyYyyKyoK.',
      '.KyyKYYYYKyoK.',
      '.KyyoKyyKoyoK.',
      '.KoyyoooooyoK.',
      '..KoyyyyyooK..',
      '...KKooooKK...',
      '.....KKKK.....'
    ],
    chest:[
      '...KKKKKKKKKKKK...',
      '..KyyoooooooooyK..',
      '.KYyKrrrrrrrrKyYK.',
      '.KyKorroooooorKyK.',
      '.KyKorrRRRRRorKyK.',
      '.KyKRRRRRRRRRRKyK.',
      'KKKKKKKKKKKKKKKKKK',
      'KYYYYYKKKKKKYYYYYK',
      'KyyyyyKYYYYKyyyyyK',
      'KKKKKKKykkyKKKKKKK',
      '.KyKrrKykkyKrrKyK.',
      '.KyKrrKoyyoKrrKyK.',
      '.KyKrrRKKKKRrrKyK.',
      '.KoKRRRRRRRRRRKoK.',
      '.KKyyyyyyyyyyyyKK.',
      '..KKKKKKKKKKKKKK..'
    ]
  };
  const hues = {
    green:['#176752','#34b979','#a9f7a1','#ecffcd'], gold:['#a44723','#f58f24','#ffdd58','#fff6b5'],
    blue:['#244f9a','#488ff0','#83dcff','#e3faff'], pink:['#a5335b','#f65582','#ffa8b8','#fff0ed'],
    violet:['#6337af','#8d66e7','#c9acff','#fff0ff']
  };
  function pixels(name, x, y, size) {
    const rows = sprites[name];
    const width = Math.max(...rows.map(r => r.length));
    let paths = {};
    rows.forEach((row, j) => [...row].forEach((color,i) => {
      if (palette[color]) paths[color] = (paths[color] || '') + `M${i} ${j}h1v1h-1z`;
    }));
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 ${width} ${rows.length}">` +
      Object.entries(paths).map(([c,d]) => `<path fill="${palette[c]}" d="${d}"/>`).join('') + '</svg>';
  }
  function svg(body, size, cls) {
    return `<svg class="pixel ${cls}" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true" shape-rendering="crispEdges">${body}</svg>`;
  }
  function icon(name, size=24) { return svg(pixels(name,0,0,40), size, name); }
  function medal(badge, size=72) {
    const [dark, mid, light, pale] = hues[badge.color];
    return svg(`
      <path fill="#473229" d="M10 21h20v5h2v4h2v4h2v4h-8v2h-4v-2h-2v-4h-2v-2h-1v3h-2v3h-2v2h-4v-2H4v-4h2v-5h2v-4h2z"/>
      <path fill="${mid}" d="M11 24h18l5 12h-6v1h-3l-5-9-6 10h-2v-2H6z"/>
      <path fill="${dark}" d="M8 32l3-8h18l3 8h-9l-3-4-3 4z"/>
      <path fill="#523326" d="M13 1h14v2h4v3h3v5h2v12h-2v4h-3v3h-4v2H13v-2H9v-3H6v-4H4V11h2V6h3V3h4z"/>
      <path fill="#dd762c" d="M13 3h14v2h4v3h1v4h2v10h-2v4h-3v2h-3v2H14v-2h-3v-2H8v-4H6V12h2V8h2V5h3z"/>
      <path fill="#ffd554" d="M13 3h14v2h3v2h2v4h2v9h-2v3h-3v3h-4v2H15v-2h-4v-3H8v-3H6v-9h2V7h2V5h3z"/>
      <path fill="#fffaaf" d="M13 3h12v2H13zm-3 2h3v2h-3zM8 8h2v4H8zm-2 4h2v5H6zm23 11h2v2h-2zm-5 3h4v2h-4z"/>
      <path fill="${dark}" d="M15 5h10v2h4v3h2v3h1v6h-1v3h-2v2h-3v2H14v-2h-3v-2H9v-3H8v-6h1v-3h2V7h4z"/>
      <path fill="${light}" d="M15 7h10v2h3v3h2v7h-2v3h-3v2H15v-2h-3v-3h-2v-7h2V9h3z"/>
      <path fill="${pale}" d="M15 7h9v2h-9v2h-3V9h3zM10 12h2v4h-2z"/>
      ${pixels(badge.art,11,7,18)}
      <path fill="#fffce5" d="M6 6h2v2h2v2H8v2H6v-2H4V8h2z"/>
    `,size,'emblem');
  }
  const paths = {
    home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    tasks:'M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 3h6v4H9ZM8 12l1 1 2-2m3 1h2m-8 5 1 1 2-2m3 1h2',
    badges:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM8 15l-1 7 5-3 5 3-1-7M12 6.5 13 8l1.8.4-1.3 1.3.2 1.8-1.7-.9-1.7.9.2-1.8-1.3-1.3L11 8Z',
    guide:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
    bell:'M5 10a7 7 0 0 1 14 0q0 5 2 6v2H3v-2q2-1 2-6m5 11q2 2 4 0M12 2V1',
    down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', close:'M6 6l12 12M18 6 6 18',
    check:'m5 12 5 5L20 7', lock:'M6 10h12v11H6zm2 0V7a4 4 0 0 1 8 0v3m-4 5v2',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
    mute:'M3 9h4l5-5v16l-5-5H3zM17 10l5 5m0-5-5 5',
    history:'M3 12a9 9 0 1 1 2 6M3 6v6h5m4-5v5l3 2',
    reset:'M3 11a9 9 0 1 1 1 6M3 5v6h6', next:'M5 5v14l10-7zM19 5v14',
    calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4'
  };
  function line(name, size=20) {
    return `<svg class="line" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
  }
  return {icon, medal, line};
})();
