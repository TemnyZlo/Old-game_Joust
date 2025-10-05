export class GameRenderer {
    constructor(ctx) {
        this.ctx = ctx;
        this.canvas = ctx.canvas;
        this.animationTime = 0;
        this.spaceships = this.initializeSpaceships();
        this.planets = this.initializePlanets();
    }

    initializeSpaceships() {
        return [
            { x: -100, y: 150, speed: 1.2, size: 25, type: 'fighter' },
            { x: -150, y: 300, speed: 0.8, size: 35, type: 'cruiser' },
            { x: -80, y: 450, speed: 1.5, size: 20, type: 'scout' },
            { x: this.canvas.width + 100, y: 200, speed: -1.0, size: 30, type: 'transport' },
            { x: this.canvas.width + 120, y: 400, speed: -0.7, size: 40, type: 'battleship' }
        ];
    }

    initializePlanets() {
        return [
            { x: 100, y: 80, size: 60, color: '#ff4081', speed: 0.3, orbitRadius: 20 },
            { x: 600, y: 120, size: 45, color: '#7c4dff', speed: -0.2, orbitRadius: 15 },
            { x: 300, y: 50, size: 35, color: '#00d4ff', speed: 0.4, orbitRadius: 25 },
            { x: 700, y: 90, size: 50, color: '#00e676', speed: -0.3, orbitRadius: 18 }
        ];
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.animationTime += 0.016; // Roughly 60 FPS
    }

    drawBackground() {
        // Epic wormhole space background
        const wormholeGradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, this.canvas.width
        );
        wormholeGradient.addColorStop(0, '#000814'); // Deep space center
        wormholeGradient.addColorStop(0.2, '#ff0096'); // Magenta ring
        wormholeGradient.addColorStop(0.4, '#001d3d'); // Dark blue
        wormholeGradient.addColorStop(0.6, '#7c4dff'); // Purple ring
        wormholeGradient.addColorStop(0.8, '#003566'); // Medium blue
        wormholeGradient.addColorStop(1, '#000814'); // Outer space
        
        this.ctx.fillStyle = wormholeGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Wormhole spiral effect
        this.drawWormholeSpiral();
        
        // Draw animated space elements
        this.drawAnimatedPlanets();
        this.drawAnimatedSpaceships();
        
        this.drawSpaceBackground();
        this.drawStarfield();
        this.drawNebula();
    }

    drawWormholeSpiral() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Draw multiple spiral arms
        for (let arm = 0; arm < 6; arm++) {
            this.ctx.beginPath();
            this.ctx.strokeStyle = `rgba(${255 - arm * 30}, ${arm * 40}, 255, 0.3)`;
            this.ctx.lineWidth = 3;
            
            for (let i = 0; i < 100; i++) {
                const angle = (i * 0.3) + (this.animationTime * 2) + (arm * Math.PI / 3);
                const radius = i * 3;
                const x = centerX + Math.cos(angle) * radius;
                const y = centerY + Math.sin(angle) * radius;
                
                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }
            this.ctx.stroke();
        }
    }

    drawAnimatedSpaceships() {
        this.spaceships.forEach(ship => {
            // Update position
            ship.x += ship.speed;
            
            // Reset position when off screen
            if (ship.speed > 0 && ship.x > this.canvas.width + 200) {
                ship.x = -200;
                ship.y = Math.random() * (this.canvas.height - 200) + 100;
            } else if (ship.speed < 0 && ship.x < -200) {
                ship.x = this.canvas.width + 200;
                ship.y = Math.random() * (this.canvas.height - 200) + 100;
            }
            
            this.drawSpaceship(ship);
        });
    }

    drawSpaceship(ship) {
        this.ctx.save();
        this.ctx.translate(ship.x, ship.y);
        
        // Rotate based on direction
        if (ship.speed < 0) {
            this.ctx.scale(-1, 1);
        }
        
        // Ship body
        this.ctx.fillStyle = '#00d4ff';
        this.ctx.beginPath();
        this.ctx.moveTo(ship.size, 0);
        this.ctx.lineTo(-ship.size * 0.5, -ship.size * 0.3);
        this.ctx.lineTo(-ship.size * 0.8, 0);
        this.ctx.lineTo(-ship.size * 0.5, ship.size * 0.3);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Ship glow
        this.ctx.shadowColor = '#00d4ff';
        this.ctx.shadowBlur = 15;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
        
        // Engine trail
        if (Math.abs(ship.speed) > 0) {
            this.ctx.fillStyle = `rgba(255, 100, 0, ${0.5 + Math.sin(this.animationTime * 10) * 0.3})`;
            this.ctx.beginPath();
            this.ctx.ellipse(-ship.size * 0.8, 0, ship.size * 0.4, ship.size * 0.1, 0, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }

    drawAnimatedPlanets() {
        this.planets.forEach(planet => {
            // Calculate orbital position
            const orbitX = planet.x + Math.cos(this.animationTime * planet.speed) * planet.orbitRadius;
            const orbitY = planet.y + Math.sin(this.animationTime * planet.speed) * planet.orbitRadius;
            
            this.drawPlanet(orbitX, orbitY, planet.size, planet.color);
        });
    }

    drawPlanet(x, y, size, color) {
        // Planet body
        const gradient = this.ctx.createRadialGradient(x - size * 0.3, y - size * 0.3, 0, x, y, size);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, '#000814');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Planet atmosphere glow
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 20;
        this.ctx.beginPath();
        this.ctx.arc(x, y, size * 1.1, 0, Math.PI * 2);
        this.ctx.strokeStyle = `rgba(${this.hexToRgb(color).r}, ${this.hexToRgb(color).g}, ${this.hexToRgb(color).b}, 0.3)`;
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        // Planet surface details
        this.ctx.fillStyle = `rgba(0, 0, 0, 0.3)`;
        this.ctx.beginPath();
        this.ctx.arc(x + size * 0.2, y - size * 0.1, size * 0.15, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(x - size * 0.3, y + size * 0.2, size * 0.1, 0, Math.PI * 2);
        this.ctx.fill();
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 212, b: 255 };
    }

    drawSpaceBackground() {
        // Draw distant space structures
        this.drawSpaceStructures();
        
        // Draw cosmic phenomena
        this.drawCosmicPhenomena();
        
        // Draw space debris
        this.drawSpaceDebris();
    }

    drawSpaceStructures() {
        this.ctx.fillStyle = 'rgba(0, 119, 182, 0.6)';
        
        const structures = [
            { x: 50, y: 80, width: 30, height: 150 },
            { x: 150, y: 60, width: 25, height: 120 },
            { x: 280, y: 90, width: 35, height: 160 },
            { x: 420, y: 70, width: 28, height: 140 },
            { x: 580, y: 85, width: 32, height: 155 },
            { x: 720, y: 65, width: 26, height: 130 }
        ];
        
        structures.forEach(structure => {
            // Space tower base
            this.ctx.fillStyle = 'rgba(255, 0, 150, 0.7)';
            this.ctx.fillRect(structure.x, structure.y + structure.height - 40, structure.width * 0.4, 40);
            
            // Space tower top
            this.ctx.fillStyle = 'rgba(124, 77, 255, 0.6)';
            this.ctx.beginPath();
            this.ctx.rect(structure.x, structure.y, structure.width, structure.height);
            this.ctx.fill();
            
            // Glowing windows
            this.ctx.fillStyle = 'rgba(255, 64, 129, 0.8)';
            for (let i = 0; i < 5; i++) {
                const windowY = structure.y + (i * 25) + 10;
                this.ctx.fillRect(structure.x + 5, windowY, 4, 8);
                this.ctx.fillRect(structure.x + structure.width - 9, windowY, 4, 8);
            }
        });
    }

    drawCosmicPhenomena() {
        // Cosmic energy waves
        this.ctx.fillStyle = 'rgba(255, 0, 150, 0.3)';
        this.ctx.beginPath();
        this.ctx.moveTo(0, 120);
        
        // Create cosmic wave shape
        for (let x = 0; x <= this.canvas.width; x += 20) {
            const y = 120 + Math.sin(x * 0.03) * 20 + Math.sin(x * 0.07) * 10;
            this.ctx.lineTo(x, y);
        }
        
        this.ctx.lineTo(this.canvas.width, 0);
        this.ctx.lineTo(0, 0);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawSpaceDebris() {
        // Space debris and asteroids
        this.ctx.fillStyle = 'rgba(0, 119, 182, 0.4)';
        
        const debris = [
            { x: 80, y: 480, width: 40, height: 25 },
            { x: 200, y: 490, width: 30, height: 20 },
            { x: 350, y: 485, width: 35, height: 22 },
            { x: 500, y: 495, width: 32, height: 18 },
            { x: 650, y: 488, width: 28, height: 20 }
        ];
        
        debris.forEach(piece => {
            this.ctx.beginPath();
            this.ctx.ellipse(piece.x + piece.width/2, piece.y + piece.height/2, piece.width/2, piece.height/2, 0, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawStarfield() {
        // Draw twinkling stars
        const stars = [
            { x: 120, y: 50, size: 2, color: 'rgba(255, 255, 255, 0.9)', twinkle: Math.random() },
            { x: 250, y: 80, size: 1, color: 'rgba(255, 0, 150, 0.8)', twinkle: Math.random() },
            { x: 380, y: 40, size: 3, color: 'rgba(255, 255, 255, 0.7)', twinkle: Math.random() },
            { x: 520, y: 70, size: 2, color: 'rgba(124, 77, 255, 0.8)', twinkle: Math.random() },
            { x: 680, y: 60, size: 1, color: 'rgba(0, 255, 127, 0.6)', twinkle: Math.random() },
            { x: 90, y: 30, size: 2, color: 'rgba(0, 212, 255, 0.7)', twinkle: Math.random() },
            { x: 320, y: 90, size: 1, color: 'rgba(255, 64, 129, 0.8)', twinkle: Math.random() },
            { x: 580, y: 45, size: 2, color: 'rgba(124, 77, 255, 0.6)', twinkle: Math.random() },
            { x: 450, y: 25, size: 1, color: 'rgba(255, 255, 0, 0.9)', twinkle: Math.random() },
            { x: 650, y: 35, size: 2, color: 'rgba(0, 212, 255, 0.5)', twinkle: Math.random() }
        ];
        
        stars.forEach(star => {
            // Add twinkling effect
            const twinkleIntensity = 0.5 + Math.sin(this.animationTime * 3 + star.twinkle * 10) * 0.5;
            const adjustedColor = star.color.replace(/[\d.]+\)$/, `${twinkleIntensity})`);
            
            const gradient = this.ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size * 4);
            gradient.addColorStop(0, adjustedColor);
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size * 4, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawNebula() {
        // Draw colorful nebula clouds
        const nebulaClouds = [
            { x: 200, y: 100, size: 80, color: 'rgba(255, 0, 150, 0.3)' },
            { x: 500, y: 150, size: 60, color: 'rgba(0, 255, 127, 0.25)' },
            { x: 350, y: 80, size: 70, color: 'rgba(255, 64, 129, 0.2)' },
            { x: 600, y: 200, size: 90, color: 'rgba(124, 77, 255, 0.3)' }
        ];
        
        nebulaClouds.forEach(cloud => {
            // Animate nebula movement
            const animatedX = cloud.x + Math.sin(this.animationTime * 0.5) * 20;
            const animatedY = cloud.y + Math.cos(this.animationTime * 0.3) * 15;
            
            const gradient = this.ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.size);
            gradient.addColorStop(0, cloud.color);
            gradient.addColorStop(1, 'transparent');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(animatedX, animatedY, cloud.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawPlatforms(platforms) {
        platforms.forEach(platform => {
            this.drawPlatform(platform);
        });
    }

    drawPlatform(platform) {
        // Space platform base with cosmic theme
        this.ctx.fillStyle = platform.color;
        this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        // Cosmic energy platform highlight
        this.ctx.fillStyle = 'rgba(0, 212, 255, 0.6)';
        this.ctx.fillRect(platform.x, platform.y, platform.width, 3);
        
        // Space platform shadow
        this.ctx.fillStyle = 'rgba(0, 8, 20, 0.8)';
        this.ctx.fillRect(platform.x, platform.y + platform.height - 3, platform.width, 3);
        
        // Add cosmic glow effect
        const gradient = this.ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
        gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
        gradient.addColorStop(1, 'transparent');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        // Add holographic grid lines
        this.ctx.strokeStyle = 'rgba(0, 212, 255, 0.4)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        for (let i = 0; i < platform.width; i += 20) {
            this.ctx.moveTo(platform.x + i, platform.y);
            this.ctx.lineTo(platform.x + i, platform.y + platform.height);
        }
        this.ctx.stroke();
    }

    drawPlayer(player) {
        const ctx = this.ctx;
        
        // Save context for transformations
        ctx.save();
        
        // Move to player center for rotation
        ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
        
        // Flip horizontally based on facing direction
        if (player.facingDirection === -1) {
            ctx.scale(-1, 1);
        }
        
        // Draw player body (ostrich-like bird)
        this.drawPlayerBody(ctx, player);
        
        // Restore context
        ctx.restore();
        
        // Draw player name
        this.drawPlayerName(player);
    }

    drawPlayerBody(ctx, player) {
        const halfWidth = player.width / 2;
        const halfHeight = player.height / 2;
        
        // Duck body (more rounded)
        ctx.fillStyle = player.color;
        ctx.beginPath();
        ctx.ellipse(0, 8, halfWidth * 0.9, halfHeight * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Duck head (larger and rounder)
        ctx.fillStyle = player.color;
        ctx.beginPath();
        ctx.arc(halfWidth * 0.2, -halfHeight * 0.3, halfWidth * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Duck bill (flatter and wider)
        ctx.fillStyle = '#FFA500'; // Orange
        ctx.beginPath();
        ctx.ellipse(halfWidth * 0.7, -halfWidth * 0.25, halfWidth * 0.3, halfWidth * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Bill detail line
        ctx.strokeStyle = '#CC7700';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(halfWidth * 0.5, -halfWidth * 0.25);
        ctx.lineTo(halfWidth * 0.9, -halfWidth * 0.25);
        ctx.stroke();
        
        // Nostril
        ctx.fillStyle = '#CC7700';
        ctx.beginPath();
        ctx.arc(halfWidth * 0.8, -halfWidth * 0.3, 1, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        
        // Duck eye (larger)
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(halfWidth * 0.3, -halfHeight * 0.4, 5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(halfWidth * 0.35, -halfHeight * 0.4, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Add cosmic glow to eye
        ctx.fillStyle = 'rgba(0, 212, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(halfWidth * 0.37, -halfHeight * 0.42, 1, 0, Math.PI * 2);
        ctx.fill();
        
        // Duck wing (more detailed)
        ctx.strokeStyle = player.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-halfWidth * 0.2, 5);
        ctx.lineTo(-halfWidth * 0.8, 0);
        ctx.lineTo(-halfWidth * 0.6, halfHeight * 0.3);
        ctx.stroke();
        
        // Wing feather details
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-halfWidth * 0.4, 8);
        ctx.lineTo(-halfWidth * 0.7, 5);
        ctx.moveTo(-halfWidth * 0.5, 12);
        ctx.lineTo(-halfWidth * 0.75, 8);
        ctx.stroke();
        
        // Duck webbed feet
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 3;
        ctx.beginPath();
        // Left foot
        ctx.moveTo(-halfWidth * 0.3, halfHeight * 0.6);
        ctx.lineTo(-halfWidth * 0.3, halfHeight * 0.9);
        // Right foot
        ctx.moveTo(halfWidth * 0.1, halfHeight * 0.6);
        ctx.lineTo(halfWidth * 0.1, halfHeight * 0.9);
        ctx.stroke();
        
        // Webbed foot details
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        // Left webbed foot
        ctx.ellipse(-halfWidth * 0.3, halfHeight * 0.9, 6, 3, 0, 0, Math.PI * 2);
        // Right webbed foot
        ctx.ellipse(halfWidth * 0.1, halfHeight * 0.9, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Tail feathers
        ctx.fillStyle = player.color;
        ctx.beginPath();
        ctx.ellipse(-halfWidth * 0.8, halfHeight * 0.2, halfWidth * 0.3, halfHeight * 0.2, -0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Add cosmic energy aura around duck
        const auraGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, halfWidth * 2);
        auraGradient.addColorStop(0, 'rgba(0, 212, 255, 0.1)');
        auraGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGradient;
        ctx.beginPath();
        ctx.arc(0, 0, halfWidth * 2, 0, Math.PI * 2);
        ctx.fill();
    }

    drawPlayerName(player) {
        this.ctx.fillStyle = '#00d4ff';
        this.ctx.strokeStyle = '#000814';
        this.ctx.lineWidth = 2;
        this.ctx.font = '12px Orbitron, monospace';
        this.ctx.textAlign = 'center';
        
        const textX = player.x + player.width / 2;
        const textY = player.y - 10;
        
        this.ctx.strokeText(player.name, textX, textY);
        this.ctx.fillText(player.name, textX, textY);
        
        // Add cosmic glow to name
        this.ctx.shadowColor = '#00d4ff';
        this.ctx.shadowBlur = 10;
        this.ctx.fillText(player.name, textX, textY);
        this.ctx.shadowBlur = 0;
    }

    drawUI(scores, round) {
        // This is handled by the HTML UI, but we could add canvas-based UI elements here
        // For example, health bars, power-ups, etc.
    }

    // Utility method for drawing text with outline
    drawTextWithOutline(text, x, y, fillColor = '#00d4ff', strokeColor = '#000814', font = '16px Orbitron, monospace') {
        this.ctx.font = font;
        this.ctx.textAlign = 'center';
        this.ctx.lineWidth = 3;
        
        this.ctx.strokeStyle = strokeColor;
        this.ctx.strokeText(text, x, y);
        
        this.ctx.fillStyle = fillColor;
        this.ctx.fillText(text, x, y);
        
        // Add cosmic glow
        this.ctx.shadowColor = fillColor;
        this.ctx.shadowBlur = 15;
        this.ctx.fillText(text, x, y);
        this.ctx.shadowBlur = 0;
    }
}