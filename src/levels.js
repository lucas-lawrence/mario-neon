(function () {
  window.MarioNeon = window.MarioNeon || {};

  const TILE = 16;
  const ROWS = 18;

  function createGrid(cols) {
    const grid = [];
    for (let r = 0; r < ROWS; r++) {
      grid.push(new Array(cols).fill('.'));
    }
    return grid;
  }

  function fillRect(grid, c, r, w, h, ch) {
    for (let y = r; y < r + h; y++) {
      if (y < 0 || y >= ROWS) continue;
      for (let x = c; x < c + w; x++) {
        if (x < 0 || x >= grid[0].length) continue;
        grid[y][x] = ch;
      }
    }
  }

  function addPipe(grid, c, height, groundRow) {
    const topRow = groundRow - height;
    grid[topRow][c] = 'p';
    grid[topRow][c + 1] = 'q';
    for (let r = topRow + 1; r < groundRow; r++) {
      grid[r][c] = 'r';
      grid[r][c + 1] = 's';
    }
  }

  function addStairs(grid, startCol, height, ascending, groundRow) {
    for (let i = 0; i < height; i++) {
      const col = startCol + i;
      const h = ascending ? i + 1 : height - i;
      fillRect(grid, col, groundRow - h, 1, h, 'H');
    }
  }

  // Tile legend:
  // '.' empty
  // 'G' ground
  // 'B' brick (breakable when Super/Fire)
  // 'M' multi-coin brick (6 coins)
  // '?' coin question block
  // 'P' power-up question block (Mushroom if small, Fire Flower if Super/Fire)
  // 'S' starman question block
  // '1' 1-UP hidden/special block
  // 'U' used block
  // 'H' hard/stair block
  // 'p','q','r','s' pipe pieces
  // 'L' lava (deadly)
  // 'T' boss bridge (collapses when Axe touched)

  // --- WORLD 1-1: SUNLIT OVERWORLD ---
  function buildWorld1_1() {
    const cols = 205;
    const g = createGrid(cols);
    const groundRow = 16;

    // Ground spans with classic pits
    fillRect(g, 0, groundRow, 68, 2, 'G');
    fillRect(g, 71, groundRow, 16, 2, 'G');
    fillRect(g, 90, groundRow, 63, 2, 'G');
    fillRect(g, 156, groundRow, 49, 2, 'G');

    // Classic opening ? block + brick/question cluster
    g[12][15] = '?';
    g[12][19] = 'B';
    g[12][20] = 'P'; // First Mushroom / Fire Flower!
    g[12][21] = 'B';
    g[12][22] = '?';
    g[12][23] = 'B';
    g[8][21] = '?';  // High coin block

    // Pipe quartet (4th pipe is a SECRET WARP PIPE!)
    addPipe(g, 28, 2, groundRow);
    addPipe(g, 38, 3, groundRow);
    addPipe(g, 46, 4, groundRow);
    addPipe(g, 56, 4, groundRow); // Enterable pipe to secret bonus room!

    // Floating coins hinting at jumping over pipes
    const coins = [];
    const addCoins = (list) => list.forEach(([c, r]) => coins.push({ x: c * TILE, y: r * TILE }));
    addCoins([
      [14, 10], [15, 10], [16, 10],
      [33, 11], [34, 11],
      [42, 10], [43, 10],
      [51, 9], [52, 9]
    ]);

    // Hidden 1-UP block before the first pit
    g[11][64] = '1';

    // After pit 1: classic bridge of bricks + powerup + sky runway
    g[12][76] = 'B';
    g[12][77] = 'P';
    g[12][78] = 'B';
    fillRect(g, 79, 8, 8, 1, 'B'); // Upper brick skyway!
    addCoins([[80, 6], [81, 6], [82, 6], [83, 6], [84, 6], [85, 6]]);

    // After pit 2: multi-coin brick + starman block!
    fillRect(g, 93, 8, 3, 1, 'B');
    g[8][96] = '?';
    g[12][96] = 'M'; // Multi-coin brick!

    g[12][102] = 'B';
    g[12][103] = 'S'; // Starman!

    // Triangle of ? blocks
    g[12][108] = '?';
    g[12][111] = '?';
    g[12][114] = '?';
    g[8][111] = 'P';

    // Mid-stage brick formation + coins
    g[12][120] = 'B';
    fillRect(g, 123, 8, 3, 1, 'B');
    g[8][130] = 'B';
    g[8][131] = '?';
    g[8][132] = '?';
    g[8][133] = 'B';
    g[12][131] = 'B';
    g[12][132] = 'B';

    // Classic opposing pyramids
    addStairs(g, 137, 4, true, groundRow);
    addStairs(g, 143, 4, false, groundRow);

    // Jump-gap pyramid
    addStairs(g, 149, 4, true, groundRow);
    fillRect(g, 152, 12, 1, 4, 'H'); // flat top before gap
    // Gap at 153..155
    addStairs(g, 156, 4, false, groundRow);

    // Exit pipe from secret bonus room!
    addPipe(g, 163, 2, groundRow);

    // Pre-finale brick & ? strip
    g[12][168] = 'B';
    g[12][169] = 'B';
    g[12][170] = '?';
    g[12][171] = 'B';
    addCoins([[168, 10], [169, 10], [170, 10], [171, 10]]);

    // Grand final staircase to Flagpole
    addStairs(g, 177, 8, true, groundRow);
    fillRect(g, 185, 8, 1, 8, 'H'); // top plateau

    // Flagpole base block at col 193
    g[15][193] = 'H';

    const enemies = [
      { type: 'shroomba', col: 22, row: 15 },
      { type: 'shroomba', col: 36, row: 15 },
      { type: 'shroomba', col: 50, row: 15 },
      { type: 'shroomba', col: 52, row: 15 },
      { type: 'piranha', col: 38, pipeTopRow: 13 },
      { type: 'piranha', col: 46, pipeTopRow: 12 },
      { type: 'shroomba', col: 80, row: 7 },
      { type: 'shroomba', col: 83, row: 7 },
      { type: 'koopa', variant: 'green', col: 98, row: 15 },
      { type: 'shroomba', col: 112, row: 15 },
      { type: 'shroomba', col: 114, row: 15 },
      { type: 'shroomba', col: 124, row: 15 },
      { type: 'shroomba', col: 126, row: 15 },
      { type: 'koopa', variant: 'red', col: 131, row: 11 },
      { type: 'shroomba', col: 169, row: 15 },
      { type: 'shroomba', col: 171, row: 15 }
    ];

    return {
      id: '1-1',
      name: 'SUNLIT OVERWORLD',
      theme: 'overworld',
      music: 'overworld',
      timeLimit: 360,
      cols,
      grid: g,
      spawn: { x: 3 * TILE, y: 14 * TILE },
      coins,
      enemies,
      platforms: [],
      fireBars: [],
      lavaFireballs: [],
      warps: [
        {
          enterCol: 56, // 2-tile wide pipe at cols 56..57
          enterRow: 12,
          target: 'bonus_1_1',
          returnX: 163.5 * TILE,
          returnY: 13 * TILE
        }
      ],
      flagpole: { col: 193, topRow: 6, bottomRow: 15 },
      castleCol: 197,
      boss: null
    };
  }

  // --- SECRET BONUS ROOM (for World 1-1 Warp Pipe) ---
  function buildBonusRoom(returnX, returnY) {
    const cols = 32;
    const g = createGrid(cols);
    const groundRow = 16;

    fillRect(g, 0, groundRow, cols, 2, 'G');
    fillRect(g, 0, 2, 1, 14, 'B'); // left wall
    fillRect(g, 4, 2, 16, 1, 'B'); // ceiling
    fillRect(g, 5, 13, 12, 3, 'B'); // coin pedestal

    // Exit pipe on right
    addPipe(g, 25, 3, groundRow);
    fillRect(g, 29, 2, 3, 14, 'G');

    const coins = [];
    for (let c = 6; c <= 15; c++) {
      coins.push({ x: c * TILE, y: 11 * TILE });
      coins.push({ x: c * TILE, y: 9 * TILE });
      if (c >= 8 && c <= 13) {
        coins.push({ x: c * TILE, y: 7 * TILE });
      }
    }

    return {
      id: 'BONUS',
      name: 'SECRET VAULT',
      theme: 'cavern',
      music: 'cavern',
      isBonus: true,
      timeLimit: 360,
      cols,
      grid: g,
      spawn: { x: 2.5 * TILE, y: 4 * TILE },
      coins,
      enemies: [],
      platforms: [],
      fireBars: [],
      lavaFireballs: [],
      warps: [
        {
          enterCol: 25,
          enterRow: 13,
          isExit: true,
          returnX,
          returnY
        }
      ],
      flagpole: null,
      castleCol: null,
      boss: null
    };
  }

  // --- WORLD 1-2: NEON UNDERGROUND CAVERN ---
  function buildWorld1_2() {
    const cols = 200;
    const g = createGrid(cols);
    const groundRow = 16;

    // Cavern ceiling throughout most of stage
    fillRect(g, 0, 2, 166, 1, 'B');
    fillRect(g, 0, 3, 2, 13, 'G'); // left cavern entrance wall

    // Ground spans
    fillRect(g, 0, groundRow, 56, 2, 'G');
    fillRect(g, 60, groundRow, 34, 2, 'G');
    fillRect(g, 99, groundRow, 28, 2, 'G');
    fillRect(g, 138, groundRow, 62, 2, 'G');

    const coins = [];
    const addCoins = (list) => list.forEach(([c, r]) => coins.push({ x: c * TILE, y: r * TILE }));

    // Opening ? cluster
    g[12][10] = 'P';
    g[12][11] = '?';
    g[12][12] = '?';
    g[12][13] = '?';
    g[12][14] = '?';

    // Stepped brick pillars
    fillRect(g, 20, 14, 2, 2, 'H');
    fillRect(g, 24, 13, 2, 3, 'H');
    fillRect(g, 28, 12, 2, 4, 'H');
    addCoins([[20, 12], [21, 12], [24, 11], [25, 11], [28, 10], [29, 10]]);

    // Brick alcove with coins & multi-coin block
    fillRect(g, 35, 10, 8, 1, 'B');
    g[10][39] = 'M';
    fillRect(g, 36, 12, 2, 4, 'B');
    fillRect(g, 41, 12, 2, 4, 'B');
    addCoins([[38, 14], [39, 14], [40, 14], [37, 8], [38, 8], [39, 8], [40, 8]]);

    // Starman alcove
    g[11][48] = 'B';
    g[11][49] = 'S';
    g[11][50] = 'B';

    // Pit 1 (cols 56..59) with floating coin arc
    addCoins([[56, 12], [57, 11], [58, 11], [59, 12]]);

    // Koopa bowling corridor!
    fillRect(g, 64, 11, 10, 1, 'B');
    g[11][68] = 'P';
    addCoins([[65, 9], [66, 9], [67, 9], [69, 9], [70, 9], [71, 9]]);

    // Tall pipes with piranha plants
    addPipe(g, 78, 3, groundRow);
    addPipe(g, 86, 4, groundRow);
    addCoins([[82, 11], [83, 11]]);

    // Pit 2 (cols 94..98) with a moving horizontal platform!
    addCoins([[95, 11], [96, 10], [97, 11]]);

    // Mid cavern crystal vault
    fillRect(g, 104, 12, 6, 1, 'B');
    g[12][106] = '?';
    g[12][107] = '1'; // 1-UP!
    fillRect(g, 114, 10, 8, 1, 'B');
    g[10][117] = 'P';
    addCoins([[115, 8], [116, 8], [118, 8], [119, 8], [120, 8]]);

    // Big cavern chasm (cols 127..137) crossed by 2 vertical/horizontal moving lifts!
    addCoins([
      [129, 10], [130, 10], [131, 10],
      [134, 9], [135, 9], [136, 9]
    ]);

    // Exit pipe corridor + cavern opening to surface finale
    addPipe(g, 145, 3, groundRow);
    addPipe(g, 155, 4, groundRow);

    // Finale staircase to flagpole
    addStairs(g, 171, 7, true, groundRow);
    fillRect(g, 178, 9, 1, 7, 'H');
    g[15][186] = 'H';

    const platforms = [
      { x: 94 * TILE, y: 14 * TILE, w: 3 * TILE, h: 8, axis: 'x', range: 2.2 * TILE, speed: 1.5, phase: 0 },
      { x: 128 * TILE, y: 12 * TILE, w: 3 * TILE, h: 8, axis: 'y', range: 2.8 * TILE, speed: 1.4, phase: 0 },
      { x: 133.5 * TILE, y: 11 * TILE, w: 3 * TILE, h: 8, axis: 'y', range: 2.8 * TILE, speed: 1.4, phase: Math.PI }
    ];

    const enemies = [
      { type: 'shroomba', col: 16, row: 15 },
      { type: 'shroomba', col: 18, row: 15 },
      { type: 'koopa', variant: 'green', col: 32, row: 15 },
      { type: 'shroomba', col: 46, row: 15 },
      { type: 'shroomba', col: 52, row: 15 },
      { type: 'koopa', variant: 'green', col: 63, row: 15 },
      { type: 'shroomba', col: 67, row: 15 },
      { type: 'shroomba', col: 70, row: 15 },
      { type: 'shroomba', col: 73, row: 15 },
      { type: 'piranha', col: 78, pipeTopRow: 13 },
      { type: 'piranha', col: 86, pipeTopRow: 12 },
      { type: 'koopa', variant: 'red', col: 108, row: 15 },
      { type: 'shroomba', col: 116, row: 9 },
      { type: 'shroomba', col: 119, row: 9 },
      { type: 'shroomba', col: 142, row: 15 },
      { type: 'piranha', col: 145, pipeTopRow: 13 },
      { type: 'koopa', variant: 'red', col: 150, row: 15 },
      { type: 'piranha', col: 155, pipeTopRow: 12 },
      { type: 'shroomba', col: 163, row: 15 },
      { type: 'shroomba', col: 166, row: 15 }
    ];

    return {
      id: '1-2',
      name: 'NEON CAVERN',
      theme: 'cavern',
      music: 'cavern',
      timeLimit: 360,
      cols,
      grid: g,
      spawn: { x: 3.5 * TILE, y: 14 * TILE },
      coins,
      enemies,
      platforms,
      fireBars: [],
      lavaFireballs: [],
      warps: [],
      flagpole: { col: 186, topRow: 6, bottomRow: 15 },
      castleCol: 190,
      boss: null
    };
  }

  // --- WORLD 1-3: STARLIGHT FORTRESS (CASTLE + KING REX BOSS) ---
  function buildWorld1_3() {
    const cols = 178;
    const g = createGrid(cols);
    const groundRow = 15;

    // Fortress ceiling & entrance
    fillRect(g, 0, 2, cols, 2, 'G');
    fillRect(g, 0, 4, 2, 11, 'G');

    // Lava baseline at rows 16..17 across entire fortress
    fillRect(g, 0, 16, cols, 2, 'L');

    // Stone floor platforms over lava
    fillRect(g, 0, 14, 20, 4, 'G');
    // Lava pit 1: cols 20..23
    fillRect(g, 24, 14, 18, 4, 'G');
    // Lava pit 2: cols 42..46
    fillRect(g, 47, 14, 26, 4, 'G');
    // Lava pit 3 (moving platform crossing): cols 73..84
    fillRect(g, 85, 14, 24, 4, 'G');
    // Lava pit 4: cols 109..113
    fillRect(g, 114, 13, 18, 5, 'G');
    // Boss chamber bridge: cols 135..148 at row 13!
    fillRect(g, 132, 13, 3, 5, 'G'); // entry ledge
    fillRect(g, 135, 13, 14, 1, 'T'); // collapsible bridge!
    // Victory platform behind Axe
    fillRect(g, 149, 13, 29, 5, 'G');
    fillRect(g, 175, 4, 3, 9, 'G'); // far right wall

    // Stone pillars / Fire-bar anchors
    g[12][32] = 'U'; // Fire bar 1 pivot
    g[10][56] = 'U'; // Fire bar 2 pivot
    g[12][64] = 'U'; // Fire bar 3 pivot
    g[11][96] = 'U'; // Fire bar 4 pivot

    // Helpful powerup & coin blocks
    g[10][12] = 'P';
    g[10][13] = '?';
    g[10][14] = '?';

    // Elevated safe walkway & powerup mid-castle
    fillRect(g, 49, 10, 4, 1, 'H');
    g[7][51] = 'P';

    fillRect(g, 88, 10, 5, 1, 'B');
    g[10][90] = 'P';
    g[10][91] = '?';

    // Pre-boss ledge powerup & bricks
    g[9][120] = 'B';
    g[9][121] = 'P';
    g[9][122] = 'B';

    // High escape platform above boss bridge so player can jump over King Rex!
    fillRect(g, 139, 9, 5, 1, 'H');

    const coins = [];
    const addCoins = (list) => list.forEach(([c, r]) => coins.push({ x: c * TILE, y: r * TILE }));
    addCoins([
      [21, 11], [22, 11],
      [43, 11], [44, 10], [45, 11],
      [75, 10], [76, 10], [80, 10], [81, 10],
      [110, 10], [111, 9], [112, 10],
      [140, 7], [141, 7], [142, 7]
    ]);

    const platforms = [
      { x: 74 * TILE, y: 13.5 * TILE, w: 3 * TILE, h: 8, axis: 'x', range: 2.2 * TILE, speed: 1.5, phase: 0 },
      { x: 80 * TILE, y: 12.5 * TILE, w: 3 * TILE, h: 8, axis: 'x', range: 2.2 * TILE, speed: 1.5, phase: Math.PI }
    ];

    const fireBars = [
      { cx: 32.5 * TILE, cy: 12.5 * TILE, count: 5, speed: 1.85, angle: 0 },
      { cx: 56.5 * TILE, cy: 10.5 * TILE, count: 6, speed: -1.75, angle: 1.2 },
      { cx: 64.5 * TILE, cy: 12.5 * TILE, count: 5, speed: 2.0, angle: 2.4 },
      { cx: 96.5 * TILE, cy: 11.5 * TILE, count: 6, speed: -1.9, angle: 0.7 }
    ];

    const lavaFireballs = [
      { x: 21.5 * TILE, baseY: 17 * TILE, peakY: 9.5 * TILE, period: 2.7, phase: 0.2 },
      { x: 44 * TILE, baseY: 17 * TILE, peakY: 9 * TILE, period: 2.9, phase: 1.4 },
      { x: 78.5 * TILE, baseY: 17 * TILE, peakY: 9.5 * TILE, period: 2.6, phase: 0.8 },
      { x: 111 * TILE, baseY: 17 * TILE, peakY: 8.8 * TILE, period: 2.8, phase: 2.1 }
    ];

    const enemies = [
      { type: 'shroomba', col: 17, row: 13 },
      { type: 'koopa', variant: 'red', col: 37, row: 13 },
      { type: 'shroomba', col: 69, row: 13 },
      { type: 'koopa', variant: 'red', col: 103, row: 13 },
      { type: 'shroomba', col: 124, row: 12 }
    ];

    return {
      id: '1-3',
      name: 'STARLIGHT FORTRESS',
      theme: 'fortress',
      music: 'fortress',
      timeLimit: 360,
      cols,
      grid: g,
      spawn: { x: 4 * TILE, y: 12 * TILE },
      coins,
      enemies,
      platforms,
      fireBars,
      lavaFireballs,
      warps: [],
      flagpole: null,
      castleCol: null,
      boss: {
        x: 143 * TILE,
        y: 11 * TILE,
        minX: 136 * TILE,
        maxX: 146.5 * TILE,
        bridgeStartCol: 135,
        bridgeEndCol: 148,
        bridgeRow: 13,
        axeX: 149.5 * TILE,
        axeY: 11.5 * TILE,
        hp: 5
      }
    };
  }

  window.MarioNeon.TILE = TILE;
  window.MarioNeon.ROWS = ROWS;
  window.MarioNeon.Levels = {
    count: 3,
    build(index) {
      if (index === 0) return buildWorld1_1();
      if (index === 1) return buildWorld1_2();
      return buildWorld1_3();
    },
    buildBonusRoom
  };
})();
