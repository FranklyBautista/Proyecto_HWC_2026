import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { createBackdrop } from '../backdrop.js';
import { addFighter, addFace } from '../fx.js';
import { ROSTER, getCharacter } from '../data/roster.js';
import { getDueloNet } from '../net/session.js';
import { MSG } from '../net/protocol.js';
import { playMusic } from '../music.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 446;
const CARD = { w: 112, h: 96, gap: 22, y: 150 };
const STAGES = ['piso1', 'piso2', 'piso3', 'piso4'];
const OUTLINE = { stroke: '#000', strokeThickness: 4 };

/**
 * Elegir personaje en el duelo. Cada jugador mueve su cursor con las flechas izquierda y derecha y confirma con Enter o A
 * (se puede volver a pulsar para cambiar). Cuando los dos están listos, el anfitrión sortea el
 * escenario y empieza el combate.
 *
 * El anfitrión (jugador 1) se dibuja a la izquierda y el invitado (jugador 2) a la derecha.
 */
export class SelectScene extends Phaser.Scene {
  constructor() {
    super('Select');
  }

  create() {
    this.leaving = false;
    playMusic(this, 'menu'); // vuelve el tema del menú (tras una revancha la música de combate se apagó)
    this.started = false;
    this.net = getDueloNet(this.registry);
    this.isHost = this.net.role === 'host';
    this.idx = 0;
    this.mine = { id: ROSTER[0].id, ready: false };
    this.theirs = { id: null, ready: false };

    this.updateBackdrop = createBackdrop(this, { image: 'menu_bg', shade: 0.6, rain: 14, rainAlpha: 0.1 });
    this.cameras.main.fadeIn(250, 0, 0, 0);
    this.add.text(CX, 40, 'ELIGE TU PERSONAJE', textStyle(22, COLORS.orange, { stroke: '#2a1405', strokeThickness: 7 })).setOrigin(0.5);
    this.add.text(CX, GAME_HEIGHT - 18, 'IZQ/DER: ELEGIR · ENTER O A: LISTO · ESC: SALIR', textStyle(8, COLORS.dim, OUTLINE)).setOrigin(0.5);

    this.drawCards();
    this.status = this.add.text(CX, 255, '', textStyle(10, COLORS.cyan, OUTLINE)).setOrigin(0.5);
    this.sideLabels = [0, 1].map((slot) => {
      const x = slot === 0 ? 200 : GAME_WIDTH - 200;
      const tag = slot === 0 ? 'JUGADOR 1' : 'JUGADOR 2';
      this.add.text(x, 290, tag, textStyle(9, COLORS.dim, OUTLINE)).setOrigin(0.5);
      return {
        name: this.add.text(x, FLOOR + 26, '', textStyle(13, COLORS.text, OUTLINE)).setOrigin(0.5),
        state: this.add.text(x, FLOOR + 48, '', textStyle(9, COLORS.cyan, OUTLINE)).setOrigin(0.5),
        sprite: null,
        shown: null,
      };
    });
    this.add.ellipse(200, FLOOR, 170, 20, 0x000000, 0.5);
    this.add.ellipse(GAME_WIDTH - 200, FLOOR, 170, 20, 0x000000, 0.5);

    this.input.keyboard.on('keydown', (e) => this.onKey(e));
    this.offs = [
      this.net.on(MSG.PICK, (p) => this.onPick(p)),
      this.net.on(MSG.START, (s) => !this.isHost && this.goDuelo(s)),
    ];
    this.net.onRivalSalio(() => this.rivalLeft());
    this.events.once('shutdown', () => this.offs.forEach((off) => off()));

    // Mientras no estén los dos listos, se vuelve a anunciar la elección: así no se pierde
    // si el otro todavía no había abierto esta pantalla.
    this.time.addEvent({ delay: 800, loop: true, callback: () => this.sendPick() });
    this.sendPick();
    this.refresh();
  }

  drawCards() {
    const total = ROSTER.length * CARD.w + (ROSTER.length - 1) * CARD.gap;
    const x0 = CX - total / 2 + CARD.w / 2;
    this.cards = ROSTER.map((c, i) => {
      const x = x0 + i * (CARD.w + CARD.gap);
      const bg = this.add.rectangle(x, CARD.y, CARD.w, CARD.h, COLORS.panel, 0.95).setStrokeStyle(2, COLORS.panelBorder);
      addFace(this, x, CARD.y - 6, c, { scale: 1.7, flip: true });
      this.add.text(x, CARD.y + CARD.h / 2 - 12, c.name.split(' ')[0].slice(0, 9), textStyle(7, COLORS.text, OUTLINE)).setOrigin(0.5);
      return { bg, x };
    });
  }

  // --- Estado ----------------------------------------------------------------

  /** Dibuja los bordes de las tarjetas, los dos personajes y los textos. */
  refresh() {
    const mySlot = this.isHost ? 0 : 1;
    this.cards.forEach((card, i) => {
      const id = ROSTER[i].id;
      const isMine = i === this.idx;
      const isTheirs = this.theirs.id === id;
      const color = isMine ? COLORS.cyanHex : isTheirs ? COLORS.orangeHex : COLORS.panelBorder;
      card.bg.setStrokeStyle(isMine || isTheirs ? 4 : 2, color);
    });
    const picks = [null, null];
    picks[mySlot] = this.mine;
    picks[1 - mySlot] = this.theirs;
    picks.forEach((pick, slot) => this.paintSide(slot, pick, slot === mySlot));

    const both = this.mine.ready && this.theirs.ready;
    this.status.setText(both ? '¡LOS DOS LISTOS!' : this.mine.ready ? 'ESPERANDO A TU RIVAL...' : this.theirs.id ? '' : 'ESPERANDO A TU RIVAL...');
  }

  paintSide(slot, pick, itsMe) {
    const side = this.sideLabels[slot];
    const x = slot === 0 ? 200 : GAME_WIDTH - 200;
    const id = pick.id;
    if (side.shown !== id) {
      side.sprite?.destroy();
      side.sprite = id ? addFighter(this, x, FLOOR, getCharacter(id), { scale: 2.6, flip: slot === 1 }) : null;
      side.shown = id;
    }
    side.name.setText(id ? getCharacter(id).name : '???');
    side.state.setText(`${itsMe ? '(TU) ' : ''}${pick.ready ? 'LISTO' : id ? 'ELIGIENDO...' : 'ESPERANDO...'}`).setColor(pick.ready ? COLORS.orange : COLORS.cyan);
  }

  sendPick() {
    if (this.started) return;
    this.net.send(MSG.PICK, { id: this.mine.id, ready: this.mine.ready });
  }

  onPick(p) {
    this.theirs = { id: p.id, ready: Boolean(p.ready) };
    this.refresh();
    this.maybeStart();
  }

  /** Solo el anfitrión da la salida: sortea el escenario y avisa al invitado. */
  maybeStart() {
    if (!this.isHost || this.started || !(this.mine.ready && this.theirs.ready)) return;
    const stage = STAGES[Math.floor(Math.random() * STAGES.length)];
    const start = { p1: this.mine.id, p2: this.theirs.id, stage };
    this.net.send(MSG.START, start);
    this.goDuelo(start);
  }

  // --- Teclado y salidas -----------------------------------------------------

  onKey(e) {
    if (this.leaving || this.started) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      if (this.mine.ready) return; // para cambiar de personaje hay que quitar el "listo"
      this.idx = (this.idx + (e.key === 'ArrowRight' ? 1 : ROSTER.length - 1)) % ROSTER.length;
      this.mine.id = ROSTER[this.idx].id;
      this.sendPick();
      this.refresh();
    } else if (e.key === 'Enter' || e.key === 'a' || e.key === 'A') {
      this.mine.ready = !this.mine.ready;
      this.sendPick();
      this.refresh();
      this.maybeStart();
    } else if (e.key === 'Escape') {
      this.net.leave();
      this.go('Title');
    }
  }

  goDuelo(start) {
    if (this.started) return;
    this.started = true;
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Duelo', start));
  }

  rivalLeft() {
    if (this.leaving || this.started) return;
    this.leaving = true;
    this.status.setText('EL RIVAL SALIO DE LA SALA').setColor(COLORS.red);
    this.net.leave();
    this.time.delayedCall(1800, () => this.scene.start('Lobby'));
  }

  go(key) {
    this.leaving = true;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}
