const openMenu = new Audio('sounds/flipping.mp3');
openMenu.volume = 0.06;

const levelUp = new Audio('sounds/level-up.mp3')
levelUp.volume = 0.06;

class Game {
    constructor() {
        this.container = document.getElementById('game-container');
        this.player = document.getElementById('player');
        this.playerImg = document.getElementById('player-img'); // Select the image element
        this.pauseMenu = document.getElementById('pause-menu');
        this.gameOver = document.getElementById('game-over');
        this.winMessage = document.getElementById('win-message');

        // Calculate center position
        const gameWidth = document.getElementById('game-container').offsetWidth;
        const playerWidth = 150;
        const centerX = (gameWidth - playerWidth) / 2;

        this.state = {
            playerX: centerX, // Set initial X to center
            playerY: 500,    // Fixed Y coordinates
            facing: 'right',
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
                { type: 'shrimp', current: 0, required: 5, color: '#ff0000', stack: [], isMaxed: false },
                { type: 'fish', current: 0, required: 5, color: '#0000ff', stack: [], isMaxed: false },
                { type: 'pearl', current: 0, required: 5, color: '#00ff00', stack: [], isMaxed: false }
            ],
            keys: new Set()
        };

        // Set initial player image to facing right
        this.playerImg.src = "pics/facing_R.png";

        this.setupEventListeners();
        this.createContainers();
        this.startGame();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.state.keys.add(e.key);
            if (e.key === 'Escape') {
                openMenu.play()
                this.togglePause();
            }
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
            
            // Add item image to container
            const itemImage = document.createElement('div');
            itemImage.className = 'container-item-image';
            itemImage.style.backgroundImage = `url(pics/${container.type}.png)`;
            
            const fillLevel = document.createElement('div');
            fillLevel.className = 'fill-level';
            fillLevel.style.backgroundColor = container.color;
            
            const label = document.createElement('div');
            label.className = 'container-label';
            label.textContent = `0/${container.required}`;
            
            containerElement.appendChild(itemImage);
            containerElement.appendChild(fillLevel);
            containerElement.appendChild(label);
            containersDiv.appendChild(containerElement);
        });
    }

    spawnItem() {
        // Only spawn items that haven't reached their required count
        const availableContainers = this.state.containers.filter(c => c.current < c.required);
        
        // Filter item types based on game conditions- containers arent full exist
        const items = availableContainers.length > 0 ? [
            { type: 'fish', points: 2, image: 'pics/fish.png' },
            { type: 'pearl', points: 5, image: 'pics/pearl.png' },
            { type: 'shrimp', points: 3, image: 'pics/shrimp.png' },
            { type: 'snake', points: -7, effect: 'score', image: 'pics/snake.png' },
            { type: 'shark', points: 0, effect: 'life', image: 'pics/shark.png' },
            ...(this.state.timeRemaining <= 25 ? [{ type: 'star', points: 0, effect: 'time', image: 'pics/star.png' }] : [])
        ].filter(item => {
            if (['star', 'snake', 'shark'].includes(item.type)) return true; //always spawn
            return availableContainers.some(c => c.type === item.type); //only spawn if the container exists
        }) : [
            ...(this.state.timeRemaining <= 25 ? [{ type: 'star', points: 0, effect: 'time', image: 'pics/star.png' }] : []),
            { type: 'snake', points: -7, effect: 'score', image: 'pics/snake.png' },
            { type: 'shark', points: 0, effect: 'life', image: 'pics/shark.png' }
        ];
    
        const item = items[Math.floor(Math.random() * items.length)];
        const itemElement = document.createElement('div');
        itemElement.className = 'falling-item';
        itemElement.style.backgroundImage = `url(${item.image})`;
        itemElement.style.backgroundSize = 'contain';
        itemElement.style.backgroundRepeat = 'no-repeat';
        itemElement.style.width = '70px';
        itemElement.style.height = '70px';
    
        this.container.appendChild(itemElement);
    
        const gameContainerWidth = document.getElementById('game-container').offsetWidth;
        const marginLeft = gameContainerWidth * 0.2;
        const marginRight = gameContainerWidth * 0.2;
        const availableWidth = gameContainerWidth - marginLeft - marginRight;
    
        return {
            element: itemElement,
            x: Math.random() * availableWidth + marginLeft,
            y: -30,
            speed: 200 + this.state.difficultyLevel * 50,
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

        // level-up sound when
        if (container.current === container.required && !container.isMaxed) {
            levelUp.play();
            container.isMaxed = true;
        }

        });
    }

    updateScoreBoard() {
        document.getElementById('score').textContent = `Score: ${this.state.score}`;
        document.getElementById('lives').textContent = `Lives: ${this.state.lives}`;
        document.getElementById('timer').textContent = `Time: ${this.state.timeRemaining}s`;
    }

    startGame() {
        clearInterval(this.timer); // No duplicate times
        this.timer = setInterval(() => {
            if (!this.state.isPaused && !this.state.isGameOver && !this.state.isGameWon) {
                this.state.timeRemaining--;
                if (this.state.timeRemaining <= 0) this.endGame();
            }
        }, 1000);

        this.lastTime = performance.now();
        requestAnimationFrame(this.gameLoop.bind(this)); //ensures 60fps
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

            
            if (this.state.timeRemaining % 20 === 0 && this.state.timeRemaining !== 60) {
                this.increaseDifficulty();
            }
        }

        requestAnimationFrame(this.gameLoop.bind(this));
    }

    update(deltaTime) {
        const moveSpeed = 600;
        
        if (this.state.keys.has('ArrowLeft') || this.state.keys.has('a')) {
            this.state.playerX = Math.max(0, this.state.playerX - moveSpeed * deltaTime);
            this.playerImg.src = "pics/facing_L.png"; // Update image to facing left
        }
        if (this.state.keys.has('ArrowRight') || this.state.keys.has('d')) {
            this.state.playerX = Math.min(window.innerWidth - 80, this.state.playerX + moveSpeed * deltaTime);
            this.playerImg.src = "pics/facing_R.png"; // Update image to facing right
        }
    
        for (let i = this.state.items.length - 1; i >= 0; i--) {
            const item = this.state.items[i];
            item.y += item.speed * deltaTime;
    
            // Collision detection
            if (item.y > this.state.playerY - 10 && 
                item.y < this.state.playerY + 30 &&
                item.x < (this.state.playerX + 100) && //changed player's width to 100
                (item.x + 20) > this.state.playerX) {
                
                if (item.type === 'star') {
                    this.state.timeRemaining += 7;
                } else if (item.type === 'shark') {
                    this.state.lives--;
                    if (this.state.lives <= 0) {
                        this.endGame();
                    }
                } else if (['fish', 'pearl', 'shrimp'].includes(item.type)) {
                    const container = this.state.containers.find(c => c.type === item.type);
                    if (container) {
                        container.current++;
                        this.updateContainers();
                    }
                    
                    // Add points
                    let points = 0;
                    switch(item.type) {
                        case 'shrimp': points = 3; break;
                        case 'fish':   points = 2; break;
                        case 'pearl':  points = 5; break;
                        default:       points = 0; break;
                    }
                    this.state.score = Math.max(0, this.state.score + points);
                } else if (item.type === 'snake') {
                    this.state.score = Math.max(0, this.state.score - 7);
                }
                
                item.element.remove();
                this.state.items.splice(i, 1);
            } else if (item.y > 600) {
                if (['shrimp', 'fish', 'pearl'].includes(item.type)) {
                    this.state.lives--;
                    if (this.state.lives <= 0) {
                        this.endGame();
                    }
                }
                
                item.element.remove();
                this.state.items.splice(i, 1);
            }
        }
    
        if (this.state.containers.every(container => container.current >= container.required)) {
            this.winGame();
            return;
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
                stackedItem.element.style.transform = `translate(${stackedItem.x}px, ${stackedItem.y}px)`;
            });
        });
    }

    togglePause() {
        openMenu.play()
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
        // winning sfx
        const youWon = new Audio('sounds/win.mp3');
        youWon.volume = 0.1;
        youWon.play().catch((error) => {
            console.error("Audio playback failed: ", error);
        });

        this.state.isGameWon = true;
        clearInterval(this.timer);
        
        this.updateScoreBoard();
        // Show win message
        const winMessage = document.getElementById('win-message');
        if (winMessage) {
            winMessage.style.display = 'block';
            winMessage.innerHTML = `
                <h2>Congratulations!<p>You’ve collected all the treasures and completed your mission!<br>Final Score: ${this.state.score}</p></h2>
                <img id="win-image" src="pics/treasure.png" alt="Winning Image">
                <button id="restart-win-btn">Play Again</button>
            `;
            
            document.getElementById('restart-win-btn').onclick = () => {
                winMessage.style.display = 'none';
                this.restart();
            };
        }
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
    clearInterval(this.timer);
    cancelAnimationFrame(this.animationFrameId);
    
    this.state.items.forEach(item => item.element.remove());
    this.state.containers.forEach(container => {
        container.stack.forEach(item => item.element.remove());
    });

    // Reset game state
    this.state = {
        playerX: 360,
        playerY: 500,
        facing: 'right',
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
            { type: 'shrimp', current: 0, required: 5, color: '#ff0000', stack: [] },
            { type: 'fish', current: 0, required: 5, color: '#0000ff', stack: [] },
            { type: 'pearl', current: 0, required: 5, color: '#00ff00', stack: [] }
        ],
        keys: new Set()
    };
    
    this.pauseMenu.style.display = 'none';
    this.gameOver.style.display = 'none';
    this.createContainers();
    this.startGame(); // Start a new game
    this.playerImg.src = "pics/facing_R.png"; // Reset image to facing right
}

}

const tutorialBtn = document.getElementById('tut-btn');
const tutorial = document.getElementById('tutorial');
const closeTutorialBtn = document.getElementById('close-tutorial-btn');

tutorialBtn.addEventListener('click', () => {
    openMenu.play()
    tutorial.style.display = 'block';
});

closeTutorialBtn.addEventListener('click', () => {
    tutorial.style.display = 'none';
});

document.getElementById('start-btn').addEventListener('click', function() {
    document.getElementById('score-board').style.display = 'block';

    // Hide the starter page and show the game container
    document.getElementById('starter-page').style.display = 'none';
    document.getElementById('game-container').style.display = 'block';

    // main underwater audio
    const underwaterAudio = new Audio('sounds/underwater-ambiance.mp3');
    underwaterAudio.loop = true;
    underwaterAudio.volume = 0.06; // Dec audio
    underwaterAudio.play().catch((error) => {
        console.error("Audio playback failed: ", error);
    });

    new Game(); 
});