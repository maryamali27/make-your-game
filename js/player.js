export class Player {
    constructor(gameWidth) {
        this.element = document.getElementById('player');
        this.playerImg = document.getElementById('player-img');
        
        // Calculate center position
        const playerWidth = 150;
        this.x = (gameWidth - playerWidth) / 2;
        this.y = 500;
        
        // Set initial player image to facing right
        this.playerImg.src = "pics/facing_R.png";
    }

    updatePosition(x, y) {
        this.x = x;
        this.y = y;
    }

    render() {
        this.element.style.transform = `translate(${this.x}px, ${this.y}px)`;
    }
} 