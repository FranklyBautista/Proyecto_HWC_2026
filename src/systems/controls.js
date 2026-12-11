import Phaser from 'phaser';

const { JustDown } = Phaser.Input.Keyboard;

/**
 * Teclado del jugador. Devuelve una función que, llamada una vez por frame,
 * entrega la "intención" { left, right, jump, crouch, block, attack }.
 *
 *   A / D (o flechas)  mover        W (o flecha arriba)    saltar
 *   S (o flecha abajo) agacharse    L                      bloquear
 *   J puñetazo ligero  K puñetazo fuerte
 *   U patada ligera    I patada fuerte
 */
export function createPlayerControls(scene) {
  const kb = scene.input.keyboard;
  const k = kb.addKeys('A,D,W,S,J,K,U,I,L');
  const arrows = kb.createCursorKeys();

  const attacks = [
    [k.J, 'punch_light'],
    [k.K, 'punch_heavy'],
    [k.U, 'kick_light'],
    [k.I, 'kick_heavy'],
  ];

  return () => {
    // JustDown solo es verdadero en el frame en que se pulsa: un golpe por pulsación.
    let attack = null;
    for (const [key, id] of attacks) if (JustDown(key)) attack = id;
    return {
      left: k.A.isDown || arrows.left.isDown,
      right: k.D.isDown || arrows.right.isDown,
      jump: JustDown(k.W) || JustDown(arrows.up),
      crouch: k.S.isDown || arrows.down.isDown,
      block: k.L.isDown,
      attack,
    };
  };
}
