export class Platform {
    constructor(x, y, width, height, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        
        // Visual properties
        this.color = this.getColorByType(type);
    }

    getColorByType(type) {
        switch (type) {
            case 'normal':
                return '#0077b6'; // Space blue
            case 'ice':
                return '#7c4dff'; // Cosmic purple
            case 'lava':
                return '#ff4081'; // Cosmic pink
            case 'spring':
                return '#00d4ff'; // Cosmic cyan
            default:
                return '#0077b6';
        }
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    // Special platform effects
    getEffect() {
        switch (this.type) {
            case 'ice':
                return { friction: 0.98 }; // Slippery
            case 'spring':
                return { bounce: 1.5 }; // Extra bounce
            case 'lava':
                return { damage: 10 }; // Damages player
            default:
                return {};
        }
    }
}