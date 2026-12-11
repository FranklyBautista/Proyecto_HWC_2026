import '@fontsource/press-start-2p/latin-400.css';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { TowerScene } from './scenes/TowerScene.js';
import { VersusScene } from './scenes/VersusScene.js';
import { FightScene } from './scenes/FightScene.js';
import { SpecialsScene } from './scenes/SpecialsScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';
import { RecordsScene } from './scenes/RecordsScene.js';
import { LobbyScene } from './scenes/LobbyScene.js';
import { SelectScene } from './scenes/SelectScene.js';
import { DueloScene } from './scenes/DueloScene.js';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from './config.js';
import { installMute } from './audio.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.bg,
  pixelArt: true,
  roundPixels: true,
  input: { gamepad: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, TitleScene, TowerScene, VersusScene, FightScene, GameOverScene, RecordsScene, SpecialsScene, LobbyScene, SelectScene, DueloScene],
};

// Espera la fuente pixel (empaquetada localmente, funciona sin internet) antes de crear textos.
document.fonts
  .load('16px "Press Start 2P"')
  .catch(() => {})
  .finally(() => installMute(new Phaser.Game(config)));
