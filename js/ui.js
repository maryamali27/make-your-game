import { openMenu } from './audio.js';

export class UI {
    constructor(game) {
        this.game = game;  // Store reference to game instance
        this.tutorial = document.getElementById('tutorial');
        this.pauseMenu = document.getElementById('pause-menu');
        this.gameOver = document.getElementById('game-over');
        this.winMessage = document.getElementById('win-message');
        this.scoreBoard = document.getElementById('score-board');
        this.starterPage = document.getElementById('starter-page');
        this.gameContainer = document.getElementById('game-container');
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.game.state.keys.add(e.key);
            if (e.key === 'Escape') {
                openMenu.play();
                this.game.togglePause();
            }
            e.preventDefault();
        });

        document.addEventListener('keyup', (e) => {
            this.game.state.keys.delete(e.key);
        });

        window.addEventListener('resize', () => {
            this.game.movement.handleResize();
        });

        document.getElementById('continue-btn').onclick = () => this.game.togglePause();
        document.getElementById('restart-btn').onclick = () => this.game.restart();
        document.getElementById('restart-game-btn').onclick = () => this.game.restart();
    }

    showPauseMenu(isPaused) {
        this.pauseMenu.style.display = isPaused ? 'block' : 'none';
    }

    showGameOver(score) {
        document.getElementById('final-score').textContent = `Final Score: ${score}`;
        this.gameOver.style.display = 'block';
    }

    showWinMessage(score, onRestart) {
        this.winMessage.style.display = 'block';
        this.winMessage.innerHTML = `
            <h2>Congratulations!<p>You've collected all the treasures and completed your mission!<br>Final Score: ${score}</p></h2>
            <img id="win-image" src="pics/treasure.png" alt="Winning Image">
            <button id="restart-win-btn">Play Again</button>
        `;
        
        document.getElementById('restart-win-btn').onclick = () => {
            this.winMessage.style.display = 'none';
            onRestart();
        };
    }

    showGame() {
        this.scoreBoard.style.display = 'block';
        this.starterPage.style.display = 'none';
        this.gameContainer.style.display = 'block';
    }

    reset() {
        this.showPauseMenu(false);
        this.gameOver.style.display = 'none';
        this.winMessage.style.display = 'none';
    }
} 