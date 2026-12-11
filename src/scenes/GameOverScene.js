import Phaser from 'phaser';
import { stopMusic } from '../music.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, textStyle } from '../config.js';
import { PLAYER, TOWER } from '../data/fighters.js';
import { addFighter } from '../fx.js';
import { onAnyInput, blink } from '../input.js';
import { createBackdrop } from '../backdrop.js';
import { newGame } from '../progress.js';
import { addScore } from '../hud.js';
import { getRecords, addRecord, getLastName, setLastName } from '../records.js';
import { qualifies } from '../systems/records.js';
import { addRecordsTable, addNameEntry } from '../recordsTable.js';
import { playSfx } from '../audio.js';

const CX = GAME_WIDTH / 2;
const FLOOR = 430;

/**
 * Final de la partida: GAME OVER (sin vidas) o torre completada (jefe vencido).
 *
 * Recibe `{ victory, score, floor, items, lives }`:
 *   - score: puntaje final (ya incluye el bonus de `items`).
 *   - floor: piso donde terminó (0 a 3).
 *   - items: bonus del final, p. ej. `[{ label: 'VIDAS RESTANTES', points: 2000 }]`.
 * Si el puntaje entra en el top 5, pide las iniciales y lo guarda (ver src/records.js);
 * después muestra la tabla con el récord nuevo resaltado.
 *
 * Cualquier botón empieza una partida nueva en la torre; Esc, en el inicio.
 */
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create({ victory = false, score = 0, floor = 0, items = [], lives = 0 } = {}) {
    stopMusic(); // suena el jingle de final (audio)
    this.leaving = false;
    // La partida terminó: se borra ya, para que cerrar el juego aquí no deje una partida muerta.
    newGame(this.registry);
    this.summary = { victory, score, floor, lives };

    this.updateBackdrop = createBackdrop(this, { rainAlpha: victory ? 0.12 : 0.05 });
    this.cameras.main.fadeIn(400, 0, 0, 0);

    const rival = TOWER[Phaser.Math.Clamp(floor, 0, TOWER.length - 1)];
    const floorLine = this.add.graphics();
    floorLine.lineStyle(2, victory ? COLORS.cyanHex : COLORS.redHex, 0.5).lineBetween(0, FLOOR, GAME_WIDTH, FLOOR);
    this.add.ellipse(130, FLOOR, 140, 20, 0x000000, 0.45);
    const rivalX = victory ? 800 : 830; // en K.O. el sprite es más ancho
    this.add.ellipse(rivalX, FLOOR, 150, 20, 0x000000, 0.45);
    // El ganador celebra; el perdedor queda en K.O. (a los lados, para dejar sitio a la tabla).
    addFighter(this, 130, FLOOR, PLAYER, { scale: 2.6, anim: victory ? 'victory' : 'ko' });
    addFighter(this, rivalX, FLOOR, rival, { scale: 2.6, flip: true, anim: victory ? 'ko' : 'victory' });

    const title = this.add
      .text(CX, 90, victory ? '¡TORRE COMPLETADA!' : 'GAME OVER', textStyle(victory ? 36 : 56, victory ? COLORS.orange : COLORS.red, {
        stroke: '#000',
        strokeThickness: 10,
      }))
      .setOrigin(0.5)
      .setScale(0.3)
      .setAlpha(0);
    this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 500, ease: 'Back.Out' });
    if (!victory) this.cameras.main.shake(250, 0.006);
    playSfx(this, victory ? 'tower_clear' : 'gameover');

    const reached = victory ? 'VENCISTE AL JEFE FINAL' : rival.boss ? 'CAISTE ANTE EL JEFE FINAL' : `LLEGASTE AL NIVEL ${floor + 1} DE ${TOWER.length}`;
    this.add.text(CX, 150, reached, textStyle(12, COLORS.cyan, { stroke: '#000', strokeThickness: 4 })).setOrigin(0.5);

    const outline = { stroke: '#000', strokeThickness: 4 };
    items.forEach((item, i) => {
      const y = 190 + i * 20;
      this.add.text(CX - 140, y, item.label, textStyle(10, COLORS.text, outline)).setOrigin(0, 0.5);
      this.add.text(CX + 140, y, `+${item.points}`, textStyle(10, COLORS.cyan, outline)).setOrigin(1, 0.5);
    });
    this.add.text(CX, 222, 'PUNTAJE FINAL', textStyle(10, COLORS.dim)).setOrigin(0.5);
    const total = addScore(this, CX, 250, score, { originX: 0.5, size: 20, depth: 1 });
    this.tweens.add({ targets: total, scale: 1.08, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Récords: si el puntaje entra, primero las iniciales; luego la tabla.
    const records = getRecords();
    if (qualifies(records, score)) {
      this.time.delayedCall(900, () =>
        addNameEntry(this, CX, 360, getLastName(), (name) => {
          setLastName(name);
          const { list, rank } = addRecord({ name, score, floor, victory });
          this.showTable(list, rank);
        }),
      );
    } else {
      this.time.delayedCall(600, () => this.showTable(records, -1));
    }
  }

  /** Tabla de récords y, ya sin nada que escribir, "cualquier botón para reiniciar". */
  showTable(list, highlight) {
    const table = addRecordsTable(this, CX, 300, list, { highlight }).setAlpha(0);
    this.tweens.add({ targets: table, alpha: 1, duration: 300 });

    const outline = { stroke: '#000', strokeThickness: 4 };
    const prompt = this.add
      .text(CX, 497, 'PRESIONA CUALQUIER BOTON PARA REINICIAR', textStyle(12, COLORS.text, outline))
      .setOrigin(0.5)
      .setAlpha(0);
    this.add.text(CX, 524, 'ESC: VOLVER AL INICIO', textStyle(8, COLORS.dim)).setOrigin(0.5);
    this.time.delayedCall(700, () => blink(this, prompt.setAlpha(1)));

    this.input.keyboard.once('keydown-ESC', () => this.go('Title'));
    onAnyInput(this, () => this.go('Tower'), { delay: 700 });
  }

  go(key) {
    if (this.leaving) return;
    this.leaving = true;
    // Esc vuelve al inicio; cualquier otro botón reinicia la partida.
    playSfx(this, key === 'Title' ? 'ui_back' : 'ui_confirm');
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }

  update(_t, delta) {
    this.updateBackdrop(delta);
  }
}
