export class InputHandler {
    constructor() {
        this.keys = new Map();
        this.keyBindings = new Map();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys.set(e.code, true);
            
            // Execute bound action if exists
            const action = this.keyBindings.get(e.code);
            if (action) {
                e.preventDefault();
                action();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys.set(e.code, false);
        });

        // Prevent context menu on right click
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }

    bindKey(keyCode, action) {
        this.keyBindings.set(keyCode, action);
    }

    unbindKey(keyCode) {
        this.keyBindings.delete(keyCode);
    }

    isKeyPressed(keyCode) {
        return this.keys.get(keyCode) || false;
    }

    // Continuous key checking for smooth movement
    checkContinuousKeys() {
        // This would be called in the game loop for smooth movement
        // For now, we're using discrete key presses for simplicity
    }

    // Clean up event listeners
    destroy() {
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
        document.removeEventListener('contextmenu', this.handleContextMenu);
    }
}