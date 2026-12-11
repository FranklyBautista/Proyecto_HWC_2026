import Phaser from 'phaser';
import { playMusic, stopMusic, setMusicTempo } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, AUDIO, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { PLAYER_HP } from '../data/moves.js';
import { Fighter, ARENA } from '../entities/Fighter.js';
import { createPlayerControls } from '../systems/controls.js';
import { createBrain } from '../ai/index.js';
import { getDifficulty, BOSS_PHASE_2_AT } from '../systems/difficulty.js';
import { rectsOverlap, BODY_HALF_W } from '../systems/combat.js';
import {
  POWERUP_TYPES,
  PICKUP_LIFETIME_MS,
  pickPowerupType,
  nextSpawnDelay,
  powerupBox,
  applyPowerup,
} from '../systems/powerups.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { addFace } from '../fx.js';
import { winLevel, getMaxLevel, getRun, saveRun } from '../progress.js';
import { scoreFight, applyFight, isGameOver, finalBonus } from '../systems/score.js';
import { addLives, addScore } from '../hud.js';
import { hitSound } from '../systems/sfx.js';
import { playSfx } from '../audio.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 430;
const SCALE = 3.2;
const BAR = { w: 330, h: 22, y: 36, pad: 86 };
const AI_TAG = { aggressive: 'IA: AGRESIVO', defensive: 'IA: DEFENSIVO', mixed: 'IA: MIXTO', boss: 'JEFE · FASE 1' };
const PATTERN_TAG = { rush: 'PATRON: RAFAGA', gears: 'PATRON: ENGRANAJES', ambush: 'PATRON: EMBOSCADA' };

/**
 * El combate 1 contra 1.
 * Fases: `intro` (cuenta de entrada) -> `fight` (se pelea) -> `over` (hay resultado).
 */
export class FightScene extends Phaser.Scene {
  constructor() {
    super('Fight');
  }

  create({ level = 0 } = {}) {
    this.level = level;
    this.phase = 'intro';
    this.leaving = false;
    const rivalData = TOWER[level];
    playMusic(this, rivalData.boss ? 'jefe' : 'combate');
    // Dificultad del piso: curva, estilo del rival y ayuda por derrotas previas en este piso.
    const retries = this.registry.get('retries')?.[level] ?? 0;
    this.difficulty = getDifficulty(level, { floors: TOWER.length, style: rivalData.behavior, retries });
    this.enraged = false;
    // Un piso por debajo del más alto abierto es una revancha: no da puntos.
    this.rematch = level < getMaxLevel();
    this.run = getRun();
    this.fightMs = 0;

    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.06, image: `stage_${rivalData.stage}`, shade: 0.3 });
    this.cameras.main.fadeIn(250, 0, 0, 0);
    this.drawFloor();

    this.player = new Fighter(this, { data: PLAYER, x: 260, floorY: FLOOR, facing: 1, scale: SCALE, maxHp: PLAYER_HP });
    this.rival = new Fighter(this, {
      data: rivalData,
      x: 700,
      floorY: FLOOR,
      facing: -1,
      scale: rivalData.boss ? 3.6 : SCALE,
      maxHp: this.difficulty.rivalHp,
      damageMult: this.difficulty.damageMult,
      speedMult: this.difficulty.speedMult,
    });
    this.shadows = [this.player, this.rival].map((f) => this.add.ellipse(f.x, FLOOR, 150, 20, 0x000000, 0.45).setDepth(-1));

    this.controls = createPlayerControls(this);
    this.brain = createBrain(rivalData.behavior, { level, difficulty: this.difficulty, enraged: false });
    this.projectiles = [];
    this.lastBossPattern = null;
    this.wasTelegraphing = false;
    this.activePickup = null;
    this.nextPowerupMs = 5500; // primer power-up aparece pronto para que se note en cada pelea

    this.playerLagHp = this.player.maxHp;
    this.rivalLagHp = this.rival.maxHp;
    this.hitstop = 0;

    this.hud = this.add.graphics().setDepth(20);
    this.drawHudLabels(rivalData, level);
    this.showIntro();

    // ESC abandona el combate: cuenta como derrota (si no, se podría huir sin perder vida).
    this.input.keyboard.once('keydown-ESC', () => this.finish(false, { abandoned: true }));
  }

  // --- Dibujo --------------------------------------------------------------

  drawFloor() {
    if (this.textures.exists(`stage_${TOWER[this.level].stage}`)) return;
    const g = this.add.graphics().setDepth(-5);
    g.fillStyle(COLORS.cyanHex, 0.07).fillRect(0, FLOOR, GAME_WIDTH, GAME_HEIGHT - FLOOR);
    g.lineStyle(2, COLORS.cyanHex, 0.45).lineBetween(0, FLOOR, GAME_WIDTH, FLOOR);
  }

  drawHudLabels(rival, level) {
    const outline = { stroke: '#000', strokeThickness: 4 };
    const rivalAccentHex = rival.accentHex ?? (rival.boss ? COLORS.redHex : COLORS.orangeHex);

    // Retratos junto a las barras de vida.
    this.add.rectangle(46, BAR.y + 4, 52, 48, COLORS.bgDeep, 0.95).setStrokeStyle(2, COLORS.cyanHex).setDepth(20);
    addFace(this, 46, BAR.y + 6, PLAYER, { scale: 1.05 }).setDepth(21);
    this.add.rectangle(GAME_WIDTH - 46, BAR.y + 4, 52, 48, COLORS.bgDeep, 0.95).setStrokeStyle(2, rivalAccentHex).setDepth(20);
    addFace(this, GAME_WIDTH - 46, BAR.y + 6, rival, { scale: 1.05, flip: true }).setDepth(21);

    this.add.text(BAR.pad, BAR.y + 20, PLAYER.name, textStyle(10, COLORS.text, outline)).setDepth(21);
    this.add.text(GAME_WIDTH - BAR.pad, BAR.y + 20, rival.name, textStyle(10, COLORS.text, outline)).setOrigin(1, 0).setDepth(21);
    this.rivalAiLabel = this.add
      .text(GAME_WIDTH - BAR.pad, BAR.y + 36, AI_TAG[rival.behavior] ?? 'IA: AGRESIVO', textStyle(8, rival.accent ?? COLORS.orange, outline))
      .setOrigin(1, 0)
      .setDepth(21);
    const tag = rival.boss ? 'JEFE' : `PISO ${level + 1}`;
    this.add.text(CX, BAR.y, tag, textStyle(10, rival.accent ?? COLORS.cyan, outline)).setOrigin(0.5).setDepth(21);
    this.add
      .text(CX, GAME_HEIGHT - 16, 'FLECHAS MOVER · A/S PUÑO · Z/X PATADA · D BLOQUEAR', textStyle(8, COLORS.dim, outline))
      .setOrigin(0.5)
      .setDepth(21);

    // Puntos y vidas de la partida, bajo la barra del chigüire.
    addScore(this, BAR.pad + BAR.w, BAR.y + 27, this.run.score, { originX: 1, size: 8 });
    addLives(this, BAR.pad, BAR.y + 52, this.run.lives, { size: 20 });
    this.playerBuffLabel = this.add.text(BAR.pad + 96, BAR.y + 52, '', textStyle(8, COLORS.cyan, outline)).setOrigin(0, 0.5).setDepth(21);
    this.rivalBuffLabel = this.add.text(GAME_WIDTH - BAR.pad, BAR.y + 52, '', textStyle(8, COLORS.orange, outline)).setOrigin(1, 0.5).setDepth(21);
    if (this.rematch) {
      this.add.text(CX, BAR.y + 22, 'REVANCHA: SIN PUNTOS', textStyle(8, COLORS.dim)).setOrigin(0.5, 0).setDepth(21);
    }
  }

  /** Barras de vida con barra de daño retrasado: chigüire a la izquierda, rival a la derecha. */
  drawHud() {
    const g = this.hud;
    g.clear();
    const bar = (x, ratio, lagRatio, color, fromRight) => {
      g.fillStyle(0x070c1f, 0.92).fillRect(x, BAR.y - BAR.h / 2, BAR.w, BAR.h);
      const lagW = BAR.w * Phaser.Math.Clamp(lagRatio, 0, 1);
      g.fillStyle(0xffdf6b, 0.85).fillRect(fromRight ? x + BAR.w - lagW : x, BAR.y - BAR.h / 2, lagW, BAR.h);
      const w = BAR.w * Phaser.Math.Clamp(ratio, 0, 1);
      g.fillStyle(color, 1).fillRect(fromRight ? x + BAR.w - w : x, BAR.y - BAR.h / 2, w, BAR.h);
      g.lineStyle(2, COLORS.panelBorder, 1).strokeRect(x, BAR.y - BAR.h / 2, BAR.w, BAR.h);
    };
    bar(BAR.pad, this.player.hp / this.player.maxHp, this.playerLagHp / this.player.maxHp, COLORS.cyanHex, false);
    const rivalColor = TOWER[this.level].accentHex ?? (TOWER[this.level].boss ? COLORS.redHex : COLORS.orangeHex);
    bar(GAME_WIDTH - BAR.pad - BAR.w, this.rival.hp / this.rival.maxHp, this.rivalLagHp / this.rival.maxHp, rivalColor, true);
  }

  showIntro() {
    const text = this.add
      .text(CX, 230, '¡A PELEAR!', textStyle(32, COLORS.orange, { stroke: '#2a1405', strokeThickness: 8 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(2)
      .setAlpha(0);
    this.tweens.add({ targets: text, scale: 1, alpha: 1, duration: 250, ease: 'Back.Out' });
    playSfx(this, 'round_start');
    this.time.delayedCall(900, () => {
      this.phase = 'fight';
      this.tweens.add({ targets: text, alpha: 0, duration: 250, onComplete: () => text.destroy() });
    });
  }

  // --- Bucle ---------------------------------------------------------------

  update(_t, delta) {
    this.updateBackdrop(delta);
    const dt = Math.min(delta, 50); // un tirón de la pestaña no debe teletransportar a nadie

    // La barra de daño retrasado baja suavemente incluso durante el hitstop.
    const lagStep = (95 * dt) / 1000;
    this.playerLagHp = Math.max(this.player.hp, this.playerLagHp - lagStep);
    this.rivalLagHp = Math.max(this.rival.hp, this.rivalLagHp - lagStep);

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      this.drawHud();
      return;
    }

    const fighting = this.phase === 'fight';
    if (fighting) this.fightMs += dt;
    const playerIntent = fighting ? this.controls() : {};
    const rivalIntent = fighting ? this.brain(this.rival, this.player, dt) : {};
    if (fighting) this.showBossSignals(rivalIntent);

    this.player.update(dt, playerIntent, this.rival);
    this.rival.update(dt, rivalIntent, this.player);
    this.separate(this.player, this.rival);

    if (fighting) {
      this.spawnProjectileIfReady(this.rival, this.player);
      this.updateProjectiles(dt);
      this.updatePowerups(dt);
      this.resolveHit(this.player, this.rival);
      this.resolveHit(this.rival, this.player);
      this.checkEnrage();
      if (this.rival.isKO) this.finish(true);
      else if (this.player.isKO) this.finish(false);
    }
    this.updateBuffLabels();

    this.shadows.forEach((s, i) => {
      const f = i === 0 ? this.player : this.rival;
      s.setPosition(f.x, FLOOR);
      s.setScale(Phaser.Math.Clamp(1 - (FLOOR - f.y) / 500, 0.4, 1)); // la sombra se achica al saltar
    });
    this.drawHud();
  }

  /** Si el golpe en curso de `attacker` toca el cuerpo de `defender`, le hace daño. */
  resolveHit(attacker, defender) {
    const box = attacker.getAttackBox();
    if (!box || !rectsOverlap(box, defender.getBodyBox())) return;

    attacker.didHit = true; // un ataque solo duele una vez
    const result = defender.receiveHit(attacker.move, attacker.facing, attacker.damageMult);
    const hitX = box.x + box.w / 2;
    const hitY = box.y + box.h / 2;
    playSfx(this, hitSound(attacker.move, result), { x: hitX });
    this.spark(hitX, hitY, result.blocked);
    defender.flash();
    if (result.blocked) {
      this.floatTag(hitX, hitY - 18, 'BLOQUEO', COLORS.cyan);
    } else {
      this.hitstop = result.ko ? 110 : 45;
    }
    this.cameras.main.shake(result.blocked ? 50 : 90, result.ko ? 0.01 : 0.004);
  }

  /** Aviso flotante breve sobre el impacto (ej. bloqueo). */
  floatTag(x, y, label, color) {
    const t = this.add.text(x, y, label, textStyle(9, color, { stroke: '#000', strokeThickness: 3 })).setOrigin(0.5).setDepth(22);
    this.tweens.add({ targets: t, y: y - 28, alpha: 0, duration: 480, onComplete: () => t.destroy() });
  }

  /** Chispa de impacto (animación `fx_hit` de la hoja de sprites). */
  spark(x, y, blocked) {
    const s = this.add.sprite(x, y, 'capibara', 0).setScale(blocked ? 1.6 : 2.4).setDepth(15);
    if (blocked) s.setTint(COLORS.cyanHex);
    s.play('capibara_fx_hit');
    s.once('animationcomplete', () => s.destroy());
  }

  /** Evita que los dos luchadores se traspasen en el suelo (en el aire sí pueden cruzarse). */
  separate(a, b) {
    if (a.y < a.floorY - 1 || b.y < b.floorY - 1) return;
    const min = BODY_HALF_W * 2 * ((a.scale + b.scale) / 2);
    const d = b.x - a.x;
    const dist = Math.abs(d);
    if (dist >= min) return;
    const dir = d === 0 ? a.facing : Math.sign(d);
    const push = (min - dist) / 2;
    a.x = Phaser.Math.Clamp(a.x - push * dir, ARENA.min, ARENA.max);
    b.x = Phaser.Math.Clamp(b.x + push * dir, ARENA.min, ARENA.max);
  }

  /** Gestiona la aparición, caducidad y recogida de power-ups (jugador o rival). */
  updatePowerups(dt) {
    if (!this.activePickup) {
      this.nextPowerupMs -= dt;
      if (this.nextPowerupMs <= 0) this.spawnPowerup();
      return;
    }

    const p = this.activePickup;
    p.life -= dt;
    if (p.life <= 2200) p.container.setAlpha(Math.sin(p.life / 70) > 0 ? 1 : 0.35);

    const box = powerupBox(p.x, p.y);
    const picker = [this.player, this.rival].find((f) => !f.isKO && rectsOverlap(box, f.getBodyBox()));
    if (picker) {
      const res = applyPowerup(picker, p.type.id);
      if (res) {
        playSfx(this, 'ui_confirm', { x: p.x });
        picker.flash();
        picker.squash(1.16, 0.86);
        this.floatTag(p.x, p.y - 26, p.type.label, p.type.color);
      }
      this.clearPowerup();
      return;
    }

    if (p.life <= 0) this.clearPowerup();
  }

  /** Crea un power-up pixelado flotante en la arena. */
  spawnPowerup() {
    const type = pickPowerupType();
    const x = Phaser.Math.Between(270, 690);
    const y = FLOOR - 46;
    const container = this.add.container(x, y).setDepth(11);
    const outer = this.add.rectangle(0, 0, 34, 34, COLORS.bgDeep, 0.95).setStrokeStyle(2, type.colorHex);
    const inner = this.add.rectangle(0, 0, 24, 24, type.colorHex, 0.25);
    const icon = this.add.text(0, 0, type.icon, textStyle(11, type.color)).setOrigin(0.5);
    const tag = this.add.text(0, -26, type.label, textStyle(7, type.color, { stroke: '#000', strokeThickness: 3 })).setOrigin(0.5);
    container.add([outer, inner, icon, tag]);

    const tween = this.tweens.add({ targets: container, y: y - 10, duration: 550, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.activePickup = { type, x, y, life: PICKUP_LIFETIME_MS, container, tween };
  }

  clearPowerup() {
    if (!this.activePickup) return;
    this.activePickup.tween.stop();
    this.activePickup.container.destroy();
    this.activePickup = null;
    this.nextPowerupMs = nextSpawnDelay();
  }

  /** Muestra en el HUD los power-ups temporales activos de cada luchador. */
  updateBuffLabels() {
    const fmt = (f) =>
      Object.entries(f.buffs ?? {})
        .map(([id, ms]) => `${POWERUP_TYPES[id]?.badge ?? id} ${Math.ceil(ms / 1000)}s`)
        .join(' · ');
    this.playerBuffLabel?.setText(fmt(this.player));
    this.rivalBuffLabel?.setText(fmt(this.rival));
  }

  /** Aviso visual breve cuando el jefe cambia de patrón o telegrafía un engranaje. */
  showBossSignals(intent) {
    if (intent.bossPattern && intent.bossPattern !== this.lastBossPattern) {
      this.lastBossPattern = intent.bossPattern;
      const label = PATTERN_TAG[intent.bossPattern];
      if (label) this.floatTag(this.rival.x, this.rival.y - 165, label, COLORS.red);
    }
    if (intent.telegraph && !this.wasTelegraphing) {
      this.floatTag(this.rival.x, this.rival.y - 135, '¡ENGRANAJE!', COLORS.orange);
      this.rival.flash();
    }
    this.wasTelegraphing = Boolean(intent.telegraph);
  }

  /** Crea un proyectil animado cuando un luchador llega al cuadro de lanzamiento de `special`. */
  spawnProjectileIfReady(owner, target) {
    const spawn = owner.consumeProjectileSpawn();
    if (!spawn) return;
    const sprite = this.add
      .sprite(spawn.x, spawn.y, owner.sheet, 0)
      .setScale(2.3)
      .setFlipX(spawn.facing < 0)
      .setDepth(14);
    sprite.play(`${owner.sheet}_projectile`);
    this.projectiles.push({
      owner,
      target,
      sprite,
      x: spawn.x,
      y: spawn.y,
      vx: spawn.move.speed * spawn.facing,
      facing: spawn.facing,
      move: spawn.move,
    });
  }

  /** Mueve los proyectiles activos y resuelve su impacto contra el rival. */
  updateProjectiles(dt) {
    const s = dt / 1000;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * s;
      p.sprite.setPosition(p.x, p.y);
      const box = { x: p.x - 22, y: p.y - 22, w: 44, h: 44 };
      const hit = !p.target.isKO && rectsOverlap(box, p.target.getBodyBox());
      if (hit) {
        const result = p.target.receiveHit(p.move, p.facing, p.owner.damageMult);
        playSfx(this, hitSound(p.move, result), { x: p.x });
        this.spark(p.x, p.y, result.blocked);
        p.target.flash();
        if (result.blocked) this.floatTag(p.x, p.y - 20, 'BLOQUEO', COLORS.cyan);
        else this.hitstop = result.ko ? 110 : 40;
        this.cameras.main.shake(result.blocked ? 45 : 85, result.ko ? 0.01 : 0.004);
      }
      if (hit || p.x < -50 || p.x > GAME_WIDTH + 50) {
        p.sprite.destroy();
        this.projectiles.splice(i, 1);
      }
    }
  }

  /** El jefe se enfurece una vez al bajar de la mitad de vida: cambia a su perfil de fase 2. */
  checkEnrage() {
    const phase2 = this.difficulty.phase2;
    if (!phase2 || this.enraged || this.rival.isKO || this.rival.hp / this.rival.maxHp >= BOSS_PHASE_2_AT) return;
    this.enraged = true;
    setMusicTempo(AUDIO.bossEnragedTempo);
    this.brain = createBrain(TOWER[this.level].behavior, { level: this.level, difficulty: phase2, enraged: true });
    this.rivalAiLabel?.setText('JEFE · FASE 2').setColor(COLORS.red);
    this.rival.damageMult = phase2.damageMult;
    this.rival.speedMult = phase2.speedMult;
    this.cameras.main.shake(300, 0.01);
    this.cameras.main.flash(200, 255, 40, 80);
    playSfx(this, 'enrage');
    const text = this.add
      .text(CX, 150, '¡ENFURECIDO!', textStyle(28, COLORS.red, { stroke: '#000', strokeThickness: 8 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(2)
      .setAlpha(0);
    this.tweens.add({ targets: text, scale: 1, alpha: 1, duration: 250, ease: 'Back.Out' });
    this.tweens.add({ targets: text, alpha: 0, delay: 1100, duration: 300, onComplete: () => text.destroy() });
  }

  /** Derrotas por piso: cada una hace ese piso más fácil (ver difficulty.js); ganar las reinicia. */
  countRetry(playerWon) {
    const retries = { ...(this.registry.get('retries') ?? {}) };
    retries[this.level] = playerWon ? 0 : (retries[this.level] ?? 0) + 1;
    this.registry.set('retries', retries);
  }

  // --- Fin del combate -----------------------------------------------------

  /**
   * Fin del combate: puntaje, vidas y adónde se va después
   * (torre, o GameOver si se acabaron las vidas o se venció al jefe).
   */
  finish(playerWon, { abandoned = false } = {}) {
    if (this.phase === 'over') return;
    this.phase = 'over';
    stopMusic(); // dejan sitio a los jingles de victoria o derrota
    const last = TOWER.length - 1;
    this.countRetry(playerWon);

    if (playerWon) {
      this.player.win();
      winLevel(this.level); // abre el siguiente piso y guarda el avance
      this.registry.set('towerLevel', Math.min(this.level + 1, last));
    } else {
      this.rival.win();
      this.registry.set('towerLevel', this.level); // vuelve a intentar el mismo rival
    }

    const fight = scoreFight({
      level: this.level,
      won: playerWon,
      damageDealt: this.rival.maxHp - Math.max(0, this.rival.hp),
      damageTaken: this.player.maxHp - Math.max(0, this.player.hp),
      playerHpRatio: Math.max(0, this.player.hp) / this.player.maxHp,
      seconds: this.fightMs / 1000,
      rematch: this.rematch,
    });
    const run = applyFight(this.run, fight, playerWon);
    saveRun(run);

    const towerDone = playerWon && this.level === last;
    const gameOver = !playerWon && isGameOver(run);
    let next = { key: 'Tower' };
    if (towerDone || gameOver) {
      const bonus = towerDone ? finalBonus(run) : 0;
      const items = bonus ? [{ id: 'vidas', label: 'VIDAS RESTANTES', points: bonus }] : [];
      next = {
        key: 'GameOver',
        data: { victory: towerDone, score: run.score + bonus, floor: this.level, items, lives: run.lives },
      };
    }

    // Panel oscuro detrás del resultado, para leerlo sobre los luchadores.
    const shade = this.add.rectangle(CX, 272, GAME_WIDTH, 290, 0x070c1f, 0.75).setDepth(29).setAlpha(0);
    this.tweens.add({ targets: shade, alpha: 1, duration: 300, delay: 400 });

    const title = abandoned
      ? 'ABANDONASTE'
      : playerWon ? (towerDone ? '¡NUCLEO RESTAURADO!' : '¡PISO DESPEJADO!') : 'SISTEMA CAIDO';
    const color = playerWon ? COLORS.orange : COLORS.red;
    const result = this.add
      .text(CX, 170, title, textStyle(towerDone ? 32 : 38, color, { stroke: '#000', strokeThickness: 10 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(0.3)
      .setAlpha(0);
    this.tweens.add({ targets: result, scale: 1, alpha: 1, duration: 400, ease: 'Back.Out', delay: 500 });
    this.time.delayedCall(800, () => this.showScore(fight, run, playerWon));
    // El jingle entra con el cartel, después del sonido del KO.
    this.time.delayedCall(500, () => playSfx(this, playerWon ? 'win' : 'lose'));

    const prompt = this.add
      .text(CX, 380, 'PRESIONA CUALQUIER BOTON', textStyle(12, COLORS.text, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setAlpha(0);
    this.time.delayedCall(1600, () => blink(this, prompt.setAlpha(1)));
    onAnyInput(this, () => this.exit(next.key, next.data), { delay: 1600 });
  }

  /** Desglose de puntos del combate, total de la partida y vidas. */
  showScore(fight, run, playerWon) {
    const outline = { stroke: '#000', strokeThickness: 4 };
    const panel = this.add.container(0, 0).setDepth(30).setAlpha(0);
    let lines = fight.items;
    if (fight.rematch) lines = [{ label: 'REVANCHA', points: null }];
    else if (!lines.length) lines = [{ label: 'GOLPES', points: 0 }];
    const top = 222;
    lines.forEach((item, i) => {
      const y = top + i * 18;
      panel.add(this.add.text(CX - 150, y, item.label, textStyle(10, COLORS.text, outline)).setOrigin(0, 0.5));
      const value = item.points === null ? 'SIN PUNTOS' : `+${item.points}`;
      panel.add(this.add.text(CX + 150, y, value, textStyle(10, COLORS.cyan, outline)).setOrigin(1, 0.5));
    });
    const totalY = top + lines.length * 18 + 14;
    panel.add(addScore(this, CX, totalY, run.score, { originX: 0.5, size: 12, depth: 30 }));
    this.tweens.add({ targets: panel, alpha: 1, duration: 300 });

    // Vidas: al perder, la que se va parpadea y se apaga.
    const faces = addLives(this, CX, totalY + 30, playerWon ? run.lives : run.lives + 1, { align: 'center', depth: 30, size: 24 });
    if (!playerWon && faces[run.lives]) {
      this.tweens.add({
        targets: faces[run.lives],
        alpha: 0.2,
        duration: 120,
        yoyo: true,
        repeat: 4,
        onComplete: () => faces[run.lives].setTintFill(0x24304f).setAlpha(0.7),
      });
    }
  }

  /** Sale con un fundido (a la torre o al final de la partida). */
  exit(key = 'Tower', data) {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }
}
