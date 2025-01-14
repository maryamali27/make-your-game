export class ItemManager {
    constructor(gameContainer) {
        this.container = gameContainer;
    }

    spawnItem(gameState) {
        // Only spawn items that haven't reached their required count
        const availableContainers = gameState.containers.filter(c => c.current < c.required);
        
        const items = availableContainers.length > 0 ? [
            { type: 'fish', points: 2, image: 'pics/fish.png' },
            { type: 'pearl', points: 5, image: 'pics/pearl.png' },
            { type: 'shrimp', points: 3, image: 'pics/shrimp.png' },
            { type: 'snake', points: -7, effect: 'score', image: 'pics/snake.png' },
            { type: 'shark', points: 0, effect: 'life', image: 'pics/shark.png' },
            ...(gameState.timeRemaining <= 25 ? [{ type: 'star', points: 0, effect: 'time', image: 'pics/star.png' }] : [])
        ].filter(item => {
            if (['star', 'snake', 'shark'].includes(item.type)) return true;
            return availableContainers.some(c => c.type === item.type);
        }) : [
            ...(gameState.timeRemaining <= 25 ? [{ type: 'star', points: 0, effect: 'time', image: 'pics/star.png' }] : []),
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
    
        const gameContainerWidth = this.container.offsetWidth;
        const marginLeft = gameContainerWidth * 0.2;
        const marginRight = gameContainerWidth * 0.2;
        const availableWidth = gameContainerWidth - marginLeft - marginRight;
    
        return {
            element: itemElement,
            x: Math.random() * availableWidth + marginLeft,
            y: -30,
            speed: 200 + gameState.difficultyLevel * 50,
            type: item.type,
            points: item.points,
            effect: item.effect,
            image: item.image
        };
    }

    renderItems(items) {
        items.forEach(item => {
            item.element.style.transform = `translate(${item.x}px, ${item.y}px)`;
        });
    }

    handleCollision(item, gameState, containerManager) {
        if (item.type === 'star') {
            gameState.timeRemaining += 7;
        } else if (item.type === 'shark') {
            gameState.lives--;
            return gameState.lives <= 0;
        } else if (['fish', 'pearl', 'shrimp'].includes(item.type)) {
            const container = containerManager.containers.find(c => c.type === item.type);
            if (container) {
                container.current++;
                containerManager.updateContainers();
            }
            
            this.addPoints(item.type, gameState);
        } else if (item.type === 'snake') {
            gameState.score = Math.max(0, gameState.score - 7);
        }
        return false;
    }

    addPoints(itemType, gameState) {
        let points = 0;
        switch(itemType) {
            case 'shrimp': points = 3; break;
            case 'fish':   points = 2; break;
            case 'pearl':  points = 5; break;
            default:       points = 0; break;
        }
        gameState.score = Math.max(0, gameState.score + points);
    }

    checkCollision(item, playerX, playerY) {
        return item.y > playerY - 10 && 
               item.y < playerY + 30 &&
               item.x < (playerX + 100) &&
               (item.x + 20) > playerX;
    }

    removeItem(item, index, items) {
        item.element.remove();
        items.splice(index, 1);
    }
} 