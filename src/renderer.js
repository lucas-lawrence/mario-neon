(function () {
  window.MarioNeon = window.MarioNeon || {};

  const TILE = 16;
  const VIEW_W = 512;
  const VIEW_H = 288;

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
    }

    render(game) {
      const ctx = this.ctx;
      const world = game.world;
      const level = world.level;
      const time = game.time;
      const theme = level.theme;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Subtle screen shake
      if (world.shake > 0.1) {
        const sx = (Math.random() - 0.5) * world.shake * 2;
        const sy = (Math.random() - 0.5) * world.shake * 2;
        ctx.translate(Math.round(sx), Math.round(sy));
      }

      // 1. Background & Parallax Scenery
      this._drawBackground(ctx, theme, world.cameraX, time);

      // 2. World Space
      ctx.save();
      const camX = Math.round(world.cameraX);
      ctx.translate(-camX, 0);

      // Draw Piranha plants BEHIND pipes!
      for (const e of world.enemies) {
        if (e.alive && e.type === 'piranha') {
          this._drawPiranha(ctx, e, time);
        }
      }

      // Draw Player behind pipe when warping in/out
      const playerBehindPipe = world.player.mode === 'pipe_in' || world.player.mode === 'pipe_out';
      if (playerBehindPipe) {
        this._drawPlayer(ctx, world.player, time);
      }

      // Draw Castle behind flagpole/player
      if (level.castleCol) {
        this._drawCastle(ctx, level.castleCol * TILE, 16 * TILE, time);
      }

      // Draw Flagpole
      if (level.flagpole) {
        this._drawFlagpole(ctx, level.flagpole, world.flagY);
      }

      // Draw visible tilemap
      const startCol = Math.max(0, Math.floor(camX / TILE) - 1);
      const endCol = Math.min(level.cols - 1, Math.ceil((camX + VIEW_W) / TILE) + 1);
      for (let r = 0; r < level.grid.length; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const ch = level.grid[r][c];
          if (ch === '.') continue;
          let bumpOffset = 0;
          const bKey = c + ',' + r;
          if (world.bumpedBlocks.has(bKey)) {
            const t = world.bumpedBlocks.get(bKey);
            bumpOffset = -Math.sin(t * Math.PI) * 6;
          }
          window.MarioNeon.Sprites.drawTile(ctx, ch, c * TILE, Math.round(r * TILE + bumpOffset), theme, time);
        }
      }

      // Warp pipe shimmer indicator
      if (level.warps) {
        for (const w of level.warps) {
          const px = (w.enterCol + 1) * TILE;
          const py = w.enterRow * TILE - 12 + Math.sin(time * 6) * 2;
          if (Math.abs(world.player.x - px) < 70) {
            ctx.fillStyle = '#2cf6ff';
            ctx.fillRect(px - 3, py, 6, 2);
            ctx.fillRect(px - 2, py + 2, 4, 2);
            ctx.fillRect(px - 1, py + 4, 2, 2);
          }
        }
      }

      // Draw Moving Platforms
      for (const p of world.platforms) {
        this._drawPlatform(ctx, p, theme);
      }

      // Draw Coins
      for (const c of world.coins) {
        if (c.collected) continue;
        if (c.x < camX - 20 || c.x > camX + VIEW_W + 20) continue;
        window.MarioNeon.Sprites.drawCoin(ctx, c.x, c.y, time + c.x * 0.01);
      }

      // Draw Pop Coins
      for (const pc of world.popCoins) {
        window.MarioNeon.Sprites.drawCoin(ctx, pc.x, pc.y, time * 2);
      }

      // Draw Items
      for (const item of world.items) {
        if (!item.alive) continue;
        const spr = window.MarioNeon.Sprites.getItem(item.type);
        if (spr) {
          if (item.type === 'star') {
            ctx.save();
            ctx.globalAlpha = 0.35;
            ctx.fillStyle = '#ffd23f';
            ctx.beginPath();
            ctx.arc(item.x + 7, item.y + 7, 10 + Math.sin(time * 16) * 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.drawImage(spr, Math.round(item.x - 1), Math.round(item.y - 2));
        }
      }

      // Draw Lava Fireballs (Podoboos)
      for (const lf of world.lavaFireballs) {
        this._drawLavaFireball(ctx, lf, time);
      }

      // Draw Rotating Fire Bars
      for (const fb of world.fireBars) {
        this._drawFireBar(ctx, fb, time);
      }

      // Draw Boss & Glowing Axe
      if (world.boss) {
        if (!world.boss.axeTriggered) {
          const axeSpr = window.MarioNeon.Sprites.getItem('axe');
          const bob = Math.sin(time * 7) * 2;
          // Neon cyan aura behind axe
          ctx.save();
          ctx.fillStyle = 'rgba(44, 246, 255, 0.25)';
          ctx.beginPath();
          ctx.arc(world.boss.axeX + 8, world.boss.axeY + 8 + bob, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.drawImage(axeSpr, Math.round(world.boss.axeX), Math.round(world.boss.axeY + bob));
        }
        if (world.boss.alive) {
          this._drawBoss(ctx, world.boss);
        }
      }

      // Draw Boss Fire Breath
      for (const bf of world.bossFires) {
        if (!bf.alive) continue;
        this._drawBossFire(ctx, bf, time);
      }

      // Draw Enemies (non-piranha)
      for (const e of world.enemies) {
        if (!e.alive || e.type === 'piranha') continue;
        if (e.x < camX - 32 || e.x > camX + VIEW_W + 32) continue;
        this._drawEnemy(ctx, e);
      }

      // Draw Player Fireballs
      for (const f of world.fireballs) {
        if (!f.alive) continue;
        this._drawFireball(ctx, f);
      }

      // Draw Player (normal z-order)
      if (!playerBehindPipe && !world.playerHidden) {
        this._drawPlayer(ctx, world.player, time);
      }

      // Draw Particles
      for (const p of world.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        ctx.restore();
      }

      // Draw Floating Score Texts
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.textAlign = 'center';
      for (const ft of world.floatingTexts) {
        ctx.fillStyle = '#090c18';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      }

      ctx.restore(); // end world space

      // 3. HUD (always visible when not on title screen)
      if (game.state !== 'title') {
        this._drawHUD(ctx, game);
      }

      // 4. Stage Intro Card Banner
      if (game.state === 'intro') {
        this._drawStageIntro(ctx, game);
      }

      ctx.restore();
    }

    _drawBackground(ctx, theme, camX, time) {
      if (theme === 'overworld') {
        // Vibrant sky gradient
        const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        grad.addColorStop(0, '#3a8cff');
        grad.addColorStop(0.65, '#6ec5ff');
        grad.addColorStop(1, '#b6e8ff');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);

        // Distant sunlit clouds (parallax 0.2)
        const cloudScroll = camX * 0.2;
        for (let i = -1; i < 9; i++) {
          const cx = ((i * 110 - cloudScroll) % (VIEW_W + 180) + (VIEW_W + 180)) % (VIEW_W + 180) - 60;
          const cy = 38 + (i % 3) * 26;
          this._drawCloud(ctx, Math.round(cx), cy, i % 2 === 0 ? 1.15 : 0.85);
        }

        // Far hills (parallax 0.35)
        const hillScroll = camX * 0.35;
        for (let i = -1; i < 6; i++) {
          const hx = ((i * 170 - hillScroll) % (VIEW_W + 240) + (VIEW_W + 240)) % (VIEW_W + 240) - 100;
          const h = i % 2 === 0 ? 64 : 42;
          this._drawHill(ctx, Math.round(hx), 256, 110, h, '#2ab866', '#53e38d');
        }

        // Foreground bushes (parallax 0.65)
        const bushScroll = camX * 0.65;
        for (let i = -1; i < 8; i++) {
          const bx = ((i * 128 - bushScroll) % (VIEW_W + 180) + (VIEW_W + 180)) % (VIEW_W + 180) - 60;
          this._drawBush(ctx, Math.round(bx), 256);
        }
      } else if (theme === 'cavern') {
        const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        grad.addColorStop(0, '#070b1a');
        grad.addColorStop(0.5, '#0e1733');
        grad.addColorStop(1, '#122447');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);

        // Distant neon crystal silhouettes (parallax 0.25)
        const scroll = camX * 0.25;
        for (let i = 0; i < 12; i++) {
          const cx = ((i * 86 - scroll) % (VIEW_W + 120) + (VIEW_W + 120)) % (VIEW_W + 120) - 40;
          const h = 36 + (i * 19) % 44;
          const color = i % 2 === 0 ? 'rgba(44, 246, 255, 0.16)' : 'rgba(176, 92, 255, 0.16)';
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(cx, 256);
          ctx.lineTo(cx + 12, 256 - h);
          ctx.lineTo(cx + 24, 256);
          ctx.closePath();
          ctx.fill();
        }

        // Glowing floating cavern spores
        for (let i = 0; i < 20; i++) {
          const mx = ((i * 53 - camX * 0.4 + Math.sin(time + i) * 14) % VIEW_W + VIEW_W) % VIEW_W;
          const my = 48 + ((i * 37 + Math.cos(time * 0.8 + i) * 12) % 190);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(44, 246, 255, 0.55)' : 'rgba(255, 210, 63, 0.45)';
          ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
        }
      } else {
        // Fortress twilight volcanic backdrop
        const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
        grad.addColorStop(0, '#130b1c');
        grad.addColorStop(0.6, '#241126');
        grad.addColorStop(1, '#4d141c');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);

        // Stone fortress arches (parallax 0.3)
        const scroll = camX * 0.3;
        for (let i = -1; i < 8; i++) {
          const ax = ((i * 96 - scroll) % (VIEW_W + 160) + (VIEW_W + 160)) % (VIEW_W + 160) - 48;
          ctx.fillStyle = 'rgba(20, 12, 30, 0.55)';
          ctx.fillRect(Math.round(ax), 68, 22, 180);
          ctx.fillStyle = 'rgba(255, 110, 48, 0.14)';
          ctx.fillRect(Math.round(ax + 34), 96, 24, 38);
        }

        // Drifting glowing embers
        for (let i = 0; i < 18; i++) {
          const ex = ((i * 47 - camX * 0.35 + Math.sin(time * 2 + i) * 8) % VIEW_W + VIEW_W) % VIEW_W;
          const ey = ((270 - (time * (22 + (i % 4) * 8) + i * 31)) % 240 + 240) % 240 + 28;
          ctx.fillStyle = i % 3 === 0 ? '#ffd23f' : '#ff5e2b';
          ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
        }
      }
    }

    _drawCloud(ctx, x, y, scale) {
      const s = scale || 1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillRect(x, y + 6 * s, 40 * s, 12 * s);
      ctx.fillRect(x + 6 * s, y, 26 * s, 10 * s);
      ctx.fillRect(x + 12 * s, y - 4 * s, 14 * s, 6 * s);
      ctx.fillStyle = '#c8e9ff';
      ctx.fillRect(x + 2 * s, y + 16 * s, 36 * s, 3 * s);
    }

    _drawHill(ctx, x, baseY, w, h, mainColor, hiColor) {
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + w / 2, baseY - h * 1.85, x + w, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hiColor;
      ctx.fillRect(Math.round(x + w * 0.38), Math.round(baseY - h * 0.65), 6, 3);
      ctx.fillRect(Math.round(x + w * 0.56), Math.round(baseY - h * 0.42), 6, 3);
    }

    _drawBush(ctx, x, baseY) {
      ctx.fillStyle = '#1ca854';
      ctx.fillRect(x, baseY - 12, 42, 12);
      ctx.fillRect(x + 6, baseY - 18, 30, 8);
      ctx.fillRect(x + 14, baseY - 22, 14, 6);
      ctx.fillStyle = '#5ef295';
      ctx.fillRect(x + 10, baseY - 16, 6, 3);
      ctx.fillRect(x + 24, baseY - 14, 6, 3);
    }

    _drawPlatform(ctx, p, theme) {
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      ctx.fillStyle = theme === 'fortress' ? '#ff6b2b' : '#2cf6ff';
      ctx.fillRect(x, y, p.w, p.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, y + 1, p.w - 4, 2);
      ctx.fillStyle = '#121829';
      ctx.fillRect(x, y + p.h - 2, p.w, 2);
      for (let i = 6; i < p.w - 4; i += 10) {
        ctx.fillStyle = '#121829';
        ctx.fillRect(x + i, y + 3, 3, 2);
      }
    }

    _drawFlagpole(ctx, fp, flagY) {
      const px = fp.col * TILE + 7;
      const topY = fp.topRow * TILE;
      const botY = fp.bottomRow * TILE;

      // Pole shaft
      ctx.fillStyle = '#d4e2f7';
      ctx.fillRect(px, topY, 3, botY - topY);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px, topY, 1, botY - topY);

      // Glowing golden orb on top
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(px - 3, topY - 6, 9, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - 2, topY - 5, 3, 3);

      // Pennant flag
      const fy = Math.round(flagY);
      ctx.fillStyle = '#2cf6ff';
      ctx.beginPath();
      ctx.moveTo(px, fy);
      ctx.lineTo(px - 18, fy + 7);
      ctx.lineTo(px, fy + 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - 8, fy + 6, 4, 2);
    }

    _drawCastle(ctx, x, groundY, time) {
      const w = 64;
      const h = 68;
      const topY = groundY - h;

      // Main brick fortress body
      ctx.fillStyle = '#a84a28';
      ctx.fillRect(x, topY + 18, w, h - 18);
      ctx.fillStyle = '#c45e35';
      ctx.fillRect(x + 12, topY, w - 24, 24);

      // Crenellations
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = '#c45e35';
        ctx.fillRect(x + i * 16 + 2, topY + 10, 10, 8);
      }
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#e07a4c';
        ctx.fillRect(x + 14 + i * 14, topY - 6, 8, 6);
      }

      // Brick lines
      ctx.fillStyle = '#5e2310';
      for (let y = topY + 24; y < groundY; y += 8) {
        ctx.fillRect(x, y, w, 1);
      }

      // Dark arched doorway
      ctx.fillStyle = '#121524';
      ctx.fillRect(x + 22, groundY - 26, 20, 26);
      ctx.fillRect(x + 25, groundY - 30, 14, 5);

      // Glowing windows
      const glow = Math.sin(time * 4) > 0 ? '#ffd23f' : '#ffe885';
      ctx.fillStyle = glow;
      ctx.fillRect(x + 10, topY + 26, 6, 10);
      ctx.fillRect(x + w - 16, topY + 26, 6, 10);
      ctx.fillRect(x + 28, topY + 8, 8, 8);
    }

    _drawPlayer(ctx, p, time) {
      // Flicker during post-damage invulnerability
      if (p.invulnTimer > 0 && Math.floor(time * 24) % 2 === 0) return;

      let pose = 'idle';
      if (p.dead) {
        pose = 'die';
      } else if (p.ducking) {
        pose = 'duck';
      } else if (!p.onGround && p.mode === 'play') {
        pose = 'jump';
      } else if (p.skidding) {
        pose = 'skid';
      } else if (Math.abs(p.vx) > 8) {
        const f = Math.floor(p.runAnim) % 3;
        pose = f === 0 ? 'run1' : f === 1 ? 'run2' : 'idle';
      }

      // Grow flicker transition
      let drawState = p.state;
      if (p.growTimer > 0 && Math.floor(time * 22) % 2 === 0) {
        drawState = 'small';
      }

      const spr = window.MarioNeon.Sprites.getHero(drawState, pose, p.facingRight, p.starTimer);
      const drawX = Math.round(p.x - (spr.width - p.w) / 2);
      const drawY = Math.round(p.y + p.h - spr.height);

      if (p.starTimer > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 210, 63, 0.22)';
        ctx.beginPath();
        ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.drawImage(spr, drawX, drawY);
    }

    _drawEnemy(ctx, e) {
      let spr = null;
      if (e.type === 'shroomba') {
        const frame = e.squished ? 'squish' : (Math.floor(e.animTimer * 6) % 2 === 0 ? 'walk1' : 'walk2');
        spr = window.MarioNeon.Sprites.getShroomba(frame);
      } else if (e.type === 'koopa') {
        const frame = (e.state === 'shell' || e.state === 'sliding')
          ? 'shell'
          : (Math.floor(e.animTimer * 6) % 2 === 0 ? 'walk1' : 'walk2');
        spr = window.MarioNeon.Sprites.getKoopa(e.variant, frame, e.facingRight);
      }
      if (!spr) return;

      const drawX = Math.round(e.x - (spr.width - e.w) / 2);
      const drawY = Math.round(e.y + e.h - spr.height);

      if (e.flipped) {
        ctx.save();
        ctx.translate(drawX + spr.width / 2, drawY + spr.height / 2);
        ctx.scale(1, -1);
        ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
        ctx.restore();
      } else {
        ctx.drawImage(spr, drawX, drawY);
      }
    }

    _drawPiranha(ctx, e, time) {
      const open = Math.floor(time * 5) % 2 === 0;
      const spr = window.MarioNeon.Sprites.getPiranha(open);
      ctx.drawImage(spr, Math.round(e.x - 1), Math.round(e.y));
    }

    _drawBoss(ctx, boss) {
      const frame = Math.floor(boss.animTimer * 5) % 2 === 0 ? 'walk1' : 'walk2';
      const spr = window.MarioNeon.Sprites.getBoss(frame, boss.facingRight);
      ctx.save();
      if (boss.hurtFlash > 0 && Math.floor(boss.hurtFlash * 30) % 2 === 0) {
        ctx.filter = 'brightness(2.5)';
      }
      ctx.drawImage(spr, Math.round(boss.x), Math.round(boss.y));
      ctx.restore();

      // Boss HP bar above arena when nearby
      if (!boss.falling && !boss.axeTriggered) {
        const bx = Math.round(boss.x + 2);
        const by = Math.round(boss.y - 7);
        ctx.fillStyle = '#121524';
        ctx.fillRect(bx, by, 20, 4);
        ctx.fillStyle = '#ff3b5c';
        ctx.fillRect(bx + 1, by + 1, Math.max(0, Math.round((boss.hp / 5) * 18)), 2);
      }
    }

    _drawFireball(ctx, f) {
      const cx = Math.round(f.x + 4);
      const cy = Math.round(f.y + 4);
      ctx.fillStyle = '#ff3b5c';
      ctx.fillRect(cx - 4, cy - 4, 8, 8);
      ctx.fillStyle = '#ff962e';
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
      ctx.fillStyle = '#fff5b8';
      ctx.fillRect(cx - 1, cy - 1, 3, 3);
    }

    _drawBossFire(ctx, bf, time) {
      const x = Math.round(bf.x);
      const y = Math.round(bf.y + Math.sin(time * 24) * 1);
      ctx.fillStyle = '#ff3b5c';
      ctx.fillRect(x, y, bf.w, bf.h);
      ctx.fillStyle = '#ff962e';
      ctx.fillRect(x + 2, y + 1, bf.w - 4, bf.h - 2);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(bf.vx < 0 ? x + 2 : x + bf.w - 8, y + 2, 6, bf.h - 4);
    }

    _drawFireBar(ctx, fb, time) {
      for (let i = 1; i <= fb.count; i++) {
        const dist = i * 9;
        const bx = Math.round(fb.cx + Math.cos(fb.angle) * dist);
        const by = Math.round(fb.cy + Math.sin(fb.angle) * dist);
        ctx.fillStyle = '#ff3b5c';
        ctx.fillRect(bx - 4, by - 4, 8, 8);
        ctx.fillStyle = Math.floor(time * 18 + i) % 2 === 0 ? '#ffd23f' : '#ff8c2e';
        ctx.fillRect(bx - 2, by - 2, 4, 4);
      }
    }

    _drawLavaFireball(ctx, lf, time) {
      if (lf.y > 16.2 * TILE) return;
      const x = Math.round(lf.x);
      const y = Math.round(lf.y);
      ctx.fillStyle = '#ff2a4b';
      ctx.fillRect(x - 5, y - 6, 10, 12);
      ctx.fillStyle = '#ff962e';
      ctx.fillRect(x - 3, y - 4, 6, 8);
      ctx.fillStyle = '#fff6bd';
      ctx.fillRect(x - 2, y - 2, 4, 4);
      // Eyes
      ctx.fillStyle = '#181424';
      ctx.fillRect(x - 2, lf.vy < 0 ? y - 3 : y + 1, 1, 2);
      ctx.fillRect(x + 1, lf.vy < 0 ? y - 3 : y + 1, 1, 2);
    }

    _drawHUD(ctx, game) {
      ctx.save();
      // Subtle translucent top bar strip
      ctx.fillStyle = 'rgba(8, 12, 24, 0.55)';
      ctx.fillRect(0, 0, VIEW_W, 28);
      ctx.fillStyle = 'rgba(44, 246, 255, 0.22)';
      ctx.fillRect(0, 28, VIEW_W, 1);

      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textBaseline = 'top';

      // Score
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9eb0d0';
      ctx.fillText('NEON HERO', 12, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(game.score).padStart(6, '0'), 12, 15);

      // Coins
      window.MarioNeon.Sprites.drawCoin(ctx, 114, 9, game.time);
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('x' + String(game.coins).padStart(2, '0'), 130, 14);

      // World
      ctx.textAlign = 'center';
      ctx.fillStyle = '#9eb0d0';
      ctx.fillText('WORLD', 218, 4);
      ctx.fillStyle = '#2cf6ff';
      ctx.fillText(game.world.level.id, 218, 15);

      // Time
      ctx.fillStyle = '#9eb0d0';
      ctx.fillText('TIME', 298, 4);
      const tVal = Math.max(0, Math.ceil(game.world.timeLeft));
      ctx.fillStyle = tVal <= 60 ? '#ff4765' : '#ffffff';
      ctx.fillText(String(tVal).padStart(3, '0'), 298, 15);

      // Lives
      ctx.fillStyle = '#9eb0d0';
      ctx.fillText('LIVES', 376, 4);
      ctx.fillStyle = '#38e57b';
      ctx.fillText('♥ ' + game.lives, 376, 15);

      ctx.restore();
    }

    _drawStageIntro(ctx, game) {
      ctx.save();
      ctx.fillStyle = 'rgba(8, 11, 22, 0.88)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#2cf6ff';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText('WORLD ' + game.world.level.id, VIEW_W / 2, 108);

      ctx.fillStyle = '#ffd23f';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(game.world.level.name, VIEW_W / 2, 130);

      const spr = window.MarioNeon.Sprites.getHero(game.playerPower, 'idle', true, 0);
      ctx.drawImage(spr, VIEW_W / 2 - 28, 152);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText('×  ' + game.lives, VIEW_W / 2 + 12, 166);

      ctx.restore();
    }
  }

  window.MarioNeon.Renderer = Renderer;
})();
