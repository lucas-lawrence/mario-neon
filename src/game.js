(function () {
  window.MarioNeon = window.MarioNeon || {};

  const TILE = window.MarioNeon.TILE;
  const ROWS = window.MarioNeon.ROWS;
  const VIEW_W = 512;
  const HIGHSCORE_KEY = 'mario_neon_highscore_v1';

  const {
    aabb,
    COMBO_SCORES,
    FloatingText,
    Particle,
    PopCoin,
    MovingPlatform,
    Item,
    Enemy,
    BossRex,
    Player
  } = window.MarioNeon.Entities;

  class World {
    constructor(game, levelData, powerState) {
      this.game = game;
      this.level = levelData;
      this.rows = ROWS;
      this.timeLeft = levelData.timeLimit || 360;
      this.cameraX = 0;
      this.shake = 0;

      this.player = new Player(levelData.spawn.x, levelData.spawn.y, powerState);
      this.playerHidden = false;
      this.stageClearing = false;
      this.clearWaitTimer = 0;
      this.fireworksRemaining = 0;
      this.fireworkTimer = 0;
      this.deathTimer = 0;

      this.coins = levelData.coins.map(c => ({ x: c.x, y: c.y, w: 12, h: 14, collected: false }));
      this.enemies = levelData.enemies.map(e => new Enemy(e));
      this.platforms = levelData.platforms.map(p => new MovingPlatform(p));
      this.fireBars = levelData.fireBars.map(fb => ({ ...fb }));
      this.lavaFireballs = levelData.lavaFireballs.map(lf => ({
        ...lf,
        y: lf.baseY,
        vy: 0
      }));
      this.boss = levelData.boss ? new BossRex(levelData.boss) : null;

      this.items = [];
      this.fireballs = [];
      this.bossFires = [];
      this.popCoins = [];
      this.particles = [];
      this.floatingTexts = [];
      this.bumpedBlocks = new Map();
      this.multiCoinCounts = new Map();

      this.flagY = levelData.flagpole ? levelData.flagpole.topRow * TILE + 4 : 0;
      this.flagTriggered = false;
      this.savedMainWorld = null;
    }

    getTile(col, row) {
      if (row < 0 || row >= this.rows || col < 0 || col >= this.level.cols) {
        return '.';
      }
      return this.level.grid[row][col];
    }

    addScore(pts, x, y, color) {
      this.game.addScore(pts);
      if (x !== undefined && y !== undefined) {
        this.floatingTexts.push(new FloatingText(x + 8, y, '+' + pts, color || '#ffffff'));
      }
    }

    addCoin(x, y) {
      this.game.addCoin();
      this.addScore(200, x, y, '#ffd23f');
      window.MarioNeon.audio.playCoin();
    }

    awardOneUp(x, y) {
      this.game.lives++;
      this.floatingTexts.push(new FloatingText(x + 8, y, '1-UP!', '#38e57b'));
      window.MarioNeon.audio.playOneUp();
    }

    spawnDust(x, y, dir) {
      for (let i = 0; i < 4; i++) {
        this.particles.push(new Particle(
          x + (Math.random() - 0.5) * 6,
          y - 2,
          dir * (20 + Math.random() * 25) + (Math.random() - 0.5) * 20,
          -(15 + Math.random() * 25),
          '#e8f1ff',
          2,
          0.28,
          60
        ));
      }
    }

    spawnBurst(x, y, colors, count) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 90;
        this.particles.push(new Particle(
          x,
          y,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd - 35,
          colors[i % colors.length],
          3,
          0.42 + Math.random() * 0.18,
          360
        ));
      }
    }

    hitBlock(col, row, isBig) {
      const ch = this.getTile(col, row);
      const bx = col * TILE;
      const by = row * TILE;

      // Bump any enemy standing right on top of this block!
      const bumpBox = { x: bx - 2, y: by - 16, w: TILE + 4, h: 16 };
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.flipped || e.type === 'piranha') continue;
        if (aabb(bumpBox, e)) {
          e.flipKill(this, e.x < bx ? -1 : 1, 0);
        }
      }

      if (ch === 'B') {
        if (isBig) {
          // Shatter brick into 4 flying chunks!
          this.level.grid[row][col] = '.';
          window.MarioNeon.audio.playBrickBreak();
          this.game.addScore(50);
          this.shake = Math.max(this.shake, 3);
          const color = this.level.theme === 'cavern' ? '#45a2de' : '#d66838';
          const dirs = [[-70, -210], [70, -210], [-55, -135], [55, -135]];
          dirs.forEach(([vx, vy]) => {
            this.particles.push(new Particle(bx + 6, by + 6, vx, vy, color, 5, 0.75, 680));
          });
        } else {
          this.bumpedBlocks.set(col + ',' + row, 0.001);
          window.MarioNeon.audio.playBump();
        }
        return;
      }

      if (ch === 'M') {
        // Multi-coin brick!
        const key = col + ',' + row;
        const left = this.multiCoinCounts.has(key) ? this.multiCoinCounts.get(key) : 6;
        this.bumpedBlocks.set(key, 0.001);
        this.popCoins.push(new PopCoin(bx, by - 12));
        this.addCoin(bx, by - 14);
        if (left <= 1) {
          this.level.grid[row][col] = 'U';
        } else {
          this.multiCoinCounts.set(key, left - 1);
        }
        return;
      }

      if (ch === '?' || ch === 'P' || ch === 'S' || ch === '1') {
        this.level.grid[row][col] = 'U';
        this.bumpedBlocks.set(col + ',' + row, 0.001);

        if (ch === '?') {
          this.popCoins.push(new PopCoin(bx, by - 12));
          this.addCoin(bx, by - 14);
        } else if (ch === 'P') {
          const itemType = this.player.isBig ? 'flower' : 'mushroom';
          this.items.push(new Item(itemType, bx + 1, by));
          window.MarioNeon.audio.playPowerupSpawn();
        } else if (ch === 'S') {
          this.items.push(new Item('star', bx + 1, by));
          window.MarioNeon.audio.playPowerupSpawn();
        } else if (ch === '1') {
          this.items.push(new Item('oneup', bx + 1, by));
          window.MarioNeon.audio.playPowerupSpawn();
        }
        return;
      }

      window.MarioNeon.audio.playBump();
    }

    completeWarp(warpData) {
      if (warpData.isExit && this.savedMainWorld) {
        // Return from secret bonus room to main World 1-1!
        const main = this.savedMainWorld;
        main.player.state = this.player.state;
        main.player.h = main.player.isBig ? 22 : 14;
        main.player.x = warpData.returnX - main.player.w / 2;
        main.player.y = warpData.returnY + 14;
        main.player.mode = 'pipe_out';
        main.player.modeTimer = 0.45;
        main.player.vx = 0;
        main.player.vy = 0;
        main.timeLeft = this.timeLeft;
        main.cameraX = Math.max(0, main.player.x - 180);
        this.game.world = main;
        window.MarioNeon.audio.playPipe();
        window.MarioNeon.audio.startMusic(main.level.music, 1);
      } else if (warpData.target === 'bonus_1_1') {
        // Enter secret bonus room!
        const bonusLevel = window.MarioNeon.Levels.buildBonusRoom(warpData.returnX, warpData.returnY);
        const bonusWorld = new World(this.game, bonusLevel, this.player.state);
        bonusWorld.timeLeft = this.timeLeft;
        bonusWorld.savedMainWorld = this;
        this.game.world = bonusWorld;
        window.MarioNeon.audio.startMusic('cavern', 1);
      }
    }

    onPlayerDied() {
      this.deathTimer = 2.4;
      this.game.playerPower = 'small';
    }

    finishStageWalk() {
      this.playerHidden = true;
      this.stageClearing = true;
      // Convert remaining time to bonus points
      const timeBonus = Math.ceil(this.timeLeft) * 10;
      this.addScore(timeBonus, this.player.x - 24, this.player.y - 24, '#2cf6ff');
      const lastDigit = Math.ceil(this.timeLeft) % 10;
      this.fireworksRemaining = lastDigit === 1 || lastDigit === 3 || lastDigit === 6 ? lastDigit : 3;
      this.fireworkTimer = 0.4;
      this.clearWaitTimer = 3.2;
    }

    onBossDefeated() {
      this.stageClearing = true;
      this.player.mode = 'boss_victory';
      window.MarioNeon.audio.playStageClear();
      this.addScore(5000, this.player.x, this.player.y - 20, '#ffd23f');
      this.floatingTexts.push(new FloatingText(this.player.x + 12, this.player.y - 36, 'KING REX DEFEATED!', '#2cf6ff'));
      this.fireworksRemaining = 5;
      this.fireworkTimer = 0.35;
      this.clearWaitTimer = 4.2;
    }

    update(dt, input, globalTime) {
      if (this.shake > 0) {
        this.shake = Math.max(0, this.shake - dt * 18);
      }

      // Update bumped block animations
      for (const [k, t] of this.bumpedBlocks.entries()) {
        const nt = t + dt * 6.5;
        if (nt >= 1) this.bumpedBlocks.delete(k);
        else this.bumpedBlocks.set(k, nt);
      }

      // Countdown stage timer during active play
      if (!this.player.dead && !this.stageClearing && this.player.mode === 'play') {
        this.timeLeft -= dt;
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.player.die(this);
        }
      }

      // Handle post-death delay
      if (this.player.dead) {
        this.player.update(dt, input, this);
        this.deathTimer -= dt;
        if (this.deathTimer <= 0) {
          this.game.handleLifeLost();
        }
        this._updateEffects(dt);
        return;
      }

      // Handle stage clear fireworks & transition
      if (this.stageClearing) {
        this.player.update(dt, input, this);
        this._updateEffects(dt);
        if (this.fireworksRemaining > 0) {
          this.fireworkTimer -= dt;
          if (this.fireworkTimer <= 0) {
            this.fireworksRemaining--;
            this.fireworkTimer = 0.45;
            const fx = this.cameraX + 120 + Math.random() * 270;
            const fy = 55 + Math.random() * 80;
            this.spawnBurst(fx, fy, ['#ff3b5c', '#2cf6ff', '#ffd23f', '#38e57b', '#ffffff'], 16);
            window.MarioNeon.audio.playFirework();
            this.addScore(500, fx, fy, '#ffd23f');
          }
        }
        this.clearWaitTimer -= dt;
        if (this.clearWaitTimer <= 0) {
          this.game.advanceLevel();
        }
        return;
      }

      // Update moving platforms
      for (const p of this.platforms) p.update(globalTime);

      // Update fire bars
      for (const fb of this.fireBars) {
        fb.angle += fb.speed * dt;
      }

      // Update lava fireballs (Podoboos)
      for (const lf of this.lavaFireballs) {
        const cycle = ((globalTime + lf.phase) % lf.period) / lf.period;
        // 0..0.55 airborne parabola, 0.55..1 resting under lava
        if (cycle < 0.55) {
          const u = cycle / 0.55; // 0..1
          const h = Math.sin(u * Math.PI);
          const prevY = lf.y;
          lf.y = lf.baseY - h * (lf.baseY - lf.peakY);
          lf.vy = lf.y - prevY;
        } else {
          lf.y = lf.baseY + 12;
          lf.vy = 0;
        }
      }

      // Update player
      this.player.update(dt, input, this);

      // Update camera smoothly with slight forward lookahead
      const targetCam = this.player.x - VIEW_W * 0.36;
      const maxCam = Math.max(0, this.level.cols * TILE - VIEW_W);
      const clampedTarget = Math.max(0, Math.min(maxCam, targetCam));
      this.cameraX += (clampedTarget - this.cameraX) * Math.min(1, dt * 8.5);
      if (this.level.isBonus) this.cameraX = 0;

      // Update entities
      for (const item of this.items) item.update(dt, this);
      for (const e of this.enemies) e.update(dt, this);
      for (const f of this.fireballs) f.update(dt, this);
      for (const bf of this.bossFires) bf.update(dt, this);
      if (this.boss) this.boss.update(dt, this);

      this._checkCollisions();
      this._updateEffects(dt);

      // Prune dead items/fireballs
      this.items = this.items.filter(i => i.alive);
      this.fireballs = this.fireballs.filter(f => f.alive);
      this.bossFires = this.bossFires.filter(bf => bf.alive);
    }

    _checkCollisions() {
      const p = this.player;
      if (p.dead || p.mode !== 'play') return;

      // 1. Coins
      for (const c of this.coins) {
        if (c.collected) continue;
        if (aabb(p, c)) {
          c.collected = true;
          this.addCoin(c.x, c.y);
          this.spawnBurst(c.x + 6, c.y + 6, ['#ffd23f', '#ffffff'], 5);
        }
      }

      // 2. Power-up Items
      for (const item of this.items) {
        if (!item.alive || item.emerging) continue;
        if (aabb(p, item)) {
          item.alive = false;
          if (item.type === 'mushroom') {
            if (!p.isBig) p.setPower('super');
            this.addScore(1000, item.x, item.y, '#ff6b8b');
            window.MarioNeon.audio.playPowerup();
          } else if (item.type === 'flower') {
            p.setPower('fire');
            this.addScore(1000, item.x, item.y, '#2cf6ff');
            window.MarioNeon.audio.playPowerup();
          } else if (item.type === 'star') {
            p.starTimer = 11.0;
            this.addScore(1000, item.x, item.y, '#ffd23f');
            window.MarioNeon.audio.playPowerup();
            window.MarioNeon.audio.startMusic('starman', 1);
          } else if (item.type === 'oneup') {
            this.awardOneUp(item.x, item.y);
          }
          this.spawnBurst(item.x + 7, item.y + 7, ['#ffd23f', '#2cf6ff', '#ffffff'], 10);
        }
      }

      // 3. Fireballs vs Enemies & Boss
      for (const f of this.fireballs) {
        if (!f.alive) continue;
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.flipped) continue;
          if (e.type === 'piranha' && e.phase === 'hidden') continue;
          if (aabb(f, e)) {
            f.explode(this);
            e.flipKill(this, f.vx > 0 ? 1 : -1, 0);
            break;
          }
        }
        if (f.alive && this.boss && this.boss.alive && !this.boss.falling && aabb(f, this.boss)) {
          f.explode(this);
          this.boss.hitByFireball(this);
        }
      }

      // 4. Player vs Enemies
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.flipped) continue;
        if (e.type === 'piranha' && e.phase === 'hidden') continue;
        if (!aabb(p, e)) continue;

        if (p.starTimer > 0) {
          e.flipKill(this, p.facingRight ? 1 : -1, p.stompCombo++);
          continue;
        }

        // Piranha plants cannot be stomped
        if (e.type === 'piranha') {
          p.hurt(this);
          continue;
        }

        // Check stomp from above
        const fallingOnto = p.vy > 0 && (p.y + p.h - p.vy * 0.025) <= e.y + e.h * 0.65;
        if (fallingOnto) {
          p.vy = -215;
          p.y = e.y - p.h - 1;
          const pts = COMBO_SCORES[Math.min(p.stompCombo, COMBO_SCORES.length - 1)];
          if (p.stompCombo >= COMBO_SCORES.length) {
            this.awardOneUp(e.x, e.y);
          } else {
            this.addScore(pts, e.x, e.y);
          }
          window.MarioNeon.audio.playStomp(p.stompCombo);
          p.stompCombo++;

          if (e.type === 'shroomba') {
            e.squished = true;
            e.squishTimer = 0.45;
            e.vx = 0;
          } else if (e.type === 'koopa') {
            if (e.state === 'walk' || e.state === 'sliding') {
              e.state = 'shell';
              e.vx = 0;
              e.shellTimer = 6.5;
              e.shellCombo = 0;
            } else {
              // Stomp stationary shell -> kick it!
              const dir = (p.x + p.w / 2) < (e.x + e.w / 2) ? 1 : -1;
              e.state = 'sliding';
              e.vx = dir * 215;
              e.shellCombo = 0;
              window.MarioNeon.audio.playKick();
            }
          }
          this.spawnBurst(e.x + 7, e.y + 4, ['#ffffff', '#ffd23f'], 5);
        } else if (e.type === 'koopa' && e.state === 'shell') {
          // Walk into stationary shell -> kick it safely!
          const dir = (p.x + p.w / 2) < (e.x + e.w / 2) ? 1 : -1;
          e.state = 'sliding';
          e.vx = dir * 215;
          e.x += dir * 6;
          e.shellCombo = 0;
          window.MarioNeon.audio.playKick();
          this.addScore(400, e.x, e.y);
        } else {
          p.hurt(this);
        }
      }

      // 5. Player vs Rotating Fire Bars
      for (const fb of this.fireBars) {
        for (let i = 1; i <= fb.count; i++) {
          const dist = i * 9;
          const bx = fb.cx + Math.cos(fb.angle) * dist - 3;
          const by = fb.cy + Math.sin(fb.angle) * dist - 3;
          if (aabb(p, { x: bx, y: by, w: 6, h: 6 })) {
            p.hurt(this);
            break;
          }
        }
      }

      // 6. Player vs Lava Fireballs
      for (const lf of this.lavaFireballs) {
        if (lf.y > 16 * TILE) continue;
        if (aabb(p, { x: lf.x - 4, y: lf.y - 5, w: 8, h: 10 })) {
          p.hurt(this);
        }
      }

      // 7. Player vs Boss & Boss Fire & Axe
      if (this.boss) {
        if (!this.boss.axeTriggered) {
          const axeBox = { x: this.boss.axeX, y: this.boss.axeY, w: 16, h: 16 };
          if (aabb(p, axeBox)) {
            this.boss.axeTriggered = true;
            this.boss.bridgeTimer = 0.04;
            this.bossFires = [];
            p.mode = 'boss_victory';
            p.vx = 0;
            window.MarioNeon.audio.stopMusic();
            window.MarioNeon.audio.playBossCollapse();
            this.spawnBurst(this.boss.axeX + 8, this.boss.axeY + 8, ['#2cf6ff', '#ffffff', '#ffd23f'], 14);
            // If boss already defeated via fireballs, trigger completion immediately after bridge falls
            if (!this.boss.alive) {
              this.onBossDefeated();
            }
          }
        }
        if (this.boss.alive && !this.boss.falling && !this.boss.axeTriggered && aabb(p, this.boss)) {
          p.hurt(this);
        }
      }

      for (const bf of this.bossFires) {
        if (bf.alive && aabb(p, bf)) {
          p.hurt(this);
        }
      }

      // 8. Player vs Flagpole
      if (this.level.flagpole && !this.flagTriggered) {
        const fp = this.level.flagpole;
        const poleBox = {
          x: fp.col * TILE + 4,
          y: fp.topRow * TILE - 8,
          w: 9,
          h: (fp.bottomRow - fp.topRow) * TILE + 8
        };
        if (aabb(p, poleBox)) {
          this.flagTriggered = true;
          p.mode = 'flag_slide';
          p.x = fp.col * TILE + 1;
          p.vx = 0;
          p.vy = 0;
          p.flagBottomY = fp.bottomRow * TILE;
          // Higher grab = bigger bonus!
          const ratio = Math.max(0, Math.min(1, (p.flagBottomY - p.y) / ((fp.bottomRow - fp.topRow) * TILE)));
          const pts = ratio > 0.85 ? 5000 : ratio > 0.65 ? 2000 : ratio > 0.45 ? 800 : ratio > 0.25 ? 400 : 100;
          if (ratio > 0.92) {
            this.awardOneUp(p.x, p.y - 12);
          }
          this.addScore(pts, p.x, p.y, '#ffd23f');
          window.MarioNeon.audio.playFlagpole();
        }
      }
    }

    _updateEffects(dt) {
      for (const pc of this.popCoins) pc.update(dt);
      this.popCoins = this.popCoins.filter(pc => pc.life > 0);

      for (const pt of this.particles) pt.update(dt);
      this.particles = this.particles.filter(pt => pt.life > 0);

      for (const ft of this.floatingTexts) ft.update(dt);
      this.floatingTexts = this.floatingTexts.filter(ft => ft.life > 0);
    }
  }

  class Game {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.renderer = new window.MarioNeon.Renderer(this.canvas);

      this.state = 'title'; // 'title', 'intro', 'playing', 'paused', 'gameover', 'victory'
      this.selectedLevel = 0;
      this.currentLevelIdx = 0;
      this.score = 0;
      this.coins = 0;
      this.lives = 3;
      this.playerPower = 'small';
      this.highScore = this._loadHighScore();
      this.time = 0;
      this.introTimer = 0;
      this.lastFrame = 0;

      this.keys = { left: false, right: false, down: false, jump: false, run: false };
      this.jumpEdge = false;
      this.fireEdge = false;

      // Attract-mode title background world
      this.world = new World(this, window.MarioNeon.Levels.build(0), 'small');
      this.world.playerHidden = true;

      this._bindUI();
      this._bindInput();
      this._updateHighScoreDisplay();

      requestAnimationFrame((ts) => this._loop(ts));
    }

    _loadHighScore() {
      try {
        return parseInt(localStorage.getItem(HIGHSCORE_KEY) || '0', 10) || 0;
      } catch {
        return 0;
      }
    }

    _saveHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        try {
          localStorage.setItem(HIGHSCORE_KEY, String(this.highScore));
        } catch {}
        this._updateHighScoreDisplay();
      }
    }

    _updateHighScoreDisplay() {
      const el = document.getElementById('title-highscore');
      if (el) el.textContent = String(this.highScore).padStart(6, '0');
    }

    addScore(pts) {
      this.score += pts;
      this._saveHighScore();
    }

    addCoin() {
      this.coins++;
      if (this.coins >= 100) {
        this.coins -= 100;
        this.lives++;
        window.MarioNeon.audio.playOneUp();
      }
    }

    startNewGame(levelIdx) {
      window.MarioNeon.audio.init();
      this.currentLevelIdx = levelIdx !== undefined ? levelIdx : this.selectedLevel;
      this.score = 0;
      this.coins = 0;
      this.lives = 3;
      this.playerPower = 'small';
      this._hideOverlays();
      this._loadLevel(this.currentLevelIdx);
    }

    _loadLevel(idx) {
      this.currentLevelIdx = idx;
      const levelData = window.MarioNeon.Levels.build(idx);
      this.world = new World(this, levelData, this.playerPower);
      this.state = 'intro';
      this.introTimer = 1.65;
      window.MarioNeon.audio.stopMusic();
    }

    handleLifeLost() {
      this.lives--;
      this.playerPower = 'small';
      if (this.lives <= 0) {
        this._showEndScreen(false);
      } else {
        this._loadLevel(this.currentLevelIdx);
      }
    }

    advanceLevel() {
      this.playerPower = this.world.player.state;
      if (this.currentLevelIdx + 1 < window.MarioNeon.Levels.count) {
        this._loadLevel(this.currentLevelIdx + 1);
      } else {
        this._showEndScreen(true);
      }
    }

    _showEndScreen(victory) {
      this.state = victory ? 'victory' : 'gameover';
      window.MarioNeon.audio.stopMusic();
      this._saveHighScore();

      document.getElementById('end-title').textContent = victory ? 'QUEST COMPLETE!' : 'GAME OVER';
      document.getElementById('end-subtitle').textContent = victory
        ? 'You conquered all 3 worlds and toppled King Rex!'
        : 'Out of lives — ready for another run?';
      document.getElementById('end-score').textContent = String(this.score).padStart(6, '0');
      document.getElementById('end-coins').textContent = String(this.coins).padStart(2, '0');
      document.getElementById('end-best').textContent = String(this.highScore).padStart(6, '0');
      document.getElementById('overlay-end').classList.add('visible');
    }

    togglePause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        window.MarioNeon.audio.stopMusic();
        document.getElementById('overlay-pause').classList.add('visible');
      } else if (this.state === 'paused') {
        this.state = 'playing';
        document.getElementById('overlay-pause').classList.remove('visible');
        const track = this.world.player.starTimer > 0 ? 'starman' : this.world.level.music;
        window.MarioNeon.audio.startMusic(track, 1);
      }
    }

    returnToTitle() {
      this.state = 'title';
      window.MarioNeon.audio.stopMusic();
      this.world = new World(this, window.MarioNeon.Levels.build(0), 'small');
      this.world.playerHidden = true;
      this._hideOverlays();
      document.getElementById('overlay-title').classList.add('visible');
    }

    _hideOverlays() {
      document.getElementById('overlay-title').classList.remove('visible');
      document.getElementById('overlay-pause').classList.remove('visible');
      document.getElementById('overlay-end').classList.remove('visible');
    }

    _bindUI() {
      document.getElementById('btn-start').addEventListener('click', () => this.startNewGame(this.selectedLevel));

      document.querySelectorAll('.level-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedLevel = parseInt(btn.dataset.level, 10) || 0;
        });
      });

      document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
      document.getElementById('btn-restart-level').addEventListener('click', () => {
        this._hideOverlays();
        this._loadLevel(this.currentLevelIdx);
      });
      document.getElementById('btn-quit-title').addEventListener('click', () => this.returnToTitle());
      document.getElementById('btn-play-again').addEventListener('click', () => this.startNewGame(0));
      document.getElementById('btn-end-title').addEventListener('click', () => this.returnToTitle());

      const muteBtn = document.getElementById('btn-mute');
      muteBtn.addEventListener('click', () => {
        const muted = window.MarioNeon.audio.toggleMute();
        muteBtn.textContent = muted ? '🔇' : '🔊';
        muteBtn.classList.toggle('muted', muted);
      });

      const crtBtn = document.getElementById('btn-crt');
      const crtEl = document.getElementById('crt-overlay');
      crtBtn.addEventListener('click', () => {
        crtEl.classList.toggle('hidden');
      });

      document.getElementById('btn-pause').addEventListener('click', () => {
        if (this.state === 'playing' || this.state === 'paused') this.togglePause();
      });
    }

    _bindInput() {
      const setKey = (code, down) => {
        if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = down;
        if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = down;
        if (code === 'ArrowDown' || code === 'KeyS') this.keys.down = down;
        if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW' || code === 'KeyZ') {
          if (down && !this.keys.jump) this.jumpEdge = true;
          this.keys.jump = down;
        }
        if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX' || code === 'KeyJ') {
          if (down && !this.keys.run) this.fireEdge = true;
          this.keys.run = down;
        }
      };

      window.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if (e.code === 'KeyP' || e.code === 'Escape') {
          if (this.state === 'playing' || this.state === 'paused') this.togglePause();
          return;
        }
        if (e.code === 'KeyM') {
          const muted = window.MarioNeon.audio.toggleMute();
          const muteBtn = document.getElementById('btn-mute');
          muteBtn.textContent = muted ? '🔇' : '🔊';
          muteBtn.classList.toggle('muted', muted);
          return;
        }
        if (e.code === 'KeyC') {
          document.getElementById('crt-overlay').classList.toggle('hidden');
          return;
        }
        if (e.code === 'KeyR' && this.state === 'playing') {
          this._loadLevel(this.currentLevelIdx);
          return;
        }
        if (e.code === 'Enter' && this.state === 'title') {
          this.startNewGame(this.selectedLevel);
          return;
        }
        setKey(e.code, true);
      });

      window.addEventListener('keyup', (e) => setKey(e.code, false));

      window.addEventListener('blur', () => {
        this.keys = { left: false, right: false, down: false, jump: false, run: false };
      });

      // Touch buttons
      document.querySelectorAll('.touch-btn').forEach(btn => {
        const action = btn.dataset.key;
        const press = (ev) => {
          ev.preventDefault();
          btn.classList.add('active');
          if (action === 'jump' && !this.keys.jump) this.jumpEdge = true;
          if (action === 'run' && !this.keys.run) this.fireEdge = true;
          this.keys[action] = true;
        };
        const release = (ev) => {
          ev.preventDefault();
          btn.classList.remove('active');
          this.keys[action] = false;
        };
        btn.addEventListener('touchstart', press, { passive: false });
        btn.addEventListener('touchend', release, { passive: false });
        btn.addEventListener('touchcancel', release, { passive: false });
      });
    }

    _loop(ts) {
      if (!this.lastFrame) this.lastFrame = ts;
      const dt = Math.min(0.033, (ts - this.lastFrame) / 1000);
      this.lastFrame = ts;
      this.time += dt;

      if (this.state === 'title') {
        // Gentle attract-mode pan over World 1-1
        const maxPan = this.world.level.cols * TILE - VIEW_W;
        this.world.cameraX = (this.time * 28) % Math.max(1, maxPan - 200);
      } else if (this.state === 'intro') {
        this.introTimer -= dt;
        if (this.introTimer <= 0) {
          this.state = 'playing';
          window.MarioNeon.audio.startMusic(this.world.level.music, 1);
        }
      } else if (this.state === 'playing') {
        const input = {
          left: this.keys.left,
          right: this.keys.right,
          down: this.keys.down,
          jump: this.keys.jump,
          run: this.keys.run,
          jumpPressed: this.jumpEdge,
          firePressed: this.fireEdge
        };
        this.jumpEdge = false;
        this.fireEdge = false;
        this.world.update(dt, input, this.time);
      }

      this.renderer.render(this);
      requestAnimationFrame((t) => this._loop(t));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.MarioNeon.game = new Game();
  });
})();
