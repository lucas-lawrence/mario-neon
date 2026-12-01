(function () {
  window.MarioNeon = window.MarioNeon || {};

  const TILE = 16;
  const GRAVITY = 880;
  const MAX_FALL = 360;

  const SOLID_TILES = new Set(['G', 'B', 'M', '?', 'P', 'S', '1', 'U', 'H', 'p', 'q', 'r', 's', 'T']);

  function isSolid(ch) {
    return SOLID_TILES.has(ch);
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  const COMBO_SCORES = [100, 200, 400, 800, 1000, 2000, 4000, 8000];

  // --- FLOATING SCORE POPUP ---
  class FloatingText {
    constructor(x, y, text, color) {
      this.x = x;
      this.y = y;
      this.text = text;
      this.color = color || '#ffffff';
      this.life = 0.85;
      this.maxLife = 0.85;
    }
    update(dt) {
      this.y -= 28 * dt;
      this.life -= dt;
    }
  }

  // --- PARTICLE ---
  class Particle {
    constructor(x, y, vx, vy, color, size, life, gravity) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.size = size || 3;
      this.life = life || 0.4;
      this.maxLife = this.life;
      this.gravity = gravity !== undefined ? gravity : 360;
    }
    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy += this.gravity * dt;
      this.life -= dt;
    }
  }

  // --- POPPING COIN EFFECT FROM ? BLOCK ---
  class PopCoin {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.vy = -210;
      this.life = 0.45;
    }
    update(dt) {
      this.y += this.vy * dt;
      this.vy += 740 * dt;
      this.life -= dt;
    }
  }

  // --- MOVING PLATFORM ---
  class MovingPlatform {
    constructor(def) {
      this.baseX = def.x;
      this.baseY = def.y;
      this.x = def.x;
      this.y = def.y;
      this.prevX = def.x;
      this.prevY = def.y;
      this.w = def.w;
      this.h = def.h;
      this.axis = def.axis;
      this.range = def.range;
      this.speed = def.speed;
      this.phase = def.phase || 0;
    }
    update(time) {
      this.prevX = this.x;
      this.prevY = this.y;
      const offset = Math.sin(time * this.speed + this.phase) * this.range;
      if (this.axis === 'x') {
        this.x = this.baseX + offset;
      } else {
        this.y = this.baseY + offset;
      }
    }
    get dx() { return this.x - this.prevX; }
    get dy() { return this.y - this.prevY; }
  }

  // --- POWERUP ITEMS ---
  class Item {
    constructor(type, x, y) {
      this.type = type; // 'mushroom', 'oneup', 'flower', 'star'
      this.x = x;
      this.y = y;
      this.targetY = y - TILE;
      this.w = 14;
      this.h = 14;
      this.vx = type === 'flower' ? 0 : 62;
      this.vy = 0;
      this.emerging = true;
      this.alive = true;
      this.onGround = false;
    }

    update(dt, world) {
      if (!this.alive) return;
      if (this.emerging) {
        this.y -= 38 * dt;
        if (this.y <= this.targetY) {
          this.y = this.targetY;
          this.emerging = false;
          if (this.type === 'star') {
            this.vy = -190;
          }
        }
        return;
      }

      if (this.type === 'flower') return;

      this.vy = Math.min(MAX_FALL, this.vy + GRAVITY * dt);

      // Horizontal move
      this.x += this.vx * dt;
      if (this._collidesHorizontal(world)) {
        this.vx = -this.vx;
      }

      // Vertical move
      this.y += this.vy * dt;
      this.onGround = false;
      this._resolveVertical(world);

      if (this.type === 'star' && this.onGround) {
        this.vy = -245;
      }

      if (this.y > world.rows * TILE + 32) {
        this.alive = false;
      }
    }

    _collidesHorizontal(world) {
      const top = Math.floor((this.y + 1) / TILE);
      const bot = Math.floor((this.y + this.h - 1) / TILE);
      const col = this.vx > 0 ? Math.floor((this.x + this.w) / TILE) : Math.floor(this.x / TILE);
      for (let r = top; r <= bot; r++) {
        if (isSolid(world.getTile(col, r))) {
          if (this.vx > 0) this.x = col * TILE - this.w - 0.01;
          else this.x = (col + 1) * TILE + 0.01;
          return true;
        }
      }
      return false;
    }

    _resolveVertical(world) {
      const left = Math.floor((this.x + 1) / TILE);
      const right = Math.floor((this.x + this.w - 1) / TILE);
      if (this.vy >= 0) {
        const bot = Math.floor((this.y + this.h) / TILE);
        for (let c = left; c <= right; c++) {
          if (isSolid(world.getTile(c, bot))) {
            this.y = bot * TILE - this.h;
            this.vy = 0;
            this.onGround = true;
            return;
          }
        }
      } else {
        const top = Math.floor(this.y / TILE);
        for (let c = left; c <= right; c++) {
          if (isSolid(world.getTile(c, top))) {
            this.y = (top + 1) * TILE;
            this.vy = 0;
            return;
          }
        }
      }
    }
  }

  // --- PLAYER FIREBALL ---
  class Fireball {
    constructor(x, y, dir) {
      this.x = x;
      this.y = y;
      this.w = 8;
      this.h = 8;
      this.vx = dir * 230;
      this.vy = 40;
      this.alive = true;
      this.spin = 0;
    }
    update(dt, world) {
      if (!this.alive) return;
      this.spin += dt * 20;
      this.vy = Math.min(300, this.vy + 780 * dt);

      // Horizontal
      this.x += this.vx * dt;
      const col = this.vx > 0 ? Math.floor((this.x + this.w) / TILE) : Math.floor(this.x / TILE);
      const rowMid = Math.floor((this.y + this.h / 2) / TILE);
      if (isSolid(world.getTile(col, rowMid))) {
        this.explode(world);
        return;
      }

      // Vertical bounce
      this.y += this.vy * dt;
      const colMid = Math.floor((this.x + this.w / 2) / TILE);
      if (this.vy > 0) {
        const bot = Math.floor((this.y + this.h) / TILE);
        if (isSolid(world.getTile(colMid, bot))) {
          this.y = bot * TILE - this.h;
          this.vy = -195;
        }
      } else {
        const top = Math.floor(this.y / TILE);
        if (isSolid(world.getTile(colMid, top))) {
          this.explode(world);
          return;
        }
      }

      if (Math.abs(this.x - world.player.x) > 360 || this.y > world.rows * TILE + 24) {
        this.alive = false;
      }
    }
    explode(world) {
      this.alive = false;
      world.spawnBurst(this.x + 4, this.y + 4, ['#ffd23f', '#ff6b2b', '#ff3b5c'], 7);
    }
  }

  // --- BOSS FIRE BREATH ---
  class BossFire {
    constructor(x, y, dir) {
      this.x = x;
      this.y = y;
      this.w = 18;
      this.h = 8;
      this.vx = dir * 135;
      this.alive = true;
      this.t = 0;
    }
    update(dt, world) {
      this.t += dt;
      this.x += this.vx * dt;
      if (this.x < world.cameraX - 60 || this.x > world.cameraX + 580) {
        this.alive = false;
      }
    }
  }

  // --- ENEMY BASE & VARIANTS ---
  class Enemy {
    constructor(def) {
      this.type = def.type;
      this.variant = def.variant || 'green';
      this.x = def.col * TILE;
      this.y = (def.row || 0) * TILE;
      this.w = 14;
      this.h = 15;
      this.vx = -38;
      this.vy = 0;
      this.facingRight = false;
      this.alive = true;
      this.active = false;
      this.squished = false;
      this.squishTimer = 0;
      this.flipped = false;
      this.animTimer = Math.random() * 2;
      this.onGround = false;

      // Koopa shell state
      this.state = 'walk'; // 'walk', 'shell', 'sliding'
      this.shellTimer = 0;
      this.shellCombo = 0;

      // Piranha specific
      if (this.type === 'piranha') {
        this.x = def.col * TILE + 8; // centered on 2-tile pipe
        this.pipeTopY = def.pipeTopRow * TILE;
        this.hiddenY = this.pipeTopY + 4;
        this.shownY = this.pipeTopY - 16;
        this.y = this.hiddenY;
        this.w = 14;
        this.h = 16;
        this.phase = 'hidden';
        this.phaseTimer = 1.0 + Math.random();
        this.active = true;
      }
    }

    update(dt, world) {
      if (!this.alive) return;

      // Activate when entering right edge of camera + margin
      if (!this.active) {
        if (this.x < world.cameraX + 560) {
          this.active = true;
        } else {
          return;
        }
      }

      if (this.flipped) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vy += GRAVITY * dt;
        if (this.y > world.rows * TILE + 48) this.alive = false;
        return;
      }

      if (this.squished) {
        this.squishTimer -= dt;
        if (this.squishTimer <= 0) this.alive = false;
        return;
      }

      this.animTimer += dt;

      if (this.type === 'piranha') {
        this._updatePiranha(dt, world);
        return;
      }

      // Shell wake-up timer
      if (this.type === 'koopa' && this.state === 'shell') {
        this.shellTimer -= dt;
        if (this.shellTimer <= 0) {
          this.state = 'walk';
          this.vx = this.facingRight ? 40 : -40;
        }
      }

      // Gravity
      this.vy = Math.min(MAX_FALL, this.vy + GRAVITY * dt);

      // Horizontal move
      const prevX = this.x;
      this.x += this.vx * dt;
      if (this._resolveHorizontal(world)) {
        if (this.state === 'sliding') {
          window.MarioNeon.audio.playBump();
          world.spawnBurst(this.x + this.w / 2, this.y + this.h / 2, ['#ffd23f', '#ffffff'], 4);
        }
        this.vx = -this.vx;
        this.facingRight = this.vx > 0;
      }

      // Vertical move
      this.y += this.vy * dt;
      this.onGround = false;
      this._resolveVertical(world);

      // Red Koopa ledge turn-around!
      if (this.type === 'koopa' && this.variant === 'red' && this.state === 'walk' && this.onGround) {
        const probeX = this.vx > 0 ? this.x + this.w + 2 : this.x - 2;
        const probeCol = Math.floor(probeX / TILE);
        const belowRow = Math.floor((this.y + this.h + 2) / TILE);
        if (!isSolid(world.getTile(probeCol, belowRow))) {
          this.x = prevX;
          this.vx = -this.vx;
          this.facingRight = this.vx > 0;
        }
      }

      // Sliding shell bowls through other enemies!
      if (this.state === 'sliding') {
        for (const other of world.enemies) {
          if (other === this || !other.alive || other.squished || other.flipped || other.type === 'piranha') continue;
          if (aabb(this, other)) {
            other.flipKill(world, this.vx > 0 ? 1 : -1, this.shellCombo);
            this.shellCombo++;
          }
        }
      }

      if (this.y > world.rows * TILE + 40) {
        this.alive = false;
      }
    }

    _updatePiranha(dt, world) {
      const playerCenter = world.player.x + world.player.w / 2;
      const myCenter = this.x + this.w / 2;
      const playerNear = Math.abs(playerCenter - myCenter) < 26;

      this.phaseTimer -= dt;
      if (this.phase === 'hidden') {
        this.y = this.hiddenY;
        if (this.phaseTimer <= 0 && !playerNear) {
          this.phase = 'rising';
        }
      } else if (this.phase === 'rising') {
        this.y -= 28 * dt;
        if (this.y <= this.shownY) {
          this.y = this.shownY;
          this.phase = 'shown';
          this.phaseTimer = 1.4;
        }
      } else if (this.phase === 'shown') {
        if (this.phaseTimer <= 0) {
          this.phase = 'lowering';
        }
      } else if (this.phase === 'lowering') {
        this.y += 28 * dt;
        if (this.y >= this.hiddenY) {
          this.y = this.hiddenY;
          this.phase = 'hidden';
          this.phaseTimer = 1.5;
        }
      }
    }

    _resolveHorizontal(world) {
      if (this.vx === 0) return false;
      const top = Math.floor((this.y + 2) / TILE);
      const bot = Math.floor((this.y + this.h - 2) / TILE);
      const col = this.vx > 0 ? Math.floor((this.x + this.w) / TILE) : Math.floor(this.x / TILE);
      for (let r = top; r <= bot; r++) {
        if (isSolid(world.getTile(col, r))) {
          if (this.vx > 0) this.x = col * TILE - this.w - 0.01;
          else this.x = (col + 1) * TILE + 0.01;
          return true;
        }
      }
      return false;
    }

    _resolveVertical(world) {
      const left = Math.floor((this.x + 1) / TILE);
      const right = Math.floor((this.x + this.w - 1) / TILE);
      if (this.vy >= 0) {
        const bot = Math.floor((this.y + this.h) / TILE);
        for (let c = left; c <= right; c++) {
          if (isSolid(world.getTile(c, bot))) {
            this.y = bot * TILE - this.h;
            this.vy = 0;
            this.onGround = true;
            return;
          }
        }
      }
    }

    flipKill(world, dir, comboIdx) {
      this.flipped = true;
      this.vx = (dir || 1) * 55;
      this.vy = -195;
      const pts = COMBO_SCORES[Math.min(comboIdx || 0, COMBO_SCORES.length - 1)];
      if (comboIdx >= COMBO_SCORES.length) {
        world.awardOneUp(this.x, this.y);
      } else {
        world.addScore(pts, this.x, this.y);
      }
      window.MarioNeon.audio.playKick();
      world.spawnBurst(this.x + 7, this.y + 7, ['#ffd23f', '#ffffff', '#ff6b2b'], 6);
    }
  }

  // --- BOSS KING REX ---
  class BossRex {
    constructor(def) {
      this.x = def.x;
      this.y = def.y;
      this.w = 24;
      this.h = 24;
      this.minX = def.minX;
      this.maxX = def.maxX;
      this.bridgeStartCol = def.bridgeStartCol;
      this.bridgeEndCol = def.bridgeEndCol;
      this.bridgeRow = def.bridgeRow;
      this.axeX = def.axeX;
      this.axeY = def.axeY;
      this.hp = def.hp || 5;
      this.vx = -34;
      this.vy = 0;
      this.facingRight = false;
      this.onGround = false;
      this.alive = true;
      this.falling = false;
      this.axeTriggered = false;
      this.bridgeCollapseCol = def.bridgeEndCol;
      this.bridgeTimer = 0;
      this.fireTimer = 1.6;
      this.jumpTimer = 2.0;
      this.animTimer = 0;
      this.hurtFlash = 0;
    }

    update(dt, world) {
      if (!this.alive) return;
      this.animTimer += dt;
      if (this.hurtFlash > 0) this.hurtFlash -= dt;

      // Bridge collapse sequence!
      if (this.axeTriggered) {
        this.bridgeTimer -= dt;
        if (this.bridgeTimer <= 0 && this.bridgeCollapseCol >= this.bridgeStartCol) {
          world.level.grid[this.bridgeRow][this.bridgeCollapseCol] = '.';
          world.spawnBurst(this.bridgeCollapseCol * TILE + 8, this.bridgeRow * TILE + 4, ['#ffd23f', '#ff6b2b', '#c46b1f'], 6);
          window.MarioNeon.audio.playBossCollapse();
          world.shake = Math.max(world.shake, 4);
          this.bridgeCollapseCol--;
          this.bridgeTimer = 0.065;
          if (this.bridgeCollapseCol < this.bridgeStartCol) {
            this.falling = true;
            this.vy = -40;
          }
        }
        if (this.falling) {
          this.vy += GRAVITY * dt;
          this.y += this.vy * dt;
          if (this.y > world.rows * TILE + 32) {
            this.alive = false;
            world.onBossDefeated();
          }
        }
        return;
      }

      if (this.falling) {
        this.vy += GRAVITY * dt;
        this.y += this.vy * dt;
        if (this.y > world.rows * TILE + 32) {
          this.alive = false;
        }
        return;
      }

      // Only act once player is approaching boss arena
      if (world.player.x < this.minX - 200) return;

      this.facingRight = world.player.x > this.x + this.w / 2;

      // Patrol bridge
      this.x += this.vx * dt;
      if (this.x < this.minX) {
        this.x = this.minX;
        this.vx = Math.abs(this.vx);
      } else if (this.x > this.maxX) {
        this.x = this.maxX;
        this.vx = -Math.abs(this.vx);
      }

      // Periodic jumps
      this.jumpTimer -= dt;
      if (this.jumpTimer <= 0 && this.onGround) {
        this.vy = -245;
        this.onGround = false;
        this.jumpTimer = 2.0 + Math.random() * 1.4;
      }

      // Periodic fire breath
      this.fireTimer -= dt;
      if (this.fireTimer <= 0) {
        const dir = this.facingRight ? 1 : -1;
        const fx = dir > 0 ? this.x + this.w : this.x - 16;
        const fy = this.y + 8 + (Math.random() < 0.4 ? -10 : 4);
        world.bossFires.push(new BossFire(fx, fy, dir));
        window.MarioNeon.audio.playFireball();
        this.fireTimer = 1.65 + Math.random() * 1.1;
      }

      // Gravity & bridge collision
      this.vy = Math.min(MAX_FALL, this.vy + GRAVITY * 0.72 * dt);
      this.y += this.vy * dt;
      this.onGround = false;
      const bot = Math.floor((this.y + this.h) / TILE);
      const left = Math.floor((this.x + 4) / TILE);
      const right = Math.floor((this.x + this.w - 4) / TILE);
      for (let c = left; c <= right; c++) {
        if (isSolid(world.getTile(c, bot))) {
          this.y = bot * TILE - this.h;
          this.vy = 0;
          this.onGround = true;
          break;
        }
      }
    }

    hitByFireball(world) {
      if (this.falling || this.axeTriggered) return;
      this.hp--;
      this.hurtFlash = 0.25;
      window.MarioNeon.audio.playBump();
      world.spawnBurst(this.x + 12, this.y + 12, ['#ff6b2b', '#ffd23f', '#ffffff'], 8);
      if (this.hp <= 0) {
        this.falling = true;
        this.vy = -210;
        world.addScore(5000, this.x, this.y);
        window.MarioNeon.audio.playBossCollapse();
      }
    }
  }

  // --- PLAYER ---
  class Player {
    constructor(x, y, powerState) {
      this.x = x;
      this.y = y;
      this.w = 12;
      this.state = powerState || 'small'; // 'small', 'super', 'fire'
      this.h = this.isBig ? 22 : 14;
      this.vx = 0;
      this.vy = 0;
      this.facingRight = true;
      this.onGround = false;
      this.ducking = false;
      this.skidding = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.jumpHeld = false;
      this.invulnTimer = 0;
      this.starTimer = 0;
      this.fireCooldown = 0;
      this.runAnim = 0;
      this.stompCombo = 0;
      this.dead = false;
      this.deadTimer = 0;
      this.growTimer = 0;
      this.skidSfxTimer = 0;

      // Special scripted states: 'play', 'pipe_in', 'pipe_out', 'flag_slide', 'stage_walk', 'boss_victory'
      this.mode = 'play';
      this.modeTimer = 0;
      this.warpData = null;
      this.flagX = 0;
      this.flagBottomY = 0;
    }

    get isBig() {
      return this.state === 'super' || this.state === 'fire';
    }

    setPower(newState) {
      const wasBig = this.isBig;
      this.state = newState;
      const nowBig = this.isBig;
      if (!wasBig && nowBig) {
        this.y -= 8;
        this.h = 22;
        this.growTimer = 0.45;
      } else if (wasBig && !nowBig) {
        this.y += 8;
        this.h = 14;
        this.invulnTimer = 2.0;
      }
    }

    update(dt, input, world) {
      if (this.invulnTimer > 0) this.invulnTimer -= dt;
      if (this.fireCooldown > 0) this.fireCooldown -= dt;
      if (this.growTimer > 0) this.growTimer -= dt;
      if (this.skidSfxTimer > 0) this.skidSfxTimer -= dt;

      if (this.starTimer > 0) {
        this.starTimer -= dt;
        if (this.starTimer <= 0) {
          this.starTimer = 0;
          if (!world.stageClearing) {
            window.MarioNeon.audio.startMusic(world.level.music, 1);
          }
        }
      }

      if (this.dead) {
        this.deadTimer += dt;
        if (this.deadTimer > 0.35) {
          this.y += this.vy * dt;
          this.vy += 680 * dt;
        }
        return;
      }

      if (this.mode === 'pipe_in') {
        this.y += 42 * dt;
        this.modeTimer -= dt;
        if (this.modeTimer <= 0) {
          world.completeWarp(this.warpData);
        }
        return;
      }

      if (this.mode === 'pipe_out') {
        this.y -= 42 * dt;
        this.modeTimer -= dt;
        if (this.modeTimer <= 0) {
          this.mode = 'play';
        }
        return;
      }

      if (this.mode === 'flag_slide') {
        this.vx = 0;
        this.y += 115 * dt;
        world.flagY = Math.min(this.flagBottomY - 12, world.flagY + 125 * dt);
        if (this.y + this.h >= this.flagBottomY) {
          this.y = this.flagBottomY - this.h;
          this.mode = 'stage_walk';
          this.facingRight = true;
          window.MarioNeon.audio.playStageClear();
        }
        return;
      }

      if (this.mode === 'stage_walk') {
        this.vx = 68;
        this.facingRight = true;
        this.runAnim += dt * 9;
        this._moveAndCollide(dt, world);
        const castleDoorX = world.level.castleCol * TILE + 24;
        if (this.x >= castleDoorX) {
          this.vx = 0;
          world.finishStageWalk();
        }
        return;
      }

      if (this.mode === 'boss_victory') {
        this.vx = 0;
        this.vy = Math.min(MAX_FALL, this.vy + GRAVITY * dt);
        this._moveAndCollide(dt, world);
        return;
      }

      // --- NORMAL PLAYABLE PHYSICS ---
      const running = input.run;
      const maxSpeed = running ? 168 : 112;
      const accel = this.onGround ? (running ? 520 : 390) : 280;
      const friction = this.onGround ? 440 : 75;

      this.ducking = this.isBig && this.onGround && input.down;
      this.skidding = false;

      let moveDir = 0;
      if (!this.ducking) {
        if (input.left) moveDir -= 1;
        if (input.right) moveDir += 1;
      }

      if (moveDir !== 0) {
        const reversing = this.vx !== 0 && Math.sign(this.vx) !== moveDir;
        if (reversing && this.onGround && Math.abs(this.vx) > 55) {
          this.skidding = true;
          this.vx += moveDir * accel * 2.1 * dt;
          if (this.skidSfxTimer <= 0) {
            window.MarioNeon.audio.playSkid();
            world.spawnDust(this.x + this.w / 2, this.y + this.h, -moveDir);
            this.skidSfxTimer = 0.14;
          }
        } else {
          this.vx += moveDir * accel * dt;
        }
        this.facingRight = moveDir > 0;
      } else {
        if (Math.abs(this.vx) <= friction * dt) {
          this.vx = 0;
        } else {
          this.vx -= Math.sign(this.vx) * friction * dt;
        }
      }

      if (Math.abs(this.vx) > maxSpeed) {
        this.vx = Math.sign(this.vx) * maxSpeed;
      }

      // Coyote & Jump Buffer
      if (this.onGround) {
        this.coyoteTimer = 0.09;
        this.stompCombo = 0;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      if (input.jumpPressed) {
        this.jumpBuffer = 0.11;
      } else {
        this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      }

      if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
        const speedBonus = Math.abs(this.vx) / 168 * 32;
        this.vy = -(308 + speedBonus);
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        this.jumpHeld = true;
        window.MarioNeon.audio.playJump(this.isBig);
        world.spawnDust(this.x + this.w / 2, this.y + this.h, 0);
      }

      // Variable jump height (release jump early -> cut upward velocity)
      if (!input.jump && this.jumpHeld && this.vy < -115) {
        this.vy *= 0.56;
        this.jumpHeld = false;
      }

      // Throw fireball!
      if (input.firePressed && this.state === 'fire' && this.fireCooldown <= 0) {
        const activeFireballs = world.fireballs.filter(f => f.alive).length;
        if (activeFireballs < 2) {
          const dir = this.facingRight ? 1 : -1;
          const fx = dir > 0 ? this.x + this.w : this.x - 8;
          const fy = this.y + 6;
          world.fireballs.push(new Fireball(fx, fy, dir));
          window.MarioNeon.audio.playFireball();
          this.fireCooldown = 0.18;
        }
      }

      // Gravity (slightly lighter while holding jump near apex for authentic SMB float!)
      const gravMult = (input.jump && this.vy < 0) ? 0.82 : 1.15;
      this.vy = Math.min(MAX_FALL, this.vy + GRAVITY * gravMult * dt);

      this._moveAndCollide(dt, world);

      // Run animation speed proportional to velocity
      if (this.onGround && Math.abs(this.vx) > 8) {
        this.runAnim += dt * (4.5 + Math.abs(this.vx) * 0.065);
      } else {
        this.runAnim = 0;
      }

      // Check warp pipe entry (pressing down on top of a warp pipe)
      if (this.onGround && input.down && world.level.warps) {
        for (const warp of world.level.warps) {
          const pipeLeft = warp.enterCol * TILE;
          const pipeRight = (warp.enterCol + 2) * TILE;
          const pipeTopY = warp.enterRow * TILE;
          const centerX = this.x + this.w / 2;
          if (centerX > pipeLeft + 3 && centerX < pipeRight - 3 && Math.abs((this.y + this.h) - pipeTopY) < 3) {
            this.mode = 'pipe_in';
            this.modeTimer = 0.55;
            this.warpData = warp;
            this.vx = 0;
            this.vy = 0;
            window.MarioNeon.audio.playPipe();
            return;
          }
        }
      }

      // Check lava tiles
      const feetRow = Math.floor((this.y + this.h - 2) / TILE);
      const midCol = Math.floor((this.x + this.w / 2) / TILE);
      if (world.getTile(midCol, feetRow) === 'L') {
        this.die(world);
        return;
      }

      // Fall into pit
      if (this.y > world.rows * TILE + 24) {
        this.die(world);
        return;
      }

      // Clamp left edge of level
      if (this.x < 0) {
        this.x = 0;
        if (this.vx < 0) this.vx = 0;
      }
      const maxX = world.level.cols * TILE - this.w;
      if (this.x > maxX) {
        this.x = maxX;
        if (this.vx > 0) this.vx = 0;
      }
    }

    _moveAndCollide(dt, world) {
      // Carry on moving platform first
      for (const p of world.platforms) {
        if (
          this.onGround &&
          this.x + this.w > p.x &&
          this.x < p.x + p.w &&
          Math.abs((this.y + this.h) - p.prevY) <= 3
        ) {
          this.x += p.dx;
          this.y += p.dy;
        }
      }

      // Horizontal step
      this.x += this.vx * dt;
      const topRow = Math.floor((this.y + 2) / TILE);
      const botRow = Math.floor((this.y + this.h - 2) / TILE);
      if (this.vx > 0) {
        const rightCol = Math.floor((this.x + this.w) / TILE);
        for (let r = topRow; r <= botRow; r++) {
          if (isSolid(world.getTile(rightCol, r))) {
            this.x = rightCol * TILE - this.w - 0.01;
            this.vx = 0;
            break;
          }
        }
      } else if (this.vx < 0) {
        const leftCol = Math.floor(this.x / TILE);
        for (let r = topRow; r <= botRow; r++) {
          if (isSolid(world.getTile(leftCol, r))) {
            this.x = (leftCol + 1) * TILE + 0.01;
            this.vx = 0;
            break;
          }
        }
      }

      // Vertical step
      const prevBottom = this.y + this.h;
      this.y += this.vy * dt;
      this.onGround = false;

      const leftCol = Math.floor((this.x + 1) / TILE);
      const rightCol = Math.floor((this.x + this.w - 1) / TILE);

      if (this.vy >= 0) {
        // Check moving platforms (one-way solid from top)
        for (const p of world.platforms) {
          if (
            this.x + this.w > p.x + 1 &&
            this.x < p.x + p.w - 1 &&
            prevBottom <= p.y + 5 &&
            this.y + this.h >= p.y
          ) {
            this.y = p.y - this.h;
            this.vy = 0;
            this.onGround = true;
            return;
          }
        }

        const bot = Math.floor((this.y + this.h) / TILE);
        for (let c = leftCol; c <= rightCol; c++) {
          if (isSolid(world.getTile(c, bot))) {
            this.y = bot * TILE - this.h;
            this.vy = 0;
            this.onGround = true;
            return;
          }
        }
      } else {
        // Upward head collision + corner correction!
        const top = Math.floor(this.y / TILE);
        const leftSolid = isSolid(world.getTile(leftCol, top));
        const rightSolid = isSolid(world.getTile(rightCol, top));

        if (leftSolid || rightSolid) {
          // Gentle corner nudge if barely clipping a single tile edge
          if (leftSolid && !rightSolid && (this.x + 1) > (leftCol + 1) * TILE - 4.5) {
            this.x = (leftCol + 1) * TILE + 0.1;
            return;
          }
          if (rightSolid && !leftSolid && (this.x + this.w - 1) < rightCol * TILE + 4.5) {
            this.x = rightCol * TILE - this.w - 0.1;
            return;
          }

          this.y = (top + 1) * TILE + 0.01;
          this.vy = 20;
          // Hit the tile closest to player center!
          const centerCol = Math.floor((this.x + this.w / 2) / TILE);
          const hitCol = isSolid(world.getTile(centerCol, top)) ? centerCol : (leftSolid ? leftCol : rightCol);
          world.hitBlock(hitCol, top, this.isBig);
        }
      }
    }

    hurt(world) {
      if (this.invulnTimer > 0 || this.starTimer > 0 || this.dead || this.mode !== 'play') return;
      if (this.isBig) {
        this.setPower('small');
        window.MarioNeon.audio.playShrink();
        world.shake = 5;
      } else {
        this.die(world);
      }
    }

    die(world) {
      if (this.dead) return;
      this.dead = true;
      this.deadTimer = 0;
      this.vx = 0;
      this.vy = -260;
      window.MarioNeon.audio.playDie();
      world.onPlayerDied();
    }
  }

  window.MarioNeon.Entities = {
    isSolid,
    aabb,
    COMBO_SCORES,
    FloatingText,
    Particle,
    PopCoin,
    MovingPlatform,
    Item,
    Fireball,
    BossFire,
    Enemy,
    BossRex,
    Player
  };
})();
