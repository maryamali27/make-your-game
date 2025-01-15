export class GameState { // main constructor
    constructor(gameWidth, containers) {
        this.playerX = (gameWidth - 150) / 2;
        this.playerY = 500;
        this.facing = 'right';
        this.items = [];
        this.stackedItems = [];
        this.score = 0;
        this.lives = 3;
        this.isPaused = false;
        this.isGameOver = false;
        this.isGameWon = false;
        this.timeRemaining = 60;
        this.lastSpawn = 0;
        this.spawnInterval = 1500;
        this.difficultyLevel = 1;
        this.keys = new Set();
        this.containers = containers;
    }

    updateScoreBoard() {
        document.getElementById('score').textContent = `Score: ${this.score}`;
        document.getElementById('lives').textContent = `Lives: ${this.lives}`;
        document.getElementById('timer').textContent = `Time: ${this.timeRemaining}s`;
    }

    updateTimer() {
        if (!this.isPaused && !this.isGameOver && !this.isGameWon) {
            this.timeRemaining--;
            return this.timeRemaining <= 0;
        }
        return false;
    }

    togglePause() {
        this.isPaused = !this.isPaused;
    }

    endGame() {
        this.isGameOver = true;
    }

    setGameWon() {
        this.isGameWon = true;
    }

    checkWin() {
        return this.containers.every(container => container.current >= container.required);
    }

    increaseDifficulty() {
        if (this.difficultyLevel < 5) {
            this.difficultyLevel++;
            this.spawnInterval -= 100;
        }
    }

    restart(containers, gameWidth) {
        // Clear all game state
        this.containers = containers;
        this.items = [];
        this.stackedItems = [];
        this.score = 0;
        this.lives = 3;
        this.isPaused = false;
        this.isGameOver = false;
        this.isGameWon = false;
        this.timeRemaining = 60;
        this.lastSpawn = 0;
        this.spawnInterval = 1500;
        this.difficultyLevel = 1;
        this.keys = new Set();
        
        // Reset player position
        const playerWidth = 150;
        this.playerX = (gameWidth - playerWidth) / 2;
        this.playerY = 500;
        
        // Reset scoreboard
        this.updateScoreBoard();
    }
} 