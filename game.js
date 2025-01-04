class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        this.player = document.getElementById('player');
        this.pauseMenu = document.getElementById('pause-menu');
        this.gameOver = document.getElementById('game-over');
        this.winMessage = document.getElementById('win-message');

        this.state = {
            playerX: window.innerWidth / 2,
            playerY: window.innerHeight - 100,
            items: [],
            stackedItems: [],
            score: 0,
            lives: 3,
            isPaused: false,
            isGameOver: false,
            isGameWon: false,
            timeRemaining: 60,
            lastSpawn: 0,
            spawnInterval: 1500, // The time between spawns starts larger
            difficultyLevel: 1, // Initial difficulty level
            containers: [
                { type: 'red', current: 0, required: 5, color: '#ff0000', stack: [] },
                { type: 'blue', current: 0, required: 5, color: '#0000ff', stack: [] },
                { type: 'green', current: 0, required: 5, color: '#00ff00', stack: [] }
            ],
            keys: new Set()
        };

        this.setupEventListeners();
        this.createContainers();
        this.startGame();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.state.keys.add(e.key);
            if (e.key === 'Escape') this.togglePause();
            e.preventDefault();
        });

        document.addEventListener('keyup', (e) => {
            this.state.keys.delete(e.key);
        });

        window.addEventListener('resize', () => {
            this.handleResize();
        });

        document.getElementById('continue-btn').onclick = () => this.togglePause();
        document.getElementById('restart-btn').onclick = () => this.restart();
        document.getElementById('restart-game-btn').onclick = () => this.restart();
    }

    handleResize() {
        this.state.playerX = Math.min(this.state.playerX, window.innerWidth - 80);
        this.state.playerY = Math.min(this.state.playerY, window.innerHeight - 20);
    }

    createContainers() {
        const containersDiv = document.getElementById('containers');
        containersDiv.innerHTML = '';

        this.state.containers.forEach(container => {
            const containerElement = document.createElement('div');
            containerElement.className = 'item-container';
            
            const fillLevel = document.createElement('div');
            fillLevel.className = 'fill-level';
            fillLevel.style.backgroundColor = container.color;
            
            const label = document.createElement('div');
            label.className = 'container-label';
            label.textContent = `0/${container.required}`;
            
            containerElement.appendChild(fillLevel);
            containerElement.appendChild(label);
            containersDiv.appendChild(containerElement);
        });
    }

    spawnItem() {
        const container = this.state.containers[Math.floor(Math.random() * this.state.containers.length)];
        const item = document.createElement('div');
        item.className = 'falling-item';
        item.style.backgroundColor = container.color;
        this.container.appendChild(item);
        
        return {
            element: item,
            x: Math.random() * (window.innerWidth - 20),
            y: -20,
            speed: 200 + this.state.difficultyLevel * 50, // Speed increases with difficulty level
            type: container.type,
            color: container.color
        };
    }

    updateContainers() {
        const containers = document.querySelectorAll('.item-container');
        this.state.containers.forEach((container, index) => {
            const fillLevel = containers[index].querySelector('.fill-level');
            const label = containers[index].querySelector('.container-label');
            
            const fillPercentage = (container.current / container.required) * 100;
            fillLevel.style.height = `${Math.min(fillPercentage, 100)}%`;
            label.textContent = `${container.current}/${container.required}`;
        });
    }

    updateScoreBoard() {
        document.getElementById('score').textContent = `Score: ${this.state.score}`;
        document.getElementById('lives').textContent = `Lives: ${this.state.lives}`;
        document.getElementById('timer').textContent = `Time: ${this.state.timeRemaining}s`;
    }

    startGame() {
        this.timer = setInterval(() => {
            if (!this.state.isPaused && !this.state.isGameOver && !this.state.isGameWon) {
                this.state.timeRemaining--;
                if (this.state.timeRemaining <= 0) this.endGame();
            }
        }, 1000);

        this.lastTime = performance.now();
        requestAnimationFrame(this.gameLoop.bind(this));
    }

    gameLoop(timestamp) {
        if (this.state.isGameOver || this.state.isGameWon) return;

        const deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        if (!this.state.isPaused) {
            if (timestamp - this.state.lastSpawn > this.state.spawnInterval) {
                this.state.items.push(this.spawnItem());
                this.state.lastSpawn = timestamp;
            }

            this.update(deltaTime);
            this.render();

            // Increase difficulty after 10 seconds
            if (this.state.timeRemaining % 10 === 0 && this.state.timeRemaining !== 60) {
                this.increaseDifficulty();
            }
        }

        requestAnimationFrame(this.gameLoop.bind(this));
    }

    update(deltaTime) {
        const moveSpeed = 600;
        if (this.state.keys.has('ArrowLeft')) {
            this.state.playerX = Math.max(0, this.state.playerX - moveSpeed * deltaTime);
        }
        if (this.state.keys.has('ArrowRight')) {
            this.state.playerX = Math.min(window.innerWidth - 80, this.state.playerX + moveSpeed * deltaTime);
        }
        if (this.state.keys.has('ArrowUp')) {
            this.state.playerY = Math.max(0, this.state.playerY - moveSpeed * deltaTime);
        }
        if (this.state.keys.has('ArrowDown')) {
            this.state.playerY = Math.min(window.innerHeight - 20, this.state.playerY + moveSpeed * deltaTime);
        }

        for (let i = this.state.items.length - 1; i >= 0; i--) {
            const item = this.state.items[i];
            item.y += item.speed * deltaTime;

            const playerBounds = {
                left: this.state.playerX,
                right: this.state.playerX + 80,
                top: this.state.playerY,
                bottom: this.state.playerY + 20
            };

            const itemBounds = {
                left: item.x,
                right: item.x + 20,
                top: item.y,
                bottom: item.y + 20
            };

            if (this.checkCollision(playerBounds, itemBounds)) {
                const container = this.state.containers.find(c => c.type === item.type);
                if (container && container.current < container.required) {
                    container.stack.push({
                        element: item.element,
                        x: this.state.playerX + container.stack.length * 20,
                        y: this.state.playerY
                    });
                    container.current++;
                    this.state.score += 10;
                    this.updateContainers();

                    // Check for win
                    if (this.checkWin()) {
                        this.winGame();
                    }
                }
                this.state.items.splice(i, 1);
            } else if (item.y > window.innerHeight) {
                this.state.lives--;
                item.element.remove();
                this.state.items.splice(i, 1);
                if (this.state.lives <= 0) this.endGame();
            }
        }

        this.updateScoreBoard();
    }

    checkCollision(rect1, rect2) {
        return rect1.left < rect2.right &&
               rect1.right > rect2.left &&
               rect1.top < rect2.bottom &&
               rect1.bottom > rect2.top;
    }

    render() {
        this.player.style.transform = `translate(${this.state.playerX}px, ${this.state.playerY}px)`;
        
        this.state.items.forEach(item => {
            item.element.style.transform = `translate(${item.x}px, ${item.y}px)`;
        });

        this.state.containers.forEach(container => {
            container.stack.forEach((stackedItem, index) => {
                stackedItem.element.style.transform = 
                    `translate(${stackedItem.x}px, ${stackedItem.y}px)`;
            });
        });
    }

    togglePause() {
        this.state.isPaused = !this.state.isPaused;
        this.pauseMenu.style.display = this.state.isPaused ? 'block' : 'none';
    }

    endGame() {
        this.state.isGameOver = true;
        clearInterval(this.timer);
        document.getElementById('final-score').textContent = `Final Score: ${this.state.score}`;
        this.gameOver.style.display = 'block';
    }

    winGame() {
        this.state.isGameWon = true;
        clearInterval(this.timer);
        this.winMessage.style.display = 'block';
    }

    increaseDifficulty() {
        if (this.state.difficultyLevel < 5) {
            this.state.difficultyLevel++;
            this.state.spawnInterval -= 100; // Reduce the spawn interval with increased difficulty
        }
    }

    checkWin() {
        return this.state.containers.every(container => container.current >= container.required);
    }

    restart() {
        this.state.items.forEach(item => item.element.remove());
        this.state.containers.forEach(container => {
            container.stack.forEach(item => item.element.remove());
        });
        
        this.state = {
            playerX: window.innerWidth / 2,
            playerY: window.innerHeight - 100,
            items: [],
            stackedItems: [],
            score: 0,
            lives: 3,
            isPaused: false,
            isGameOver: false,
            isGameWon: false,
            timeRemaining: 60,
            lastSpawn: 0,
            spawnInterval: 1500,
            difficultyLevel: 1,
            containers: [
                { type: 'red', current: 0, required: 5, color: '#ff0000', stack: [] },
                { type: 'blue', current: 0, required: 5, color: '#0000ff', stack: [] },
                { type: 'green', current: 0, required: 5, color: '#00ff00', stack: [] }
            ],
            keys: new Set()
        };
        
        this.createContainers();
        this.startGame();
    }
}

new Game();
