import { Player } from './player.js';
import { ItemManager } from './items.js';
import { ContainerManager } from './containers.js';
import { GameState } from './gameState.js';
import { UI } from './ui.js';
import { openMenu, winSound } from './audio.js';
import { Movement } from './movement.js';
import { GameLoop } from './GameLoop.js';

export class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        this.ui = new UI(this);
        
        const gameWidth = this.container.offsetWidth;
        
        this.containerManager = new ContainerManager();
        this.state = new GameState(gameWidth, this.containerManager.containers);
        this.player = new Player(gameWidth);
        this.itemManager = new ItemManager(this.container);
        this.movement = new Movement(this.player, this.state);
        this.gameLoop = new GameLoop(this);

        this.ui.setupEventListeners();
        this.containerManager.createContainers();
        this.gameLoop.start();
    }

    togglePause() {
        openMenu.play();
        this.state.togglePause();
        this.ui.showPauseMenu(this.state.isPaused);
    }

    endGame() {
        this.state.endGame();
        this.gameLoop.stop();
        this.ui.showGameOver(this.state.score);
    }

    winGame() {
        winSound.play().catch(error => console.error("Audio playback failed: ", error));
        this.state.setGameWon();
        this.gameLoop.stop();
        this.state.updateScoreBoard();
        this.ui.showWinMessage(this.state.score, () => this.restart());
    }

    restart() {
        this.gameLoop.stop();
        
        // Clear all existing items from the screen
        this.state.items.forEach(item => item.element.remove());
        
        // Reset container manager
        this.containerManager = new ContainerManager();
        this.containerManager.createContainers();
        
        // Reset game state with new containers
        this.state.restart(this.containerManager.containers);
        
        // Reset player position and movement
        const gameWidth = this.container.offsetWidth;
        this.player = new Player(gameWidth);
        this.movement = new Movement(this.player, this.state);
        
        // Reset UI
        this.ui.reset();
        
        // Start new game loop
        this.gameLoop = new GameLoop(this);
        this.gameLoop.start();
    }
}