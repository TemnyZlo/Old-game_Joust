export class Player {
    constructor(x, y, id, color) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.id = id;
        this.color = color;
        this.name = id;
        
        // Physics properties
        this.velocityX = 0;
        this.velocityY = 0;
        this.onGround = false;
        
        // Game properties
        this.health = 100;
        this.isAlive = true;
        
        // Movement properties
        this.moveSpeed = 5;
        this.jumpPower = 12;
        this.flapPower = 8;
        
        // Animation properties
        this.animationFrame = 0;
        this.facingDirection = 1; // 1 for right, -1 for left
    }

    moveLeft() {
        this.velocityX = -this.moveSpeed;
        this.facingDirection = -1;
    }

    moveRight() {
        this.velocityX = this.moveSpeed;
        this.facingDirection = 1;
    }

    jump() {
        if (this.onGround) {
            this.velocityY = -this.jumpPower;
            this.onGround = false;
        }
    }

    flap() {
        // Flapping gives a small upward boost even in air
        this.velocityY -= this.flapPower;
        // Limit upward velocity
        if (this.velocityY < -15) {
            this.velocityY = -15;
        }
    }

    update(deltaTime) {
        // Update animation
        this.animationFrame += deltaTime * 0.01;
        
        // Reset ground state (will be set by collision detection)
        this.onGround = false;
    }

    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            this.isAlive = false;
        }
    }

    heal(amount) {
        this.health += amount;
        if (this.health > 100) {
            this.health = 100;
        }
    }

    reset() {
        this.health = 100;
        this.isAlive = true;
        this.velocityX = 0;
        this.velocityY = 0;
        this.onGround = false;
    }
}