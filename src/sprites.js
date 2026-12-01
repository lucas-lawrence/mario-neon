(function () {
  window.MarioNeon = window.MarioNeon || {};

  const cache = new Map();

  function renderPixelArt(grid, palette, flipX) {
    const h = grid.length;
    const w = grid[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        const dx = flipX ? w - 1 - x : x;
        ctx.fillRect(dx, y, 1, 1);
      }
    }
    return canvas;
  }

  function getCachedSprite(key, grid, palette, flipX) {
    const fullKey = key + (flipX ? '_L' : '_R');
    if (cache.has(fullKey)) return cache.get(fullKey);
    const img = renderPixelArt(grid, palette, flipX);
    cache.set(fullKey, img);
    return img;
  }

  // --- HERO PALETTES ---
  const HERO_PALETTES = {
    normal: {
      R: '#ff3352', // cap & shirt (vibrant neon crimson)
      r: '#b81434', // dark red shade
      B: '#2563ff', // overalls blue
      b: '#1438a6', // dark blue
      S: '#ffcf9e', // skin
      s: '#e59e6d', // skin shadow
      H: '#4b2714', // hair / mustache / boots
      Y: '#ffd23f', // buttons / visor trim
      W: '#ffffff', // eyes / gleam
      K: '#141724'  // eye / outline
    },
    fire: {
      R: '#f6fbff', // white glowing cap & overalls
      r: '#a9e9ff', // cyan highlight
      B: '#ff3352', // crimson shirt
      b: '#a6142e',
      S: '#ffcf9e',
      s: '#e59e6d',
      H: '#4b2714',
      Y: '#2cf6ff', // neon cyan buttons
      W: '#ffffff',
      K: '#141724'
    },
    star0: {
      R: '#2cf6ff', r: '#0ea5e9', B: '#ff3b5c', b: '#9f1239',
      S: '#fff3b0', s: '#ffd23f', H: '#7c3aed', Y: '#ffffff', W: '#ffffff', K: '#1e1b4b'
    },
    star1: {
      R: '#ffd23f', r: '#f59e0b', B: '#38e57b', b: '#059669',
      S: '#ffffff', s: '#bae6fd', H: '#ff3b5c', Y: '#2cf6ff', W: '#ffffff', K: '#1e1b4b'
    },
    star2: {
      R: '#ff4fd8', r: '#be185d', B: '#ffd23f', b: '#d97706',
      S: '#e0f2fe', s: '#7dd3fc', H: '#2cf6ff', Y: '#ffffff', W: '#ffffff', K: '#1e1b4b'
    }
  };

  // --- SMALL HERO (16x16) ---
  const HERO_SMALL = {
    idle: [
      '....RRRRRR......',
      '...RRRRRRRRR....',
      '...HHHSSKS......',
      '..HSHSSSKSSS....',
      '..HSHHSSSHHH....',
      '..HHSSSSHHHH....',
      '....SSSSSSS.....',
      '...RRBRRBR......',
      '..RRRBRRBRRR....',
      '..RRRBBBBBRR....',
      '..SSBYBBYBSS....',
      '..SSBBBBBBSS....',
      '...BBBBBBBB.....',
      '...BBB..BBB.....',
      '..HHH....HHH....',
      '..HHHH..HHHH....'
    ],
    run1: [
      '....RRRRRR......',
      '...RRRRRRRRR....',
      '...HHHSSKS......',
      '..HSHSSSKSSS....',
      '..HSHHSSSHHH....',
      '..HHSSSSHHHH....',
      '....SSSSSSS.....',
      '...RRBRRRR......',
      '..RRRBBBBBR.....',
      '..SSBBBBBBSS....',
      '...SBYBBYBSS....',
      '...BBBBBBBB.....',
      '..BBBB..BBBB....',
      '..HHH....HHH....',
      '.HHHH.....HHH...',
      '................'
    ],
    run2: [
      '................',
      '....RRRRRR......',
      '...RRRRRRRRR....',
      '...HHHSSKS......',
      '..HSHSSSKSSS....',
      '..HSHHSSSHHH....',
      '..HHSSSSHHHH....',
      '....SSSSSSS.....',
      '....RRBRRR......',
      '...RRRBBBRR.....',
      '...SSBYBBRSS....',
      '....BBBBBB......',
      '....BBBBBB......',
      '...HHH..HHH.....',
      '...HHHH.HHH.....',
      '................'
    ],
    jump: [
      '....RRRRRR..SS..',
      '...RRRRRRRRRSS..',
      '...HHHSSKS..RR..',
      '..HSHSSSKSSRRR..',
      '..HSHHSSSHHHR...',
      '..HHSSSSHHHH....',
      '....SSSSSSS.....',
      '..RRRBRRBR......',
      '.SSRRBBBBBR.....',
      '.SS.BBYBBYB.....',
      '....BBBBBBBB....',
      '...BBBB..BBBB...',
      '..HHH.....HHH...',
      '.HHH......HHHH..',
      '................',
      '................'
    ],
    skid: [
      '....RRRRRR......',
      '...RRRRRRRRR....',
      '...HHHSSKS......',
      '..HSHSSSKSSS....',
      '..HSHHSSSHHH....',
      '..HHSSSSHHHH....',
      '....SSSSSSS.....',
      '..RRRRBRRB......',
      '.SSRRRBBBB......',
      '.SS.BBYBBYB.....',
      '....BBBBBB......',
      '...BBBBBBB......',
      '..HHH..BBBB.....',
      '.HHHH...HHH.....',
      '........HHHH....',
      '................'
    ],
    die: [
      '....RRRRRR......',
      '...RRRRRRRR.....',
      '..HHSSSSSSHH....',
      '..HSSKSSKSSH....',
      '..HHSSHHSSHH....',
      '....SSSSSS......',
      '.SS.RRBRRR.SS...',
      '.SSRRRBBBRRSS...',
      '...RRBBBBBR.....',
      '...BBYBBYBB.....',
      '...BBBBBBBB.....',
      '..HHH....HHH....',
      '.HHHH....HHHH...',
      '................',
      '................',
      '................'
    ]
  };

  // --- SUPER HERO (16x24) ---
  const HERO_BIG = {
    idle: [
      '....RRRRRRR.....',
      '...RRRRRRRRRR...',
      '...RRRRRRRRRR...',
      '...HHHHSSKS.....',
      '..HHSHSSSKSS....',
      '..HHSHHSSSHHH...',
      '..HHHSSSSHHHH...',
      '....SSSSSSSS....',
      '.....SSSSSS.....',
      '...RRRBRRBRR....',
      '..RRRRBRRBRRR...',
      '..RRRRBBBBBRR...',
      '..RRRBYYYBBRR...',
      '..SSBBBBBBBBSS..',
      '..SSBBBBBBBBSS..',
      '..SSBBBBBBBBSS..',
      '...BBBBBBBBBB...',
      '...BBBB..BBBB...',
      '...BBBB..BBBB...',
      '...BBB....BBB...',
      '..HHHH....HHHH..',
      '..HHHH....HHHH..',
      '.HHHHH....HHHHH.',
      '................'
    ],
    run1: [
      '....RRRRRRR.....',
      '...RRRRRRRRRR...',
      '...RRRRRRRRRR...',
      '...HHHHSSKS.....',
      '..HHSHSSSKSS....',
      '..HHSHHSSSHHH...',
      '..HHHSSSSHHHH...',
      '....SSSSSSSS....',
      '.....SSSSSS.....',
      '...RRRBRRRR.....',
      '..RRRRBBBBBRR...',
      '..SSRRBBBBBRSS..',
      '..SS.BYYYBBRSS..',
      '.....BBBBBBBB...',
      '....BBBBBBBBB...',
      '...BBBB..BBBB...',
      '..BBBB....BBBB..',
      '..BBB......BBB..',
      '.HHHH......HHH..',
      '.HHHH......HHHH.',
      '................',
      '................',
      '................',
      '................'
    ],
    run2: [
      '................',
      '....RRRRRRR.....',
      '...RRRRRRRRRR...',
      '...RRRRRRRRRR...',
      '...HHHHSSKS.....',
      '..HHSHSSSKSS....',
      '..HHSHHSSSHHH...',
      '..HHHSSSSHHHH...',
      '....SSSSSSSS....',
      '.....SSSSSS.....',
      '....RRBRRRR.....',
      '...RRRBBBBBR....',
      '...SSBBYBBYSS...',
      '...SSBBBBBBSS...',
      '....BBBBBBBB....',
      '....BBBBBBBB....',
      '....BBB..BBB....',
      '...HHHH..HHHH...',
      '...HHHH..HHHH...',
      '...HHHH..HHHH...',
      '................',
      '................',
      '................',
      '................'
    ],
    jump: [
      '....RRRRRRR..SS.',
      '...RRRRRRRRRRSS.',
      '...RRRRRRRRRRRR.',
      '...HHHHSSKS..RR.',
      '..HHSHSSSKSSRRR.',
      '..HHSHHSSSHHHR..',
      '..HHHSSSSHHHH...',
      '....SSSSSSSS....',
      '..RRRRBRRBR.....',
      '.SSRRRBBBBBR....',
      '.SS.RRBYBBYB....',
      '....BBBBBBBBB...',
      '...BBBBBBBBBB...',
      '..BBBB....BBBB..',
      '..BBB......BBBB.',
      '.HHHH......HHHH.',
      '.HHH.......HHHH.',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    duck: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '....RRRRRRR.....',
      '...RRRRRRRRRR...',
      '...HHHHSSKS.....',
      '..HHSHSSSKSS....',
      '..HHSHHSSSHHH...',
      '..HHHSSSSHHHH...',
      '...RRBBBBBBBR...',
      '..SSBBYBBYBBSS..',
      '..SSBBBBBBBBSS..',
      '...BBBBBBBBBB...',
      '..HHHH....HHHH..',
      '..HHHH....HHHH..',
      '................',
      '................',
      '................',
      '................'
    ]
  };

  // --- ENEMIES ---
  const SHROOMBA_PAL = {
    B: '#b95826',
    b: '#7a3110',
    L: '#e5884a',
    S: '#f7d9b0',
    K: '#141724',
    W: '#ffffff',
    E: '#ff3b5c'
  };

  const SHROOMBA = {
    walk1: [
      '.....BBBBBB.....',
      '....BBBBBBBB....',
      '...BBBBBBBBBB...',
      '..BBBLBBBBBLBB..',
      '..BBKKBBBBKKBB..',
      '.BBKWKBBBBKWKBB.',
      '.BBKWKBBBBKWKBB.',
      '.BBBKKBBBBKKBBB.',
      '.BBBBBBBBBBBBBB.',
      '..bbbbSSSSbbbb..',
      '....SSSSSSSS....',
      '....SSSSSSSS....',
      '...KKKSSSSKK....',
      '..KKKKK..KKKK...',
      '..KKKKK...KKK...',
      '................'
    ],
    walk2: [
      '.....BBBBBB.....',
      '....BBBBBBBB....',
      '...BBBBBBBBBB...',
      '..BBBLBBBBBLBB..',
      '..BBKKBBBBKKBB..',
      '.BBKWKBBBBKWKBB.',
      '.BBKWKBBBBKWKBB.',
      '.BBBKKBBBBKKBBB.',
      '.BBBBBBBBBBBBBB.',
      '..bbbbSSSSbbbb..',
      '....SSSSSSSS....',
      '....SSSSSSSS....',
      '...KKSSSSKKK....',
      '..KKKK..KKKKK...',
      '..KKK...KKKKK...',
      '................'
    ],
    squish: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '..BBBBBBBBBBBB..',
      '.BBKKBBBBBBKKBB.',
      'BBKWKBBBBBBKWKBB',
      'BBBBBBBBBBBBBBBB',
      '.bbbSSSSSSSSbbb.',
      '..KKKK....KKKK..',
      '................'
    ]
  };

  const KOOPA_PAL_GREEN = {
    G: '#28d86b', g: '#148c44', L: '#8fffa9',
    Y: '#ffd23f', y: '#d99a16', W: '#ffffff', K: '#141724', O: '#ff8a2b'
  };
  const KOOPA_PAL_RED = {
    G: '#ff425b', g: '#a6142e', L: '#ff9cab',
    Y: '#ffd23f', y: '#d99a16', W: '#ffffff', K: '#141724', O: '#ff8a2b'
  };

  const KOOPA = {
    walk1: [
      '.........YYYY...',
      '........YYWWYY..',
      '........YYWKYY..',
      '........YYYYYYY.',
      '........YYYYYY..',
      '....GGGG.YYY....',
      '..GGGLGGGGY.....',
      '.GGLLGGGGGGY....',
      '.GGGGgGGGGGY....',
      'GGgGGGGgGGGY....',
      'GGGGGGGGGGYY....',
      '.WWWWWWWWYY.....',
      '..YYYYYYYY......',
      '..OOO..OOO......',
      '.OOOO...OOO.....',
      '................'
    ],
    walk2: [
      '................',
      '.........YYYY...',
      '........YYWWYY..',
      '........YYWKYY..',
      '........YYYYYYY.',
      '....GGGGYYYY....',
      '..GGGLGGGGY.....',
      '.GGLLGGGGGGY....',
      '.GGGGgGGGGGY....',
      'GGgGGGGgGGGY....',
      'GGGGGGGGGGYY....',
      '.WWWWWWWWYY.....',
      '..YYYYYYYY......',
      '...OOO.OOO......',
      '...OOO.OOOO.....',
      '................'
    ],
    shell: [
      '................',
      '................',
      '................',
      '................',
      '....GGGGGGGG....',
      '..GGGLLGGLLGGG..',
      '.GGGLGGGGGGGLGG.',
      '.GGGGgGGGGgGGGG.',
      'GGgGGGGGGGGGGgGG',
      'GGGGGGGGGGGGGGGG',
      'GgGGGGGGGGGGGGgG',
      '.WWWWWWWWWWWWWW.',
      '..WWyyyyyyyyWW..',
      '...yyyyyyyyyy...',
      '................',
      '................'
    ]
  };

  const PIRANHA_PAL = {
    R: '#ff2f56', r: '#a8112d', W: '#ffffff', G: '#2ae06f', g: '#148a41', K: '#1a0a10'
  };

  const PIRANHA = {
    open: [
      '..RRR......RRR..',
      '.RRWRR....RRWRR.',
      '.RRWWWR..RWWWRR.',
      'RRRWWWWKKWWWWRRR',
      'RRWWRWWKKWWRWWRR',
      'RRRRRRRKKRRRRRRR',
      '.RRRRRRRRRRRRRR.',
      '..rRRRWRRWRRRr..',
      '...rrrrrrrrrr...',
      '......GGGG......',
      '...GGGgGGgGGG...',
      '..GGGGgGGgGGGG..',
      '...GGGgGGgGGG...',
      '......gGGg......',
      '......gGGg......',
      '......gGGg......'
    ],
    closed: [
      '.....RRRRRR.....',
      '...RRWRRRRWRR...',
      '..RRRRWWWWWRRR..',
      '..RRWRWWWWWRWR..',
      '.RRRRRWWWWWRRRR.',
      '.RRWRRRRRRRRWRR.',
      '.RRRRRRRRRRRRRR.',
      '..rRRRWRRWRRRr..',
      '...rrrrrrrrrr...',
      '......GGGG......',
      '.....GgGGgG.....',
      '...GGGgGGgGGG...',
      '....GGgGGgGG....',
      '......gGGg......',
      '......gGGg......',
      '......gGGg......'
    ]
  };

  // --- BOSS KING REX (24x24) ---
  const BOSS_PAL = {
    G: '#25b85c', g: '#117036', L: '#69f09c',
    Y: '#ffd23f', y: '#c98e12',
    R: '#ff3b5c', O: '#ff822e',
    W: '#ffffff', K: '#141724', S: '#e8edf7'
  };

  const BOSS_SPRITES = {
    walk1: [
      '......WW........WW......',
      '.....WWG.......GWW......',
      '....GGGGGGGGGGGGG.......',
      '...GGGGRRRRGGGGGG.......',
      '..GGGRRRRRRRGGGGGGG.....',
      '..GGRRWWKRRGGGGGGGGG....',
      '.GGGRRWWKRRGGRRGGGGGG...',
      '.GGGGGGGGGGGGGRRGGSSG...',
      'GGGWWWWWWWWGGGGGGSSGG...',
      'GKKKWWWWWWWGGGGGSSGGG...',
      'GKKKKKKKGGGGGGGGGGGG....',
      '.GGGGGGGGGGGGGGSSGGGG...',
      '..YYYYYYYYGGGGSSGGGG....',
      '..YYyYYyYYGGGGGGGGG.....',
      '...YYYYYYYYGGGGSSGG.....',
      '...YYyYYyYYGGGGGGG......',
      '...YYYYYYYYGGGGGG.......',
      '....GGGGGGGGGGGG........',
      '...GGGG....GGGGG........',
      '..GGGG......GGGG........',
      '..GGGW......GGGW........',
      '.WWWW........WWWW.......',
      '........................',
      '........................'
    ],
    walk2: [
      '........................',
      '......WW........WW......',
      '.....WWG.......GWW......',
      '....GGGGGGGGGGGGG.......',
      '...GGGGRRRRGGGGGG.......',
      '..GGGRRRRRRRGGGGGGG.....',
      '..GGRRWWKRRGGGGGGGGG....',
      '.GGGRRWWKRRGGRRGGGGGG...',
      '.GGGGGGGGGGGGGRRGGSSG...',
      'GGGWWWWWWWWGGGGGGSSGG...',
      'GKKKWWWWWWWGGGGGSSGGG...',
      'GKKKKKKKGGGGGGGGGGGG....',
      '.GGGGGGGGGGGGGGSSGGGG...',
      '..YYYYYYYYGGGGSSGGGG....',
      '..YYyYYyYYGGGGGGGGG.....',
      '...YYYYYYYYGGGGSSGG.....',
      '...YYyYYyYYGGGGGGG......',
      '....GGGGGGGGGGGG........',
      '....GGGG..GGGGG.........',
      '....GGGG..GGGG..........',
      '...GGGGW..GGGW..........',
      '...WWWW...WWWW..........',
      '........................',
      '........................'
    ]
  };

  // --- ITEMS (16x16) ---
  const ITEM_MUSHROOM_PAL = {
    R: '#ff3352', r: '#b51430', W: '#ffffff', S: '#ffe3b3', s: '#d9a468', K: '#181b28'
  };
  const ITEM_1UP_PAL = {
    R: '#2be874', r: '#119142', W: '#ffffff', S: '#ffe3b3', s: '#d9a468', K: '#181b28'
  };
  const MUSHROOM_GRID = [
    '.....KKKKKK.....',
    '...KKRRRRRRKK...',
    '..KRRWWRRWWWRK..',
    '.KRRWWWWRWWWWRK.',
    '.KRWWWWWRWWWWRK.',
    'KRRRWWWRRRWWWRRK',
    'KRRRRRRRRRRRRRRK',
    'KRRWWRRRRRRWWRRK',
    'KrrWWrrrrrrWWrrK',
    '.KKKKKKKKKKKKKK.',
    '...KSSKSSKSSK...',
    '...KSSKSSKSSK...',
    '...KSSSSSSSSK...',
    '...KsSSSSSSsK...',
    '....KKKKKKKK....',
    '................'
  ];

  const FLOWER_PAL = {
    R: '#ff3b5c', O: '#ff962e', Y: '#ffd23f', W: '#ffffff', G: '#2ae06f', g: '#118a40', K: '#161926'
  };
  const FLOWER_GRID = [
    '....KKKKKKKK....',
    '..KKRRRRRRRRKK..',
    '.KRROOOOOOOORRK.',
    '.KROYYYYYYYYORK.',
    'KROYYWWKKWWYYORK',
    'KROYYWWKKWWYYORK',
    '.KROYYYYYYYYORK.',
    '.KRROOOOOOOORRK.',
    '..KKRRRRRRRRKK..',
    '....KKKGGKKK....',
    '.KKK..KGGK..KKK.',
    'KGGGK.KGGK.KGGGK',
    'KGGGGKKGGKKGGGGK',
    '.KKGGgKGGKgGGKK.',
    '...KKKGGGGKKK...',
    '......KKKK......'
  ];

  const STAR_PAL = {
    Y: '#ffd23f', O: '#ff962e', W: '#ffffff', K: '#181b28'
  };
  const STAR_GRID = [
    '.......KK.......',
    '......KYYK......',
    '......KYYK......',
    '.....KYYYYK.....',
    '.KKKKYYYYYYKKKK.',
    'KYYYYWYYYYWYYYYK',
    '.KYYYKYYYYKYYYK.',
    '..KYYKYYYYKYYK..',
    '...KYYYYYYYYK...',
    '...KYYYYYYYYK...',
    '..KYYYYOOYYYYK..',
    '..KYYYO..OYYYK..',
    '.KYYYO....OYYYK.',
    '.KYYK......KYYK.',
    '..KK........KK..',
    '................'
  ];

  const AXE_PAL = {
    C: '#2cf6ff', W: '#ffffff', B: '#1488a6', Y: '#ffd23f', H: '#9a5a26', K: '#161926'
  };
  const AXE_GRID = [
    '......KKKKK.....',
    '....KKCCCCCWK...',
    '...KCCWWCCCCWK..',
    '..KCCWCCCCCCBK..',
    '..KCCCCCCCCBBK..',
    '..KCCCCKKBBBK...',
    '...KCCKYYKKK....',
    '....KKKYYK......',
    '......KHHK......',
    '......KHHK......',
    '......KHHK......',
    '......KHHK......',
    '......KYYK......',
    '......KKKK......',
    '................',
    '................'
  ];

  // --- PUBLIC API ---
  const Sprites = {
    getHero(state, pose, facingRight, starTick) {
      let palKey = state === 'fire' ? 'fire' : 'normal';
      if (starTick > 0) {
        palKey = 'star' + (Math.floor(starTick * 18) % 3);
      }
      const isBig = state === 'super' || state === 'fire';
      const set = isBig ? HERO_BIG : HERO_SMALL;
      const grid = set[pose] || set.idle;
      return getCachedSprite(`hero_${isBig ? 'big' : 'sm'}_${palKey}_${pose}`, grid, HERO_PALETTES[palKey], !facingRight);
    },

    getShroomba(frame) {
      const grid = SHROOMBA[frame] || SHROOMBA.walk1;
      return getCachedSprite(`shroomba_${frame}`, grid, SHROOMBA_PAL, false);
    },

    getKoopa(variant, frame, facingRight) {
      const pal = variant === 'red' ? KOOPA_PAL_RED : KOOPA_PAL_GREEN;
      const grid = KOOPA[frame] || KOOPA.walk1;
      return getCachedSprite(`koopa_${variant}_${frame}`, grid, pal, !facingRight);
    },

    getPiranha(open) {
      const key = open ? 'open' : 'closed';
      return getCachedSprite(`piranha_${key}`, PIRANHA[key], PIRANHA_PAL, false);
    },

    getBoss(frame, facingRight) {
      const grid = BOSS_SPRITES[frame] || BOSS_SPRITES.walk1;
      return getCachedSprite(`boss_${frame}`, grid, BOSS_PAL, facingRight);
    },

    getItem(type) {
      if (type === 'mushroom') return getCachedSprite('item_mush', MUSHROOM_GRID, ITEM_MUSHROOM_PAL, false);
      if (type === 'oneup') return getCachedSprite('item_1up', MUSHROOM_GRID, ITEM_1UP_PAL, false);
      if (type === 'flower') return getCachedSprite('item_flower', FLOWER_GRID, FLOWER_PAL, false);
      if (type === 'star') return getCachedSprite('item_star', STAR_GRID, STAR_PAL, false);
      if (type === 'axe') return getCachedSprite('item_axe', AXE_GRID, AXE_PAL, false);
      return null;
    },

    // Draw rich procedural 16x16 tiles directly onto ctx
    drawTile(ctx, type, x, y, theme, time) {
      const S = 16;
      if (type === 'G') {
        // Ground block
        if (theme === 'overworld') {
          ctx.fillStyle = '#c8602c';
          ctx.fillRect(x, y, S, S);
          // Grass top strip
          ctx.fillStyle = '#33d46d';
          ctx.fillRect(x, y, S, 4);
          ctx.fillStyle = '#7dffab';
          ctx.fillRect(x, y, S, 1);
          ctx.fillStyle = '#199447';
          ctx.fillRect(x, y + 4, S, 1);
          // Cobble joints
          ctx.fillStyle = '#7a3112';
          ctx.fillRect(x, y + 9, S, 1);
          ctx.fillRect(x + 7, y + 5, 1, 4);
          ctx.fillRect(x + 15, y + 5, 1, 11);
          ctx.fillRect(x + 3, y + 10, 1, 6);
          ctx.fillRect(x + 11, y + 10, 1, 6);
          ctx.fillStyle = '#e68549';
          ctx.fillRect(x + 1, y + 6, 5, 1);
          ctx.fillRect(x + 9, y + 6, 5, 1);
          ctx.fillRect(x + 5, y + 11, 5, 1);
        } else if (theme === 'cavern') {
          ctx.fillStyle = '#1b4a6e';
          ctx.fillRect(x, y, S, S);
          ctx.fillStyle = '#2cf6ff';
          ctx.fillRect(x, y, S, 2);
          ctx.fillStyle = '#0d253b';
          ctx.fillRect(x, y + 8, S, 1);
          ctx.fillRect(x + 8, y + 2, 1, 6);
          ctx.fillRect(x + 4, y + 9, 1, 7);
          ctx.fillRect(x + 12, y + 9, 1, 7);
          ctx.fillStyle = '#2d76a8';
          ctx.fillRect(x + 1, y + 3, 6, 1);
          ctx.fillRect(x + 10, y + 3, 5, 1);
        } else {
          // Fortress stone
          ctx.fillStyle = '#484d66';
          ctx.fillRect(x, y, S, S);
          ctx.fillStyle = '#717899';
          ctx.fillRect(x, y, S, 2);
          ctx.fillRect(x, y, 2, S);
          ctx.fillStyle = '#252838';
          ctx.fillRect(x, y + 14, S, 2);
          ctx.fillRect(x + 14, y, 2, S);
          ctx.fillRect(x, y + 7, S, 1);
          ctx.fillRect(x + 8, y, 1, 8);
        }
        return;
      }

      if (type === 'B' || type === 'M') {
        // Brick block (M = multi-coin brick, visually identical to brick!)
        const main = theme === 'cavern' ? '#246696' : theme === 'fortress' ? '#63485c' : '#c95a2b';
        const light = theme === 'cavern' ? '#52b8f2' : theme === 'fortress' ? '#99708e' : '#ef8d54';
        const dark = theme === 'cavern' ? '#0f2d47' : theme === 'fortress' ? '#2d1c29' : '#6b270d';
        ctx.fillStyle = main;
        ctx.fillRect(x, y, S, S);
        ctx.fillStyle = light;
        ctx.fillRect(x, y, S, 1);
        ctx.fillRect(x + 1, y + 5, 6, 1);
        ctx.fillRect(x + 9, y + 5, 6, 1);
        ctx.fillRect(x + 1, y + 13, 14, 1);
        ctx.fillStyle = dark;
        ctx.fillRect(x, y + 4, S, 1);
        ctx.fillRect(x, y + 8, S, 1);
        ctx.fillRect(x, y + 12, S, 1);
        ctx.fillRect(x, y + 15, S, 1);
        ctx.fillRect(x + 7, y, 1, 4);
        ctx.fillRect(x + 3, y + 4, 1, 4);
        ctx.fillRect(x + 11, y + 4, 1, 4);
        ctx.fillRect(x + 7, y + 8, 1, 4);
        ctx.fillRect(x + 3, y + 12, 1, 4);
        ctx.fillRect(x + 11, y + 12, 1, 4);
        return;
      }

      if (type === '?' || type === 'P' || type === 'S' || type === '1') {
        // Question block (animated shimmer)
        const pulse = Math.floor(time * 5) % 4;
        const bodyColors = ['#ffb703', '#ffd23f', '#ffe57f', '#ffd23f'];
        ctx.fillStyle = bodyColors[pulse];
        ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
        // Border
        ctx.fillStyle = '#6e3800';
        ctx.fillRect(x, y, S, 1);
        ctx.fillRect(x, y + S - 1, S, 1);
        ctx.fillRect(x, y, 1, S);
        ctx.fillRect(x + S - 1, y, 1, S);
        // Highlight inner bevel
        ctx.fillStyle = '#fff5c2';
        ctx.fillRect(x + 1, y + 1, S - 3, 1);
        ctx.fillRect(x + 1, y + 1, 1, S - 3);
        // Corner bolts
        ctx.fillStyle = '#8f4c00';
        ctx.fillRect(x + 2, y + 2, 1, 1);
        ctx.fillRect(x + S - 3, y + 2, 1, 1);
        ctx.fillRect(x + 2, y + S - 3, 1, 1);
        ctx.fillRect(x + S - 3, y + S - 3, 1, 1);
        // '?' glyph shadow + face
        ctx.fillStyle = '#8f4c00';
        ctx.fillRect(x + 6, y + 4, 5, 2);
        ctx.fillRect(x + 10, y + 6, 2, 2);
        ctx.fillRect(x + 8, y + 8, 2, 2);
        ctx.fillRect(x + 8, y + 12, 2, 2);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 5, y + 3, 5, 2);
        ctx.fillRect(x + 9, y + 5, 2, 2);
        ctx.fillRect(x + 7, y + 7, 2, 2);
        ctx.fillRect(x + 7, y + 11, 2, 2);
        return;
      }

      if (type === 'U') {
        // Used empty block
        ctx.fillStyle = '#805a3e';
        ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
        ctx.fillStyle = '#3d281a';
        ctx.fillRect(x, y, S, 1);
        ctx.fillRect(x, y + S - 1, S, 1);
        ctx.fillRect(x, y, 1, S);
        ctx.fillRect(x + S - 1, y, 1, S);
        ctx.fillStyle = '#a87d5c';
        ctx.fillRect(x + 1, y + 1, S - 3, 1);
        ctx.fillRect(x + 1, y + 1, 1, S - 3);
        ctx.fillStyle = '#4f3524';
        ctx.fillRect(x + 2, y + 2, 1, 1);
        ctx.fillRect(x + S - 3, y + 2, 1, 1);
        ctx.fillRect(x + 2, y + S - 3, 1, 1);
        ctx.fillRect(x + S - 3, y + S - 3, 1, 1);
        return;
      }

      if (type === 'H') {
        // Hard beveled stair block
        const base = theme === 'cavern' ? '#3675a3' : theme === 'fortress' ? '#616787' : '#d17b42';
        const hi = theme === 'cavern' ? '#7ce7ff' : theme === 'fortress' ? '#9ba3cc' : '#ffbd80';
        const lo = theme === 'cavern' ? '#13314a' : theme === 'fortress' ? '#2c3042' : '#6e3410';
        ctx.fillStyle = base;
        ctx.fillRect(x, y, S, S);
        ctx.fillStyle = hi;
        ctx.fillRect(x, y, S, 2);
        ctx.fillRect(x, y, 2, S);
        ctx.fillStyle = lo;
        ctx.fillRect(x, y + S - 2, S, 2);
        ctx.fillRect(x + S - 2, y, 2, S);
        ctx.fillStyle = '#141724';
        ctx.strokeRect(x + 0.5, y + 0.5, S - 1, S - 1);
        return;
      }

      if (type === 'T') {
        // Boss bridge tile
        ctx.fillStyle = '#c46b1f';
        ctx.fillRect(x, y, S, 7);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(x, y, S, 2);
        ctx.fillStyle = '#5c2c06';
        ctx.fillRect(x, y + 6, S, 2);
        ctx.fillRect(x + 4, y + 2, 2, 4);
        ctx.fillRect(x + 11, y + 2, 2, 4);
        // Chain link underneath
        ctx.fillStyle = '#9aa5bf';
        ctx.fillRect(x + 2, y + 8, 12, 2);
        return;
      }

      if (type === 'L') {
        // Animated lava surface
        const wave = Math.sin(time * 6 + x * 0.15) * 1.5;
        ctx.fillStyle = '#d91e36';
        ctx.fillRect(x, y + 2, S, S - 2);
        ctx.fillStyle = '#ff6b2b';
        ctx.fillRect(x, y + 2 + wave, S, 4);
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(x + 2, y + 3 + wave, 5, 2);
        ctx.fillRect(x + 10, y + 4 - wave * 0.5, 4, 2);
        return;
      }

      if (type === 'p' || type === 'q' || type === 'r' || type === 's') {
        // Pipe tiles: p=top-left, q=top-right, r=body-left, s=body-right
        const isTop = type === 'p' || type === 'q';
        const isLeft = type === 'p' || type === 'r';
        const main = '#1fd160';
        const hi = '#92ffba';
        const mid = '#129e45';
        const dark = '#085925';
        const border = '#0b1c12';

        const inset = isTop ? 0 : 2;
        const bx = isLeft ? x + inset : x;
        const bw = S - inset;

        ctx.fillStyle = main;
        ctx.fillRect(bx, y, bw, S);

        if (isLeft) {
          ctx.fillStyle = hi;
          ctx.fillRect(bx + 2, y, 4, S);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(bx + 3, y, 1, S);
          ctx.fillStyle = border;
          ctx.fillRect(bx, y, 1, S);
        } else {
          ctx.fillStyle = mid;
          ctx.fillRect(bx + bw - 7, y, 4, S);
          ctx.fillStyle = dark;
          ctx.fillRect(bx + bw - 3, y, 2, S);
          ctx.fillStyle = border;
          ctx.fillRect(bx + bw - 1, y, 1, S);
        }

        if (isTop) {
          ctx.fillStyle = border;
          ctx.fillRect(bx, y, bw, 1);
          ctx.fillRect(bx, y + S - 1, bw, 1);
          ctx.fillStyle = hi;
          ctx.fillRect(bx + (isLeft ? 1 : 0), y + 1, bw - 1, 1);
        }
        return;
      }
    },

    drawCoin(ctx, x, y, time) {
      const phase = Math.floor(time * 9) % 4;
      const widths = [10, 6, 3, 6];
      const w = widths[phase];
      const cx = Math.round(x + 8 - w / 2);
      const cy = Math.round(y + 2);
      ctx.fillStyle = '#9e5800';
      ctx.fillRect(cx - 1, cy, w + 2, 12);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(cx, cy + 1, w, 10);
      if (w >= 6) {
        ctx.fillStyle = '#fff8c9';
        ctx.fillRect(cx + 1, cy + 2, Math.max(1, w - 4), 8);
        ctx.fillStyle = '#d98600';
        ctx.fillRect(cx + Math.floor(w / 2), cy + 3, 1, 6);
      }
    }
  };

  window.MarioNeon.Sprites = Sprites;
})();
