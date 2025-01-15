export class GameLoop { // Animations
    constructor(game) {
        this.game = game;
        this.lastTime = 0;
        this.timer = null;
        this.animationFrameId = null;
    }

    start() {
        clearInterval(this.timer);
        this.timer = setInterval(() => {
            if (this.game.state.updateTimer()) this.game.endGame();
        }, 1000);

        this.lastTime = performance.now();
        this.animate(this.lastTime);
    }

    animate(timestamp) {
        if (this.game.state.isGameOver || this.game.state.isGameWon) return;

        const deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        if (!this.game.state.isPaused) {
            if (timestamp - this.game.state.lastSpawn > this.game.state.spawnInterval) {
                this.game.state.items.push(this.game.itemManager.spawnItem(this.game.state));
                this.game.state.lastSpawn = timestamp;
            }

            this.update(deltaTime);
            this.render();

            if (this.game.state.timeRemaining % 20 === 0 && this.game.state.timeRemaining !== 60) {
                this.game.state.increaseDifficulty();
            }
        }

        this.animationFrameId = requestAnimationFrame(this.animate.bind(this));
    }

    update(deltaTime) {
        this.game.movement.updatePlayerPosition(deltaTime);
        this.game.movement.updateItemPositions(deltaTime);

        for (let i = this.game.state.items.length - 1; i >= 0; i--) {
            const item = this.game.state.items[i];

            if (this.game.itemManager.checkCollision(item, this.game.state.playerX, this.game.state.playerY)) {
                if (this.game.itemManager.handleCollision(item, this.game.state, this.game.containerManager)) {
                    this.game.endGame();
                }
                this.game.itemManager.removeItem(item, i, this.game.state.items);
            } else if (item.y > 600) {
                if (['shrimp', 'fish', 'pearl'].includes(item.type)) {
                    this.game.state.lives--;
                    if (this.game.state.lives <= 0) {
                        this.game.endGame();
                    }
                }
                this.game.itemManager.removeItem(item, i, this.game.state.items);
            }
        }
    
        if (this.game.state.checkWin()) {
            this.game.winGame();
            return;
        }

        this.game.state.updateScoreBoard();
    }

    render() {
        this.game.player.render();
        this.game.itemManager.renderItems(this.game.state.items);
    }

    stop() {
        clearInterval(this.timer);
        cancelAnimationFrame(this.animationFrameId);
    }
} 