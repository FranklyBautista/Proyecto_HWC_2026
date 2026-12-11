import { addFighter } from '../fx.js';
import { COLORS } from '../config.js';
import { MOVES, BLOCK_FACTOR } from '../data/moves.js';
import { bodyBox, attackBox, calcDamage, applyDamage } from '../systems/combat.js';
import { tickBuffs } from '../systems/powerups.js';
import { whooshSound } from '../systems/sfx.js';
import { playSfx } from '../audio.js';

const WALK_SPEED = 230; // px/s
// Salto: sube ~230 px (los pies pasan a la altura de la cabeza del rival sin salirse de
// la pantalla) y avanza ~225 px en el aire (más que el ancho de los dos cuerpos juntos,
// ~155 px), así se puede pasar por encima del rival y caer a su espalda.
const GRAVITY = 3000; // px/s²
const JUMP_SPEED = 1175; // px/s hacia arriba
const AIR_SPEED = 290; // px/s de avance en el aire
const BUFFER_MS = 160; // un botón pulsado un poco antes de poder actuar no se pierde
/**
 * Límites de la arena (px). Un luchador caído en KO sobresale hacia atrás hasta 40 px de sprite
 * (128 px a escala 3,2; 144 px el jefe a 3,6), así que se deja ese margen en cada lado
 * para que no se corte en el borde de la pantalla (960 px).
 */
export const ARENA = { min: 150, max: 810 };

/**
 * Un luchador (el chigüire o un rival).
 *
 * Es una máquina de estados: solo está en UN estado a la vez.
 *   idle · walk · crouch · block   -> "libre": puede recibir órdenes
 *   jump                           -> en el aire
 *   attack -> recover              -> golpeando y recuperándose
 *   hit                            -> aturdido por un golpe
 *   ko · victory                   -> fin del combate
 *
 * No sabe quién lo controla: cada frame recibe una "intención"
 *   { left, right, jump, crouch, block, attack }
 * que viene del teclado (jugador) o de la IA (rival).
 */
export class Fighter {
  /**
   * `damageMult` y `speedMult` vienen del perfil de dificultad (solo para el rival):
   * multiplican el daño de sus golpes y su velocidad al caminar y saltar.
   */
  constructor(scene, { data, x, floorY, facing, scale, maxHp, damageMult = 1, speedMult = 1 }) {
    this.scene = scene;
    this.data = data;
    this.sheet = data.sprite;
    this.meta = scene.cache.json.get(`${data.sprite}_meta`);
    this.x = x;
    this.y = floorY;
    this.floorY = floorY;
    this.facing = facing;
    this.scale = scale;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.baseDamageMult = damageMult;
    this.baseSpeedMult = speedMult;
    this.damageBoost = 1;
    this.speedBoost = 1;
    this.buffs = {};
    this.jumpDir = 0; // dirección tomada al despegar (-1, 0 o 1)

    this.state = 'idle';
    this.vy = 0; // velocidad vertical
    this.kvx = 0; // empujón horizontal por golpes
    this.timer = 0; // ms que quedan de aturdimiento o recuperación
    this.move = null; // golpe en curso
    this.didHit = false; // el golpe en curso ya acertó (solo duele una vez)
    this.currentAnim = null;
    this.animSeq = 0; // cuántas animaciones se han reproducido (para el duelo en red)
    this.bufAttack = null;
    this.bufAttackT = 0;
    this.bufJumpT = 0;

    // Juice visual: escala elástica (squash & stretch), estela y escudo de bloqueo.
    this.sx = 1;
    this.sy = 1;
    this.ghostTimer = 0;

    this.sprite = addFighter(scene, x, floorY, data, { scale, flip: facing < 0 });
    this.shield = scene.add
      .rectangle(x, floorY - 78, 8, 92, COLORS.cyanHex, 0.72)
      .setStrokeStyle(2, 0xdcfaff, 0.9)
      .setDepth(12)
      .setVisible(false);
    this.currentAnim = 'idle';
  }

  get damageMult() {
    return this.baseDamageMult * this.damageBoost;
  }

  set damageMult(v) {
    this.baseDamageMult = v;
  }

  get speedMult() {
    return this.baseSpeedMult * this.speedBoost;
  }

  set speedMult(v) {
    this.baseSpeedMult = v;
  }

  get isKO() {
    return this.state === 'ko';
  }

  /** ¿Puede recibir órdenes ahora? */
  get free() {
    return this.state === 'idle' || this.state === 'walk' || this.state === 'crouch' || this.state === 'block';
  }

  /** Avanza al luchador `dt` milisegundos. `foe` es el rival (para mirar hacia él). */
  update(dt, intent, foe) {
    const s = dt / 1000;
    this.timer = Math.max(0, this.timer - dt);
    const buffState = tickBuffs(this, dt);
    this.speedBoost = buffState.speedBoost;
    this.damageBoost = buffState.damageBoost;
    this.readBuffers(dt, intent);

    if (this.state !== 'ko' && this.state !== 'victory') {
      // Siempre mira al rival, salvo mientras está aturdido.
      if (this.free || this.state === 'recover' || this.state === 'jump') {
        this.facing = foe.x >= this.x ? 1 : -1;
      }
      if (this.state === 'attack' && !this.sprite.anims.isPlaying) {
        this.state = 'recover';
        this.timer = this.move.recovery;
      }
      if ((this.state === 'recover' || this.state === 'hit') && this.timer <= 0) this.state = 'idle';

      if (this.free) this.control(intent, s);
      // En el aire: se puede corregir con las flechas; si no se toca nada (la IA no da
      // órdenes en el aire), sigue la dirección con que despegó.
      else if (this.state === 'jump') this.x += (this.dir(intent) || this.jumpDir) * AIR_SPEED * this.speedMult * s;
    }

    this.physics(s);
    this.updateJuice(dt);
    this.sprite
      .setPosition(this.x, this.y)
      .setFlipX(this.facing < 0)
      .setScale(this.scale * this.sx, this.scale * this.sy);
  }

  // --- Órdenes -------------------------------------------------------------

  dir(intent) {
    return (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
  }

  /** Guarda un ataque o salto pulsado hace un instante, por si todavía no se puede actuar. */
  readBuffers(dt, intent) {
    this.bufAttackT = Math.max(0, this.bufAttackT - dt);
    this.bufJumpT = Math.max(0, this.bufJumpT - dt);
    if (intent.attack) {
      this.bufAttack = intent.attack;
      this.bufAttackT = BUFFER_MS;
    }
    if (intent.jump) this.bufJumpT = BUFFER_MS;
  }

  control(intent, s) {
    const dir = this.dir(intent);
    if (this.bufAttackT > 0 && this.bufAttack) return this.startAttack(this.bufAttack);
    if (this.bufJumpT > 0) return this.startJump(dir);
    if (intent.block) return this.setGround('block', 'block');
    if (intent.crouch) return this.setGround('crouch', 'crouch');
    if (dir !== 0) {
      this.x += dir * WALK_SPEED * this.speedMult * s;
      return this.setGround('walk', 'walk');
    }
    return this.setGround('idle', 'idle');
  }

  setGround(state, anim) {
    this.state = state;
    this.loop(anim);
  }

  startJump(dir = 0) {
    this.bufJumpT = 0;
    this.jumpDir = dir;
    this.state = 'jump';
    this.vy = -JUMP_SPEED;
    this.squash(0.88, 1.13);
    this.spawnDust(this.x, this.floorY, 4);
    this.force('jump');
    playSfx(this.scene, 'jump', { x: this.x });
  }

  startAttack(id) {
    this.bufAttack = null;
    this.bufAttackT = 0;
    this.state = 'attack';
    this.move = MOVES[id];
    this.didHit = false;
    if (id.endsWith('_heavy') || id === 'special') {
      this.squash(1.1, 0.92);
      this.spawnAfterimage(id === 'special' ? COLORS.orangeHex : (this.data.accentHex ?? COLORS.cyanHex));
    }
    this.force(this.move.anim);
    playSfx(this.scene, whooshSound(this.move), { x: this.x });
  }

  // --- Golpes --------------------------------------------------------------

  /** Caja del golpe, solo durante el cuadro activo de la animación y si aún no acertó. */
  getAttackBox() {
    if (this.state !== 'attack' || this.didHit || this.move.projectile) return null;
    const info = this.meta.animations[this.move.anim];
    const frame = (this.sprite.anims.currentFrame?.index ?? 1) - 1; // 0 = primer cuadro
    if (frame !== info.activeFrame) return null;
    return attackBox(this.x, this.y, this.facing, info.hitPoint, this.meta.origin, this.move.hitSize, this.scale);
  }

  /** Si el ataque actual lanza proyectil y llegó a su cuadro activo, devuelve el punto de salida una sola vez. */
  consumeProjectileSpawn() {
    if (this.state !== 'attack' || this.didHit || !this.move?.projectile) return null;
    const info = this.meta.animations[this.move.anim];
    const frame = (this.sprite.anims.currentFrame?.index ?? 1) - 1;
    if (frame !== info.activeFrame) return null;
    this.didHit = true;
    const pt = info.projectileSpawn ?? { x: 68, y: 66 };
    return {
      x: this.x + (pt.x - this.meta.origin.x) * this.scale * this.facing,
      y: this.y + (pt.y - this.meta.origin.y) * this.scale,
      facing: this.facing,
      move: this.move,
    };
  }

  /** Caja del cuerpo: donde puede recibir golpes. */
  getBodyBox() {
    return bodyBox(this.x, this.y, this.scale, this.state === 'crouch');
  }

  /**
   * Recibe un golpe. `dir` es hacia dónde lo empuja (la dirección en que mira quien golpea)
   * y `damageMult`, el multiplicador de daño de quien golpea.
   * Devuelve { damage, blocked, ko }.
   */
  receiveHit(move, dir, damageMult = 1) {
    const blocked = this.state === 'block';
    const damage = calcDamage(Math.max(1, Math.round(move.damage * damageMult)), blocked, BLOCK_FACTOR);
    this.hp = applyDamage(this.hp, damage);
    this.kvx = dir * move.knockback * (blocked ? 0.4 : 1);
    this.bufAttack = null;
    this.bufAttackT = 0;

    if (this.hp <= 0) {
      this.state = 'ko';
      this.force('ko');
      return { damage, blocked, ko: true };
    }
    if (!blocked) {
      this.state = 'hit';
      this.timer = move.hitstun;
      this.squash(0.86, 1.12);
      this.force('hit');
    } else {
      this.squash(0.92, 1.06);
    }
    return { damage, blocked, ko: false };
  }

  /** Destello blanco breve al recibir un golpe. */
  flash() {
    this.sprite.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => this.sprite.clearTint());
  }

  win() {
    if (this.isKO) return;
    this.state = 'victory';
    this.force('victory');
  }

  // --- Física y animación --------------------------------------------------

  physics(s) {
    this.x += this.kvx * s;
    this.kvx *= Math.exp(-s * 8); // el empujón se apaga solo
    if (this.y < this.floorY || this.vy < 0) {
      this.vy += GRAVITY * s;
      this.y += this.vy * s;
      if (this.y >= this.floorY) {
        this.y = this.floorY;
        this.vy = 0;
        this.squash(1.14, 0.86);
        this.spawnDust(this.x, this.floorY, 5);
        playSfx(this.scene, 'land', { x: this.x });
        if (this.state === 'jump') {
          this.state = 'idle';
          this.currentAnim = null;
        }
      }
    }
    this.x = Math.min(Math.max(this.x, ARENA.min), ARENA.max);
  }

  // --- Juice visual (squash & stretch, afterimage, polvo, escudo) ----------

  squash(sx, sy) {
    this.sx = sx;
    this.sy = sy;
  }

  updateJuice(dt) {
    // Vuelve suavemente a escala 1×1.
    const k = Math.min(1, (dt / 1000) * 14);
    this.sx += (1 - this.sx) * k;
    this.sy += (1 - this.sy) * k;

    // Escudo pixelado cian frente al luchador mientras bloquea.
    const blocking = this.state === 'block';
    this.shield.setVisible(blocking);
    if (blocking) {
      this.shield.setPosition(this.x + this.facing * 52, this.y - 78);
    }

    // Estela fantasma continua cuando tiene TURBO o OVERCLOCK activo y se mueve/ataca.
    this.ghostTimer -= dt;
    const moving = this.state === 'walk' || this.state === 'jump' || this.state === 'attack';
    if (this.ghostTimer <= 0 && moving && (this.speedBoost > 1 || this.damageBoost > 1)) {
      this.ghostTimer = 90;
      this.spawnAfterimage(this.damageBoost > 1 ? COLORS.orangeHex : COLORS.cyanHex);
    }
  }

  /** Copia fantasma translúcida que se desvanece detrás del luchador. */
  spawnAfterimage(tint = COLORS.cyanHex) {
    const frameName = this.sprite.frame?.name ?? 0;
    const ghost = this.scene.add
      .image(this.x, this.y, this.sheet, frameName)
      .setOrigin(this.sprite.originX, this.sprite.originY)
      .setScale(this.scale * this.sx, this.scale * this.sy)
      .setFlipX(this.facing < 0)
      .setTintFill(tint)
      .setAlpha(0.42)
      .setDepth(this.sprite.depth - 1);
    this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 140, onComplete: () => ghost.destroy() });
  }

  /** Cuadritos de polvo pixelado al despegar o aterrizar. */
  spawnDust(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      const sz = 4 + (i % 2) * 3;
      const dx = (i - (count - 1) / 2) * 18;
      const p = this.scene.add.rectangle(x + dx, y - 4, sz, sz, 0xd0e4f7, 0.75).setDepth(1);
      this.scene.tweens.add({
        targets: p,
        x: x + dx * 2.1,
        y: y - 10 - (i % 3) * 6,
        alpha: 0,
        duration: 240,
        onComplete: () => p.destroy(),
      });
    }
  }

  /** Animación en bucle: solo se reinicia si cambia. */
  loop(name) {
    if (this.currentAnim === name) return;
    this.force(name);
  }

  /** Reproduce una animación desde el principio. */
  force(name) {
    this.currentAnim = name;
    this.animSeq += 1; // sube con cada animación nueva: así el invitado la reinicia aunque se repita
    this.sprite.play(`${this.sheet}_${name}`);
  }

  // --- Duelo en red --------------------------------------------------------
  // El anfitrión simula con `update` y envía `snapshot()`; el invitado NO simula:
  // aplica cada estado recibido con `applySnapshot()` y se acerca a él con `stepRemote()`.

  /** Estado mínimo para dibujar a este luchador en otra pantalla. */
  snapshot() {
    return {
      x: Math.round(this.x * 10) / 10,
      y: Math.round(this.y * 10) / 10,
      facing: this.facing,
      hp: Math.round(this.hp),
      state: this.state,
      anim: this.currentAnim,
      seq: this.animSeq,
    };
  }

  /** (Invitado) Toma el estado recibido: vida y estado al instante, posición poco a poco. */
  applySnapshot(s) {
    this.targetX = s.x;
    this.targetY = s.y;
    this.facing = s.facing;
    this.hp = s.hp;
    this.state = s.state;
    if (s.anim && s.seq !== this.animSeq) {
      this.animSeq = s.seq;
      this.currentAnim = s.anim;
      this.sprite.play(`${this.sheet}_${s.anim}`);
    }
  }

  /** (Invitado) Acerca la posición dibujada a la última recibida, para que no se vea a saltos. */
  stepRemote(factor = 0.35) {
    const near = (cur, target) => (target === undefined || Math.abs(target - cur) < 0.5 ? (target ?? cur) : cur + (target - cur) * factor);
    this.x = near(this.x, this.targetX);
    this.y = near(this.y, this.targetY);
    this.sprite.setPosition(this.x, this.y).setFlipX(this.facing < 0);
  }
}
