import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { createBackdrop } from '../backdrop.js';
import { blink } from '../input.js';
import { getDueloNet } from '../net/session.js';
import { playMusic } from '../music.js';

const CX = GAME_WIDTH / 2;
const OPTIONS = ['CREAR SALA', 'UNIRSE A UNA SALA', 'VOLVER'];
const OUTLINE = { stroke: '#000', strokeThickness: 4 };

/** Avisos para el jugador según el error que devuelve el servidor. */
const ERRORS = {
  'no-existe': 'ESA SALA NO EXISTE',
  llena: 'LA SALA ESTA LLENA',
  'sin-servidor': 'EL DUELO SOLO FUNCIONA CON NPM RUN DEV',
  timeout: 'EL SERVIDOR NO RESPONDE',
  'sin-sala': 'NO ESTAS EN NINGUNA SALA',
};

/**
 * Lobby del duelo: crear una sala (anfitrión) o unirse a una con su código (invitado).
 * Cuando hay dos personas en la sala se pasa a elegir personaje.
 */
export class LobbyScene extends Phaser.Scene {
  constructor() {
    super('Lobby');
  }

  create() {
    this.leaving = false;
    playMusic(this, 'menu'); // vuelve el tema del menú (tras una revancha la música de combate se apagó)
    this.mode = 'menu'; // 'menu' | 'esperando' | 'codigo'
    this.net = getDueloNet(this.registry);
    this.net.leave(); // por si veníamos de un duelo anterior
    this.net.onRivalUnido(() => this.go('Select'));
    this.net.onRivalSalio(() => {});

    this.updateBackdrop = createBackdrop(this, { image: 'menu_bg', shade: 0.55, rain: 18, rainAlpha: 0.12 });
    this.cameras.main.fadeIn(250, 0, 0, 0);

    this.add
      .text(CX, 58, 'DUELO EN RED', textStyle(30, COLORS.orange, { stroke: '#2a1405', strokeThickness: 8 }))
      .setOrigin(0.5);
    this.add
      .text(CX, 98, '1 CONTRA 1 · UNA LAPTOP CADA UNO', textStyle(10, COLORS.cyan, OUTLINE))
      .setOrigin(0.5);
    this.add.rectangle(CX, 290, 580, 300, COLORS.bgDeep, 0.93).setStrokeStyle(2, COLORS.cyanHex);

    this.content = this.add.container(0, 0);
    this.msg = this.add.text(CX, 452, '', textStyle(10, COLORS.red, OUTLINE)).setOrigin(0.5);
    this.footer = this.add.text(CX, GAME_HEIGHT - 18, '', textStyle(8, COLORS.dim, OUTLINE)).setOrigin(0.5);

    this.input.keyboard.on('keydown', (e) => this.onKey(e));
    this.showMenu();
  }

  // --- Pantallas del lobby ---------------------------------------------------

  clear() {
    this.content.removeAll(true);
    this.msg.setText('');
  }

  say(text, y, size, color = COLORS.text, extra = {}) {
    const t = this.add.text(CX, y, text, textStyle(size, color, { ...OUTLINE, ...extra })).setOrigin(0.5);
    this.content.add(t);
    return t;
  }

  showMenu() {
    this.clear();
    this.mode = 'menu';
    this.selected = 0;
    this.footer.setText('ARRIBA/ABAJO: ELEGIR · ENTER: CONFIRMAR · ESC: VOLVER');
    this.optTexts = OPTIONS.map((label, i) => this.say(label, 200 + i * 56, 16));
    this.paintMenu();
  }

  paintMenu() {
    this.optTexts.forEach((t, i) => t.setColor(i === this.selected ? COLORS.orange : COLORS.text).setText(`${i === this.selected ? '> ' : '  '}${OPTIONS[i]}`));
  }

  showWaiting(code) {
    this.clear();
    this.mode = 'esperando';
    this.footer.setText('ESC: CANCELAR LA SALA');
    this.say('CODIGO DE LA SALA', 170, 11, COLORS.cyan);
    this.say(code, 235, 56, COLORS.orange, { strokeThickness: 8 });
    this.say('TU RIVAL ABRE ESTA DIRECCION:', 305, 9, COLORS.dim);
    this.say(window.location.origin, 330, 12, COLORS.text);
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      this.say('USA LA DIRECCION "NETWORK" QUE MUESTRA NPM RUN DEV', 356, 8, COLORS.red);
    }
    const waiting = this.say('ESPERANDO RIVAL...', 405, 12, COLORS.cyan);
    blink(this, waiting);
  }

  showCodeEntry() {
    this.clear();
    this.mode = 'codigo';
    this.digits = '';
    this.footer.setText('NUMEROS: ESCRIBIR · BORRAR: CORREGIR · ENTER: UNIRSE · ESC: ATRAS');
    this.say('ESCRIBE EL CODIGO DE LA SALA', 180, 11, COLORS.cyan);
    this.slots = this.say('', 260, 48, COLORS.orange, { strokeThickness: 8 });
    this.say('LO VE EL ANFITRION EN SU PANTALLA', 340, 8, COLORS.dim);
    this.paintCode();
  }

  paintCode() {
    const chars = this.digits.padEnd(4, '_').split('');
    this.slots.setText(chars.join(' '));
  }

  // --- Teclado ---------------------------------------------------------------

  onKey(e) {
    if (this.leaving) return;
    if (this.mode === 'menu') {
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        this.selected = (this.selected + (e.key === 'ArrowDown' ? 1 : OPTIONS.length - 1)) % OPTIONS.length;
        this.paintMenu();
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (this.selected === 0) this.createRoom();
        else if (this.selected === 1) this.showCodeEntry();
        else this.go('Title');
      } else if (e.key === 'Escape') this.go('Title');
    } else if (this.mode === 'esperando') {
      if (e.key === 'Escape') {
        this.net.leave();
        this.showMenu();
      }
    } else if (this.mode === 'codigo') {
      if (/^[0-9]$/.test(e.key) && this.digits.length < 4) {
        this.digits += e.key;
        this.paintCode();
      } else if (e.key === 'Backspace') {
        this.digits = this.digits.slice(0, -1);
        this.paintCode();
      } else if (e.key === 'Enter') this.joinRoom();
      else if (e.key === 'Escape') this.showMenu();
    }
  }

  // --- Red -------------------------------------------------------------------

  createRoom() {
    this.msg.setText('');
    this.net
      .crear()
      .then(({ code }) => this.showWaiting(code))
      .catch((err) => this.fail(err));
  }

  joinRoom() {
    if (this.digits.length < 4) return this.msg.setText('ESCRIBE LOS 4 DIGITOS');
    this.msg.setText('');
    this.net
      .unir(this.digits)
      .then(() => this.go('Select'))
      .catch((err) => this.fail(err));
  }

  fail(err) {
    this.msg.setText(ERRORS[err.message] ?? 'NO SE PUDO CONECTAR');
    if (this.mode === 'esperando') this.showMenu();
    if (this.mode === 'menu') this.msg.setText(ERRORS[err.message] ?? 'NO SE PUDO CONECTAR');
  }

  go(key) {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(250, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}
