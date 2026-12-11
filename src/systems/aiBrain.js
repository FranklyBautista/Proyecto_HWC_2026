/**
 * Cerebro de un rival controlado por la IA.
 *
 * Lógica pura (sin Phaser). Cada cuadro recibe una "observación" del combate y
 * devuelve órdenes con la misma forma que el teclado del jugador, para que
 * `Fighter` no distinga quién lo controla.
 *
 *   Observación: {
 *     self: { x, hp, maxHp, state, onGround },
 *     foe:  { x, hp, maxHp, state, onGround },
 *   }
 *   state: 'idle' | 'walk' | 'crouch' | 'jump' | 'block' | 'attack' | 'hit' | 'ko'
 *
 *   Órdenes: { move: -1 | 0 | 1, jump, crouch, block, attack: null | id del golpe }
 *   move es la dirección en pantalla (-1 izquierda, 1 derecha).
 *
 * Qué hace que un piso sea más difícil que otro (ver `difficulty.js`):
 *   - Ve tarde: percibe al jugador con `reactionMs` de retraso.
 *   - Defiende: al ver un golpe en rango, bloquea con `blockChance`.
 *   - Castiga: al ver un golpe fallado, entra y pega con `punishChance`.
 *   - Antiaéreo: al ver un salto cerca, golpe fuerte con `antiAirChance`.
 *   - Neutral: cada `thinkEveryMs` decide avanzar, retroceder, esperar o atacar
 *     según `aggression`, `preferredDistance` y `attackCooldownMs`; a veces se
 *     equivoca (`mistakeChance`).
 */
import { adaptiveFactor, adaptProfile, BOSS_PHASE_2_AT } from './difficulty.js';

export const ATTACKS = {
  punchLight: 'punch_light',
  punchHeavy: 'punch_heavy',
  kickLight: 'kick_light',
  kickHeavy: 'kick_heavy',
};

/**
 * Distancias en px entre los pies de ambos luchadores. Son provisionales:
 * cuando exista `src/data/moves.js`, pasar los alcances reales en `opts.ranges`.
 */
export const DEFAULT_RANGES = {
  punch: 95, // alcance de los puñetazos
  kick: 120, // alcance de las patadas
  threat: 140, // a esta distancia un golpe del jugador puede tocar a la IA
  antiAir: 130, // salto del jugador que la IA intenta recibir con un golpe
};

/** Cuánto recuerda la IA de lo que vio (además de su retraso de reacción). */
const HISTORY_EXTRA_MS = 500;
/** Ventana para castigar un golpe fallado. */
const PUNISH_WINDOW_MS = 600;
/** Cada cuánto se recalcula el ajuste en vivo. */
const ADAPT_EVERY_MS = 1000;

const BUSY_STATES = ['attack', 'hit', 'ko'];

export const NO_COMMANDS = Object.freeze({ move: 0, jump: false, crouch: false, block: false, attack: null });

export class AiBrain {
  /**
   * @param {object} profile  perfil de `getDifficulty()`
   * @param {object} [opts]
   * @param {() => number} [opts.rng=Math.random]  aleatoriedad (inyectable para pruebas)
   * @param {object} [opts.ranges=DEFAULT_RANGES]
   * @param {boolean} [opts.adaptive=true]  ajuste en vivo según quién va ganando
   */
  constructor(profile, { rng = Math.random, ranges = DEFAULT_RANGES, adaptive = true } = {}) {
    this.baseProfile = profile;
    this.profile = profile;
    this.rng = rng;
    this.ranges = { ...DEFAULT_RANGES, ...ranges };
    this.adaptive = adaptive;
    /** 1 normal; 2 cuando el jefe se enfurece. La escena puede leerlo para mostrar un aviso. */
    this.phase = 1;
    this.reset();
  }

  /** Olvida todo (p. ej. al empezar un nuevo round). */
  reset() {
    this.history = [];
    this.lastSeen = null;
    this.blocking = false;
    this.punishUntil = 0;
    this.pendingAttack = null;
    this.intentMove = 0; // -1 alejarse, 0 quieto, 1 acercarse (relativo al jugador)
    this.intentUntil = 0;
    this.nextThinkAt = 0;
    this.lastAttackAt = -Infinity;
    this.nextAdaptAt = 0;
  }

  /**
   * Decide las órdenes de este cuadro.
   * @param {object} obs  observación del combate (ver arriba)
   * @param {number} now  tiempo en ms (p. ej. `scene.time.now`)
   */
  update(obs, now) {
    const { self, foe } = obs;
    this.remember(foe, now);
    this.updatePhase(self);
    this.updateAdaptive(self, foe, now);

    if (BUSY_STATES.includes(self.state) || foe.state === 'ko') {
      this.blocking = false;
      return { ...NO_COMMANDS };
    }

    const seen = this.perceive(now);
    const toFoe = Math.sign(seen.x - self.x) || 1; // dirección en pantalla hacia el jugador
    const dist = Math.abs(seen.x - self.x);
    this.react(seen, dist, now);
    this.lastSeen = seen;

    const cmd = { ...NO_COMMANDS };

    // 1. Defensa: mantiene el bloqueo mientras vea el golpe.
    if (this.blocking) {
      if (seen.state === 'attack') {
        cmd.block = true;
        return cmd;
      }
      this.blocking = false;
    }

    // 2. Golpe ya decidido (antiaéreo o ataque de la fase neutral).
    if (this.pendingAttack && now - this.lastAttackAt >= this.profile.attackCooldownMs * 0.5) {
      cmd.attack = this.pendingAttack;
      this.pendingAttack = null;
      this.lastAttackAt = now;
      return cmd;
    }

    // 3. Castigo: entra y pega rápido.
    if (now < this.punishUntil) {
      if (dist <= this.ranges.punch) {
        cmd.attack = ATTACKS.punchLight;
        this.punishUntil = 0;
        this.lastAttackAt = now;
      } else {
        cmd.move = toFoe;
      }
      return cmd;
    }

    // 4. Neutral.
    if (now >= this.nextThinkAt) {
      this.think(dist, now);
      this.nextThinkAt = now + this.profile.thinkEveryMs * (0.8 + this.rng() * 0.4);
    }
    if (now < this.intentUntil) cmd.move = this.intentMove * toFoe;
    return cmd;
  }

  /** Guarda lo que hace el jugador para "verlo" más tarde. */
  remember(foe, now) {
    this.history.push({ t: now, x: foe.x, state: foe.state, onGround: foe.onGround });
    const keepFrom = now - this.profile.reactionMs - HISTORY_EXTRA_MS;
    while (this.history.length > 1 && this.history[1].t <= keepFrom) this.history.shift();
  }

  /** Lo que la IA "ve": el jugador tal como estaba hace `reactionMs`. */
  perceive(now) {
    const target = now - this.profile.reactionMs;
    let seen = this.history[0];
    for (const h of this.history) {
      if (h.t <= target) seen = h;
      else break;
    }
    return seen;
  }

  /** Reacciona a lo que acaba de empezar a ver: un golpe o un salto. */
  react(seen, dist, now) {
    const prev = this.lastSeen;
    const startedAttack = seen.state === 'attack' && prev?.state !== 'attack';
    const startedJump = seen.state === 'jump' && prev?.state !== 'jump';

    if (startedAttack) {
      if (dist <= this.ranges.threat) {
        if (this.roll(this.profile.blockChance)) this.blocking = true;
      } else if (this.roll(this.profile.punishChance)) {
        this.punishUntil = now + PUNISH_WINDOW_MS; // el golpe no llega: es un hueco
      }
    }
    if (startedJump && dist <= this.ranges.antiAir && this.roll(this.profile.antiAirChance)) {
      this.pendingAttack = ATTACKS.punchHeavy;
    }
  }

  /** Decisión de la fase neutral. */
  think(dist, now) {
    const p = this.profile;
    this.intentUntil = now + p.thinkEveryMs;

    if (this.roll(p.mistakeChance)) {
      this.intentMove = [-1, 0, 1][Math.floor(this.rng() * 3)];
      return;
    }

    const canAttack = now - this.lastAttackAt >= p.attackCooldownMs;
    if (canAttack && dist <= this.ranges.kick && this.roll(p.aggression)) {
      this.intentMove = 0;
      this.pendingAttack = this.pickAttack(dist);
      return;
    }

    const margin = 25;
    if (dist > p.preferredDistance + margin) {
      this.intentMove = this.roll(0.3 + p.aggression * 0.7) ? 1 : 0;
    } else if (dist < p.preferredDistance - margin) {
      this.intentMove = this.roll(1 - p.aggression) ? -1 : 0;
    } else {
      this.intentMove = 0;
    }
  }

  /** Puñetazo si está cerca; patada si está más lejos. Fuerte según `heavyRatio`. */
  pickAttack(dist) {
    const heavy = this.roll(this.profile.heavyRatio);
    if (dist <= this.ranges.punch && this.rng() < 0.6) {
      return heavy ? ATTACKS.punchHeavy : ATTACKS.punchLight;
    }
    return heavy ? ATTACKS.kickHeavy : ATTACKS.kickLight;
  }

  /** El jefe pasa a la fase 2 una sola vez, al bajar de la mitad de vida. */
  updatePhase(self) {
    const phase2 = this.baseProfile.phase2;
    if (this.phase === 1 && phase2 && self.hp / self.maxHp < BOSS_PHASE_2_AT) {
      this.phase = 2;
      this.baseProfile = phase2;
      this.profile = phase2;
      this.nextAdaptAt = 0;
    }
  }

  updateAdaptive(self, foe, now) {
    if (!this.adaptive || now < this.nextAdaptAt) return;
    this.nextAdaptAt = now + ADAPT_EVERY_MS;
    const factor = adaptiveFactor(foe.hp / foe.maxHp, self.hp / self.maxHp);
    this.profile = adaptProfile(this.baseProfile, factor);
  }

  roll(chance) {
    return this.rng() < chance;
  }
}
