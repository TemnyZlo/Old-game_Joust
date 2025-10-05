export class CollisionDetector {
    constructor() {
        // Collision detection utilities
    }

    checkPlayerPlatform(player, platform) {
        const playerBounds = player.getBounds();
        const platformBounds = platform.getBounds();
        
        // Check if player is falling and intersecting with platform
        if (player.velocityY > 0 && 
            this.isIntersecting(playerBounds, platformBounds)) {
            
            // Check if player was above the platform
            const playerBottom = playerBounds.y + playerBounds.height;
            const platformTop = platformBounds.y;
            
            if (playerBottom - player.velocityY <= platformTop) {
                return true;
            }
        }
        
        return false;
    }

    checkPlayerPlayer(player1, player2) {
        const bounds1 = player1.getBounds();
        const bounds2 = player2.getBounds();
        
        return this.isIntersecting(bounds1, bounds2);
    }

    isIntersecting(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    // More precise collision detection for circular objects
    checkCircleCollision(obj1, obj2, radius1, radius2) {
        const center1 = {
            x: obj1.x + obj1.width / 2,
            y: obj1.y + obj1.height / 2
        };
        const center2 = {
            x: obj2.x + obj2.width / 2,
            y: obj2.y + obj2.height / 2
        };
        
        const distance = Math.sqrt(
            Math.pow(center2.x - center1.x, 2) + 
            Math.pow(center2.y - center1.y, 2)
        );
        
        return distance < (radius1 + radius2);
    }

    // Get collision normal for physics response
    getCollisionNormal(rect1, rect2) {
        const center1 = {
            x: rect1.x + rect1.width / 2,
            y: rect1.y + rect1.height / 2
        };
        const center2 = {
            x: rect2.x + rect2.width / 2,
            y: rect2.y + rect2.height / 2
        };
        
        const dx = center2.x - center1.x;
        const dy = center2.y - center1.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length === 0) return { x: 0, y: -1 };
        
        return {
            x: dx / length,
            y: dy / length
        };
    }
}