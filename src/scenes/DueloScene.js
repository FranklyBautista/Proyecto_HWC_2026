import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { createBackdrop } from '../backdrop.js';
import { addFace } from '../fx.js';
import { Fighter, ARENA } from '../entities/Fighter.js';
import { fighterFor } from '../data/roster.js';
import { createPlayerControls } from '../systems/controls.js';
import { rectsOverlap, BODY_HALF_W } from '../systems/combat.js';
import { duelScore, duelWinner } from '../systems/duelScore.js';
import { getDueloNet } from '../net/session.js';
import { MSG, STATE_HZ, isNewer } from '../net/protocol.js';
import { blink } from '../input.js';
import { playMusic, stopMusic } from '../music.js';
import { playSfx } from '../audio.js';
import { hitSound } from '../systems/sfx.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 430;
const SCALE = 3.2;
const HP = 100;
const BAR = { w: 330, h: 22, y: 36, pad: 86 };
const OUTLINE = { stroke: '#000', strokeThickness: 4 };

/**
 * El duelo entre dos personas, en red local.
 *
 * - El ANFITRIÓN (jugador 1, izquierda) simula todo el combate: mueve a los dos luchadores,
 *   resuelve los golpes y envía el estado 30 veces por segundo.
 * - El INVITADO (jugador 2, derecha) NO simula: envía sus controles cada frame y dibuja el
 *   estado que recibe. Así no puede haber desincronización.
 *
 * Datos de entrada: { p1, p2, stage } (ids de personaje y escenario, elegidos en SelectScene).
 */
export class DueloScene extends Phaser.Scene {
  constructor() {
    super('Duelo');
  }

  create({ p1, p2, stage }) {
    this.net = getDueloNet(this.registry);
    this.isHost = this.net.role === 'host';
    this.mySlot = this.isHost ? 0 : 1;
    this.phase = 'intro'; // 'intro' | 'fight' | 'over'
    this.leaving = false;
    this.gone = false; // el rival se desconectó
    this.stats = [
      { hits: 0, damage: 0 },
      { hits: 0, damage: 0 },
    ];
    this.pendingEvents = []; // golpes que el invitado todavía no ha visto
    this.rematch = [false, false];
    this.stateClock = 0;
    this.stateCount = 0;
    this.lastT = -1;
    this.remote = { left: false, right: false, crouch: false, block: false, jump: false, attack: null };

    this.updateBackdrop = createBackdrop(this, { rainAlpha: 0.06, image: `stage_${stage}`, shade: 0.3 });
    this.cameras.main.fadeIn(250, 0, 0, 0);
    if (!this.textures.exists(`stage_${stage}`)) {
      const floor = this.add.graphics().setDepth(-5);
      floor.fillStyle(COLORS.cyanHex, 0.07).fillRect(0, FLOOR, GAME_WIDTH, GAME_HEIGHT - FLOOR);
      floor.lineStyle(2, COLORS.cyanHex, 0.45).lineBetween(0, FLOOR, GAME_WIDTH, FLOOR);
    }

    // Si los dos eligen el mismo personaje, el jugador 2 se ve con otro color.
    const data = [fighterFor(p1), fighterFor(p2, { sameAsOpponent: p1 === p2 })];
    this.f = [
      new Fighter(this, { data: data[0], x: 260, floorY: FLOOR, facing: 1, scale: SCALE, maxHp: HP }),
      new Fighter(this, { data: data[1], x: 700, floorY: FLOOR, facing: -1, scale: SCALE, maxHp: HP }),
    ];
    this.lagHp = [HP, HP];
    this.shadows = this.f.map((fighter) => this.add.ellipse(fighter.x, FLOOR, 150, 20, 0x000000, 0.45).setDepth(-1));

    playMusic(this, 'combate');
    this.controls = createPlayerControls(this);
    this.hud = this.add.graphics().setDepth(20);
    this.drawHudLabels(data);
    this.showIntro();

    this.offs = this.isHost
      ? [this.net.on(MSG.INTENT, (i) => this.mergeIntent(i))]
      : [this.net.on(MSG.STATE, (s) => this.onState(s)), this.net.on(MSG.FIN, (f) => this.onFin(f))];
    this.offs.push(this.net.on(MSG.REMATCH, () => this.onRematch(1 - this.mySlot)));
    this.net.onRivalSalio(() => this.rivalGone());
    this.events.once('shutdown', () => this.offs.forEach((off) => off()));

    this.input.keyboard.on('keydown', (e) => this.onKey(e));
    if (this.isHost) this.time.delayedCall(900, () => this.setPhase('fight'));
  }

  // --- Dibujo --------------------------------------------------------------

  drawHudLabels(data) {
    const tag = (slot) => (slot === this.mySlot ? ' (TU)' : '');
    this.add.rectangle(46, BAR.y + 4, 52, 48, COLORS.bgDeep, 0.95).setStrokeStyle(2, COLORS.cyanHex).setDepth(20);
    addFace(this, 46, BAR.y + 6, data[0], { scale: 1.05 }).setDepth(21);
    this.add.rectangle(GAME_WIDTH - 46, BAR.y + 4, 52, 48, COLORS.bgDeep, 0.95).setStrokeStyle(2, COLORS.orangeHex).setDepth(20);
    addFace(this, GAME_WIDTH - 46, BAR.y + 6, data[1], { scale: 1.05, flip: true }).setDepth(21);
    this.add.text(BAR.pad, BAR.y + 20, `${data[0].name}${tag(0)}`, textStyle(10, COLORS.text, OUTLINE)).setDepth(21);
    this.add.text(GAME_WIDTH - BAR.pad, BAR.y + 20, `${data[1].name}${tag(1)}`, textStyle(10, COLORS.text, OUTLINE)).setOrigin(1, 0).setDepth(21);
    this.add.text(CX, BAR.y, 'DUELO', textStyle(10, COLORS.cyan, OUTLINE)).setOrigin(0.5).setDepth(21);
    this.add
      .text(CX, GAME_HEIGHT - 16, 'FLECHAS MOVER · A/S PUÑO · Z/X PATADA · D BLOQUEAR · ESC SALIR', textStyle(8, COLORS.dim, OUTLINE))
      .setOrigin(0.5)
      .setDepth(21);
  }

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
    bar(BAR.pad, this.f[0].hp / HP, this.lagHp[0] / HP, COLORS.cyanHex, false);
    bar(GAME_WIDTH - BAR.pad - BAR.w, this.f[1].hp / HP, this.lagHp[1] / HP, COLORS.orangeHex, true);
  }

  showIntro() {
    this.introText = this.add
      .text(CX, 230, '¡A PELEAR!', textStyle(32, COLORS.orange, { stroke: '#2a1405', strokeThickness: 8 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(2)
      .setAlpha(0);
    this.tweens.add({ targets: this.introText, scale: 1, alpha: 1, duration: 250, ease: 'Back.Out' });
    playSfx(this, 'round_start');
  }

  setPhase(phase) {
    if (this.phase === phase) return;
    this.phase = phase;
    if (phase === 'fight' && this.introText) {
      this.tweens.add({ targets: this.introText, alpha: 0, duration: 250, onComplete: () => this.introText.destroy() });
    }
  }

  // --- Bucle ---------------------------------------------------------------

  update(_t, delta) {
    this.updateBackdrop(delta);
    const dt = Math.min(delta, 50);
    const lagStep = (95 * dt) / 1000;
    this.lagHp[0] = Math.max(this.f[0].hp, this.lagHp[0] - lagStep);
    this.lagHp[1] = Math.max(this.f[1].hp, this.lagHp[1] - lagStep);
    if (this.isHost) this.updateHost(dt);
    else this.updateGuest(dt);

    this.shadows.forEach((shadow, i) => {
      const fighter = this.f[i];
      shadow.setPosition(fighter.x, FLOOR);
      shadow.setScale(Phaser.Math.Clamp(1 - (FLOOR - fighter.y) / 500, 0.4, 1));
    });
    this.drawHud();
  }

  /** ANFITRIÓN: simula el combate completo y envía el estado. */
  updateHost(dt) {
    const fighting = this.phase === 'fight' && !this.gone;
    const [a, b] = this.f;
    a.update(dt, fighting ? this.controls() : {}, b);
    b.update(dt, fighting ? this.takeRemote() : {}, a);
    this.separate(a, b);

    if (fighting) {
      this.resolveHit(0, 1);
      this.resolveHit(1, 0);
      const winner = duelWinner(a.isKO, b.isKO);
      if (winner !== undefined) this.finishHost(winner);
    }

    this.stateClock += dt;
    if (this.stateClock >= 1000 / STATE_HZ) {
      this.stateClock = 0;
      this.sendState();
    }
  }

  /** INVITADO: manda sus controles y se acerca al último estado recibido. */
  updateGuest(dt) {
    const fighting = this.phase === 'fight' && !this.gone;
    this.net.send(MSG.INTENT, fighting ? this.controls() : {});
    this.f.forEach((fighter) => fighter.stepRemote());
  }

  // --- Anfitrión: reglas ---------------------------------------------------

  /** Junta los controles que llegan del invitado; salto y golpe se guardan hasta usarse. */
  mergeIntent(i) {
    const r = this.remote;
    r.left = Boolean(i.left);
    r.right = Boolean(i.right);
    r.crouch = Boolean(i.crouch);
    r.block = Boolean(i.block);
    r.jump = r.jump || Boolean(i.jump);
    r.attack = i.attack ?? r.attack;
  }

  takeRemote() {
    const out = { ...this.remote };
    this.remote.jump = false;
    this.remote.attack = null;
    return out;
  }

  /** Si el golpe en curso de `i` toca el cuerpo de `j`, le hace daño. */
  resolveHit(i, j) {
    const attacker = this.f[i];
    const defender = this.f[j];
    const box = attacker.getAttackBox();
    if (!box || !rectsOverlap(box, defender.getBodyBox())) return;

    attacker.didHit = true; // un ataque solo duele una vez
    const result = defender.receiveHit(attacker.move, attacker.facing);
    this.stats[i].hits += 1;
    this.stats[i].damage += result.damage;
    const x = box.x + box.w / 2;
    const y = box.y + box.h / 2;
    const sfx = hitSound(attacker.move, result); // el anfitrión decide el sonido y lo envía, así los dos oyen lo mismo
    this.hitEffect(j, x, y, result.blocked, result.ko, sfx);
    this.pendingEvents.push({ who: j, x: Math.round(x), y: Math.round(y), blocked: result.blocked, ko: result.ko, sfx });
  }

  /** Chispa, destello y temblor: lo ven los dos jugadores (el invitado lo recibe por red). */
  hitEffect(who, x, y, blocked, ko, sfx) {
    if (sfx) playSfx(this, sfx, { x });
    const spark = this.add.sprite(x, y, 'capibara', 0).setScale(blocked ? 1.6 : 2.4).setDepth(15);
    if (blocked) spark.setTint(COLORS.cyanHex);
    spark.play('capibara_fx_hit');
    spark.once('animationcomplete', () => spark.destroy());
    this.f[who].flash();
    this.cameras.main.shake(blocked ? 50 : 90, ko ? 0.01 : 0.004);
  }

  /** Evita que los dos se traspasen en el suelo (en el aire sí pueden cruzarse). */
  separate(a, b) {
    if (a.y < a.floorY - 1 || b.y < b.floorY - 1) return;
    const min = BODY_HALF_W * 2 * SCALE;
    const d = b.x - a.x;
    const dist = Math.abs(d);
    if (dist >= min) return;
    const dir = d === 0 ? a.facing : Math.sign(d);
    const push = (min - dist) / 2;
    a.x = Phaser.Math.Clamp(a.x - push * dir, ARENA.min, ARENA.max);
    b.x = Phaser.Math.Clamp(b.x + push * dir, ARENA.min, ARENA.max);
  }

  sendState() {
    this.stateCount += 1;
    this.net.send(MSG.STATE, {
      t: this.stateCount,
      phase: this.phase,
      f: this.f.map((fighter) => fighter.snapshot()),
      ev: this.pendingEvents.splice(0),
    });
  }

  finishHost(winner) {
    if (this.phase === 'over') return;
    this.setPhase('over');
    if (winner !== null) this.f[winner].win();
    const scores = [0, 1].map((i) => duelScore({ ...this.stats[i], won: winner === i }));
    this.sendState(); // el último estado, con el KO
    this.net.send(MSG.FIN, { winner, scores });
    this.showResult(winner, scores);
  }

  // --- Invitado: recibir ---------------------------------------------------

  onState(s) {
    if (!isNewer(this.lastT, s.t)) return; // un estado viejo o repetido se descarta
    this.lastT = s.t;
    s.f.forEach((snap, i) => this.f[i].applySnapshot(snap));
    if (s.phase === 'fight') this.setPhase('fight');
    for (const ev of s.ev ?? []) this.hitEffect(ev.who, ev.x, ev.y, ev.blocked, ev.ko, ev.sfx);
  }

  onFin({ winner, scores }) {
    this.setPhase('over');
    this.showResult(winner, scores);
  }

  // --- Resultado, revancha y salidas ---------------------------------------

  showResult(winner, scores) {
    if (this.resultShown) return;
    this.resultShown = true;
    const me = this.mySlot;
    const won = winner === me;
    const title = winner === null ? 'EMPATE' : won ? '¡GANASTE!' : '¡PERDISTE!';
    const color = winner === null ? COLORS.cyan : won ? COLORS.orange : COLORS.red;
    stopMusic(); // deja sitio al sonido de victoria o derrota
    if (winner !== null) this.time.delayedCall(500, () => playSfx(this, won ? 'win' : 'lose'));

    const shade = this.add.rectangle(CX, 250, GAME_WIDTH, 250, 0x070c1f, 0.78).setDepth(29).setAlpha(0);
    this.tweens.add({ targets: shade, alpha: 1, duration: 300, delay: 400 });
    const result = this.add
      .text(CX, 170, title, textStyle(40, color, { stroke: '#000', strokeThickness: 10 }))
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(0.3)
      .setAlpha(0);
    this.tweens.add({ targets: result, scale: 1, alpha: 1, duration: 400, ease: 'Back.Out', delay: 500 });

    const rows = [
      ['TU PUNTAJE', scores[me], COLORS.orange],
      ['RIVAL', scores[1 - me], COLORS.cyan],
    ];
    rows.forEach(([label, value, col], i) => {
      const y = 232 + i * 26;
      this.add.text(CX - 150, y, label, textStyle(12, COLORS.text, OUTLINE)).setOrigin(0, 0.5).setDepth(30);
      this.add.text(CX + 150, y, String(value), textStyle(14, col, OUTLINE)).setOrigin(1, 0.5).setDepth(30);
    });

    this.rematchText = this.add.text(CX, 330, 'R: REVANCHA · ESC: SALIR', textStyle(11, COLORS.text, OUTLINE)).setOrigin(0.5).setDepth(30).setAlpha(0);
    this.time.delayedCall(1200, () => blink(this, this.rematchText.setAlpha(1)));
  }

  onKey(e) {
    if (this.leaving) return;
    if (e.key === 'Escape') return this.exit();
    if (this.gone) return this.exit();
    if ((e.key === 'r' || e.key === 'R') && this.resultShown && !this.rematch[this.mySlot]) {
      this.rematch[this.mySlot] = true;
      this.net.send(MSG.REMATCH, {});
      this.tweens.killTweensOf(this.rematchText);
      this.rematchText.setText('ESPERANDO AL RIVAL...').setAlpha(1).setColor(COLORS.cyan);
      this.checkRematch();
    }
  }

  onRematch(slot) {
    this.rematch[slot] = true;
    this.checkRematch();
  }

  /** Cuando los dos piden revancha, vuelven a elegir personaje en la misma sala. */
  checkRematch() {
    if (!(this.rematch[0] && this.rematch[1]) || this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Select'));
  }

  /** El otro jugador cerró la pestaña o perdió la conexión. */
  rivalGone() {
    if (this.gone || this.leaving) return;
    this.gone = true;
    this.add.rectangle(CX, 270, GAME_WIDTH, 120, 0x070c1f, 0.9).setDepth(40);
    this.add.text(CX, 250, 'RIVAL DESCONECTADO', textStyle(26, COLORS.red, { stroke: '#000', strokeThickness: 8 })).setOrigin(0.5).setDepth(41);
    const hint = this.add.text(CX, 296, 'PRESIONA CUALQUIER TECLA PARA VOLVER', textStyle(10, COLORS.text, OUTLINE)).setOrigin(0.5).setDepth(41);
    blink(this, hint);
  }

  /** Sale de la sala y vuelve al menú. */
  exit() {
    if (this.leaving) return;
    this.leaving = true;
    this.net.leave();
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Title'));
  }
}
