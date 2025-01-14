export class Movement {
    constructor(player, gameState) {
        this.player = player;
        this.gameState = gameState;
    }

    updatePlayerPosition(deltaTime) {
        const moveSpeed = 600;
        
        if (this.gameState.keys.has('ArrowLeft') || this.gameState.keys.has('a')) {
            this.gameState.playerX = Math.max(0, this.gameState.playerX - moveSpeed * deltaTime);
            this.player.updatePosition(this.gameState.playerX, this.gameState.playerY);
            this.player.playerImg.src = "pics/facing_L.png";
        }
        if (this.gameState.keys.has('ArrowRight') || this.gameState.keys.has('d')) {
            this.gameState.playerX = Math.min(window.innerWidth - 80, this.gameState.playerX + moveSpeed * deltaTime);
            this.player.updatePosition(this.gameState.playerX, this.gameState.playerY);
            this.player.playerImg.src = "pics/facing_R.png";
        }
    }

    updateItemPositions(deltaTime) {
        for (let i = this.gameState.items.length - 1; i >= 0; i--) {
            const item = this.gameState.items[i];
            item.y += item.speed * deltaTime;
        }
    }

    handleResize() {
        this.gameState.playerX = Math.min(this.gameState.playerX, window.innerWidth - 80);
        this.gameState.playerY = Math.min(this.gameState.playerY, window.innerHeight - 20);
        this.player.updatePosition(this.gameState.playerX, this.gameState.playerY);
    }
} 