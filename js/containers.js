import { levelUp } from './audio.js';

export class ContainerManager { // item containers- creation and update
    constructor() {
        this.containers = [
            { type: 'shrimp', current: 0, required: 5, color: '#ff0000', stack: [], isMaxed: false },
            { type: 'fish', current: 0, required: 5, color: '#0000ff', stack: [], isMaxed: false },
            { type: 'pearl', current: 0, required: 5, color: '#00ff00', stack: [], isMaxed: false }
        ];
    }

    createContainers() {
        const containersDiv = document.getElementById('containers');
        containersDiv.innerHTML = '';

        this.containers.forEach(container => {
            container.current = 0;
            container.isMaxed = false;
            container.stack = [];
        });

        this.containers.forEach(container => {
            const containerElement = document.createElement('div');
            containerElement.className = 'item-container';
            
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

    updateContainers() {
        const containers = document.querySelectorAll('.item-container');
        this.containers.forEach((container, index) => {
            const fillLevel = containers[index].querySelector('.fill-level');
            const label = containers[index].querySelector('.container-label');
            
            const fillPercentage = (container.current / container.required) * 100;
            fillLevel.style.height = `${Math.min(fillPercentage, 100)}%`;
            label.textContent = `${container.current}/${container.required}`;

            // If filled, q sfx
            if (container.current === container.required && !container.isMaxed) {
                levelUp.play();
                container.isMaxed = true;
            }
        });
    }
} 