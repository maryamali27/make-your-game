import { openMenu, underwaterAmbiance } from './audio.js';
import { UI } from './ui.js';
import { Game } from './game.js';

export class EventHandlers { // game start and tutorial btns
    static initializeTutorialHandlers() {
        const tutorialBtn = document.getElementById('tut-btn');
        const tutorial = document.getElementById('tutorial');
        const closeTutorialBtn = document.getElementById('close-tutorial-btn');

        tutorialBtn.addEventListener('click', () => {
            openMenu.play();
            tutorial.style.display = 'block';
        });

        closeTutorialBtn.addEventListener('click', () => {
            tutorial.style.display = 'none';
        });
    }

    static initializeGameStart() {
        document.getElementById('start-btn').addEventListener('click', function() {
            const ui = new UI();
            ui.showGame();

            underwaterAmbiance.play().catch((error) => {
                console.error("Audio playback failed: ", error);
            });

            new Game();
        });
    }

    static initialize() {
        this.initializeTutorialHandlers();
        this.initializeGameStart();
    }
} 