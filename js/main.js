import { EventHandlers } from './eventHandlers.js';
import { underwaterAmbiance } from './audio.js';

class GameInitializer {
    static preloadAssets() {
        // Preload images
        const imagePaths = [
            'pics/facing_L.png',
            'pics/facing_R.png',
            'pics/fish.png',
            'pics/pearl.png',
            'pics/shark.png',
            'pics/shrimp.png',
            'pics/snake.png',
            'pics/star.png',
            'pics/treasure.png',
            'pics/tut.png'
        ];

        imagePaths.forEach(path => {
            const img = new Image();
            img.src = path;
        });
    }

    static initializeAudio() {
        // Pre-load and setup audio
        underwaterAmbiance.load();
    }

    static initialize() {
        // Preload game assets- audio and images
        this.preloadAssets();
        this.initializeAudio();

        // Initialize event handlers
        EventHandlers.initialize();
    }
}

// Initialize everything when the document is loaded
document.addEventListener('DOMContentLoaded', () => {
    GameInitializer.initialize();
}); 