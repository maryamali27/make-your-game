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
        // Define the items with images and points as before
        const items = [
            { type: 'fish', points: 2, image: 'images/fish.png' },
            { type: 'pearl', points: 5, image: 'images/pearl.png' },
            { type: 'shrimp', points: 3, image: 'images/shrimp.png' },
            { type: 'star', points: 0, effect: 'time', image: 'images/star.png' },
            { type: 'snake', points: -7, effect: 'score', image: 'images/snake.png' },
            { type: 'shark', points: 0, effect: 'life', image: 'images/shark.png' }
        ];
    
        const container = this.state.containers[Math.floor(Math.random() * this.state.containers.length)];
        const item = items[Math.floor(Math.random() * items.length)];
        const itemElement = document.createElement('div');
        itemElement.className = 'falling-item';
        itemElement.style.backgroundImage = `url(${item.image})`;
        itemElement.style.backgroundSize = 'contain';
        itemElement.style.backgroundRepeat = 'no-repeat';
        itemElement.style.width = '30px';  // Adjust based on image size
        itemElement.style.height = '30px'; // Adjust based on image size
    
        this.container.appendChild(itemElement);
    
        // Get the width of the game container
        const gameContainerWidth = document.getElementById('game-container').offsetWidth;
    
        // Calculate the left 20% margin and the right 20% margin
        const marginLeft = gameContainerWidth * 0.2; // 20% of the screen width
        const marginRight = gameContainerWidth * 0.2; // 20% of the screen width
    
        // Calculate the available width for item spawning (60% of the screen width)
        const availableWidth = gameContainerWidth - marginLeft - marginRight;
    
        // Spawn the item within the available central area
        return {
            element: itemElement,
            x: Math.random() * availableWidth + marginLeft, // Random position within the central 60% width
            y: -30,  // Start above the screen
            speed: 200 + this.state.difficultyLevel * 50, // Speed increases with difficulty level
            type: item.type,
            points: item.points,
            effect: item.effect,
            image: item.image
        };
    }
    spawnItem() {
        // Define the items with images and points as before
        const items = [
            { type: 'fish', points: 2, image: 'pics/fish.png' },
            { type: 'pearl', points: 5, image: 'pics/pearl.png' },
            { type: 'shrimp', points: 3, image: 'pics/shrimp.png' },
            { type: 'star', points: 0, effect: 'time', image: 'pics/star.png' },
            { type: 'snake', points: -7, effect: 'score', image: 'pics/snake.png' },
            { type: 'shark', points: 0, effect: 'life', image: 'pics/shark.png' }
        ];
    
        const container = this.state.containers[Math.floor(Math.random() * this.state.containers.length)];
        const item = items[Math.floor(Math.random() * items.length)];
        const itemElement = document.createElement('div');
        itemElement.className = 'falling-item';
        itemElement.style.backgroundImage = `url(${item.image})`;
        itemElement.style.backgroundSize = 'contain';
        itemElement.style.backgroundRepeat = 'no-repeat';
        itemElement.style.width = '70px';  // Adjust based on image size
        itemElement.style.height = '70px'; // Adjust based on image size
    
        this.container.appendChild(itemElement);
    
        // Get the width of the game container
        const gameContainerWidth = document.getElementById('game-container').offsetWidth;
    
        // Calculate the left 20% margin and the right 20% margin
        const marginLeft = gameContainerWidth * 0.2; // 20% of the screen width
        const marginRight = gameContainerWidth * 0.2; // 20% of the screen width
    
        // Calculate the available width for item spawning (60% of the screen width)
        const availableWidth = gameContainerWidth - marginLeft - marginRight;
    
        // Spawn the item within the available central area
        return {
            element: itemElement,
            x: Math.random() * availableWidth + marginLeft, // Random position within the central 60% width
            y: -30,  // Start above the screen
            speed: 200 + this.state.difficultyLevel * 50, // Speed increases with difficulty level
            type: item.type,
            points: item.points,
            effect: item.effect,
            image: item.image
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
            if (this.state.timeRemaining % 20 === 0 && this.state.timeRemaining !== 60) {
                this.increaseDifficulty();
            }
        }

        requestAnimationFrame(this.gameLoop.bind(this));
    }

    update(deltaTime) {
        const moveSpeed = 600;
    
        // Arrow key movement
        if (this.state.keys.has('ArrowLeft') || this.state.keys.has('a')) {
            this.state.playerX = Math.max(0, this.state.playerX - moveSpeed * deltaTime);
        }
        if (this.state.keys.has('ArrowRight') || this.state.keys.has('d')) {
            this.state.playerX = Math.min(window.innerWidth - 80, this.state.playerX + moveSpeed * deltaTime);
            this.player.src = 'pics/facing_R.png';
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
                    this.state.score += item.points;  // Use item points instead of a fixed 10
                    this.updateContainers(); // Update the containers' visuals
            
                    // Update score board
                    item.element.remove();
                    this.updateScoreBoard();  // Ensure the UI updates
            
                    // Check for win
                    if (this.checkWin()) {
                        this.winGame();
                    }
                }
            
                // Shark caught, lose life
                if (item.type === 'shark') {
                    this.state.lives--;
                    if (this.state.lives <= 0) this.endGame();
                }

                item.element.remove();
                this.state.items.splice(i, 1);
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
        this.pauseMenu.style.display = 'none';
        this.gameOver.style.display = 'none';
        this.createContainers();
        this.startGame();
    }
}

document.getElementById('start-btn').addEventListener('click', function() {
    // Hide the starter page and show the game container
    document.getElementById('starter-page').style.display = 'none';
    document.getElementById('game-container').style.display = 'block';

    new Game(); 
});
