import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { PLAYER_HP } from '../data/moves.js';
import { Fighter, ARENA } from '../entities/Fighter.js';
import { createPlayerControls } from '../systems/controls.js';
import { createBrain } from '../ai/index.js';
import { getDifficulty } from '../systems/difficulty.js';
import { rectsOverlap, BODY_HALF_W } from '../systems/combat.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { addFace } from '../fx.js';
import { winLevel } from '../progress.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 430;
const SCALE = 3.2;
const BAR = { w: 330, h: 22, y: 36, pad: 86 };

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
      maxHp: getDifficulty(level).rivalHp,
    });
    this.shadows = [this.player, this.rival].map((f) => this.add.ellipse(f.x, FLOOR, 150, 20, 0x000000, 0.45).setDepth(-1));

    this.controls = createPlayerControls(this);
    this.brain = createBrain(rivalData.behavior, { level });

    this.playerLagHp = this.player.maxHp;
    this.rivalLagHp = this.rival.maxHp;
    this.hitstop = 0;

    this.hud = this.add.graphics().setDepth(20);
    this.drawHudLabels(rivalData, level);
    this.showIntro();

    // ESC abandona el combate (cuenta como no haber ganado).
    this.input.keyboard.once('keydown-ESC', () => this.exit());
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
    const tag = rival.boss ? 'JEFE' : `PISO ${level + 1}`;
    this.add.text(CX, BAR.y, tag, textStyle(10, rival.accent ?? COLORS.cyan, outline)).setOrigin(0.5).setDepth(21);
    this.add
      .text(CX, GAME_HEIGHT - 16, 'A/D MOVER · W SALTAR · S AGACHAR · J/K PUÑO · U/I PATADA · L BLOQUEAR', textStyle(8, COLORS.dim, outline))
      .setOrigin(0.5)
      .setDepth(21);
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
    const playerIntent = fighting ? this.controls() : {};
    const rivalIntent = fighting ? this.brain(this.rival, this.player, dt) : {};

    this.player.update(dt, playerIntent, this.rival);
    this.rival.update(dt, rivalIntent, this.player);
    this.separate(this.player, this.rival);

    if (fighting) {
      this.resolveHit(this.player, this.rival);
      this.resolveHit(this.rival, this.player);
      if (this.rival.isKO) this.finish(true);
      else if (this.player.isKO) this.finish(false);
    }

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
    const result = defender.receiveHit(attacker.move, attacker.facing);
    const hitX = box.x + box.w / 2;
    const hitY = box.y + box.h / 2;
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

  // --- Fin del combate -----------------------------------------------------

  finish(playerWon) {
    if (this.phase === 'over') return;
    this.phase = 'over';
    const last = TOWER.length - 1;

    if (playerWon) {
      this.player.win();
      winLevel(this.level); // abre el siguiente piso y guarda el avance
      this.registry.set('towerLevel', Math.min(this.level + 1, last));
    } else {
      this.rival.win();
      this.registry.set('towerLevel', this.level); // vuelve a intentar el mismo rival
    }

    const title = playerWon ? (this.level === last ? '¡NUCLEO RESTAURADO!' : '¡PISO DESPEJADO!') : 'SISTEMA CAIDO';
    const subtitle = playerWon
      ? (this.level === last ? 'DEPLOY EN VERDE · TORRE LIBERADA' : 'SUBIENDO AL SIGUIENTE PISO')
      : 'REINTENTA EL COMBATE';
    const color = playerWon ? COLORS.orange : COLORS.red;
    const result = this.add
      .text(CX, 200, title, textStyle(playerWon && this.level === last ? 32 : 38, color, { stroke: '#000', strokeThickness: 10 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(0.3)
      .setAlpha(0);
    const sub = this.add
      .text(CX, 248, subtitle, textStyle(11, COLORS.cyan, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setAlpha(0);
    this.tweens.add({ targets: result, scale: 1, alpha: 1, duration: 400, ease: 'Back.Out', delay: 500 });
    this.tweens.add({ targets: sub, alpha: 1, duration: 300, delay: 850 });

    const prompt = this.add
      .text(CX, 290, 'PRESIONA CUALQUIER BOTON', textStyle(12, COLORS.text, { stroke: '#000', strokeThickness: 4 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setAlpha(0);
    this.time.delayedCall(1400, () => blink(this, prompt.setAlpha(1)));
    onAnyInput(this, () => this.exit(), { delay: 1400 });
  }

  /** Vuelve a la torre con un fundido. */
  exit() {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Tower'));
  }
}
