import { Player } from './Player.js';
import { Platform } from './Platform.js';
import { InputHandler } from './InputHandler.js';
import { CollisionDetector } from './CollisionDetector.js';
import { GameRenderer } from './GameRenderer.js';
import { SoundManager } from './SoundManager.js';

export class GameManager {
    constructor(canvas, playerManager, impactTracker) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.playerManager = playerManager;
        this.impactTracker = impactTracker;
        this.soundManager = new SoundManager();
        
        this.gameState = 'waiting'; // waiting, playing, paused, ended
        this.gameLoop = null;
        this.onGameEnd = null;
        
        this.initializeGame();
    }

    initializeGame() {
        // Game settings
        this.settings = {
            gravity: 0.5,
            maxRounds: 5,
            roundTime: 60000, // 60 seconds per round
            respawnDelay: 2000
        };

        // Game state
        this.currentRound = 1;
        this.roundStartTime = 0;
        this.scores = { player1: 0, player2: 0 };
        
        // Create players
        this.player1 = new Player(150, 300, 'player1', '#ff6b6b');
        this.player2 = new Player(650, 300, 'player2', '#4ecdc4');
        
        // Set player names
        const currentPlayer = this.playerManager.getCurrentPlayer();
        this.player1.name = currentPlayer ? currentPlayer.name : 'Player 1';
        this.player2.name = 'AI Opponent'; // For now, player 2 is AI
        
        // Create platforms
        this.platforms = [
            new Platform(0, 580, 800, 20), // Ground
            new Platform(200, 450, 150, 20),
            new Platform(450, 450, 150, 20),
            new Platform(100, 320, 100, 20),
            new Platform(600, 320, 100, 20),
            new Platform(350, 250, 100, 20)
        ];

        // Initialize systems
        this.inputHandler = new InputHandler();
        this.collisionDetector = new CollisionDetector();
        this.renderer = new GameRenderer(this.ctx);
        
        // Initialize sound manager
        this.soundManager = new SoundManager();
        
        // Set up input controls
        this.setupControls();
    }

    setupControls() {
        // Player 1 controls (WASD + Space)
        this.inputHandler.bindKey('KeyW', () => {
            this.player1.jump();
            this.soundManager.playRandomComm();
        });
        this.inputHandler.bindKey('KeyA', () => this.player1.moveLeft());
        this.inputHandler.bindKey('KeyD', () => this.player1.moveRight());
        this.inputHandler.bindKey('Space', () => {
            this.player1.flap();
            this.soundManager.playRandomThruster();
        });

        // Player 2 controls (Arrow keys + Enter) - for local multiplayer
        this.inputHandler.bindKey('ArrowUp', () => {
            this.player2.jump();
            this.soundManager.playRandomComm();
        });
        this.inputHandler.bindKey('ArrowLeft', () => this.player2.moveLeft());
        this.inputHandler.bindKey('ArrowRight', () => this.player2.moveRight());
        this.inputHandler.bindKey('Enter', () => {
            this.player2.flap();
            this.soundManager.playRandomThruster();
        });
    }

    start() {
        this.gameState = 'playing';
        this.roundStartTime = Date.now();
        this.updateUI();
        this.gameLoop = requestAnimationFrame(() => this.update());
    }

    update() {
        if (this.gameState !== 'playing') return;

        const deltaTime = 16; // Assume 60 FPS
        
        // Update players
        this.updatePlayer(this.player1, deltaTime);
        this.updatePlayer(this.player2, deltaTime);
        
        // Simple AI for player 2
        this.updateAI();
        
        // Check collisions
        this.checkCollisions();
        
        // Check round conditions
        this.checkRoundEnd();
        
        // Render everything
        this.render();
        
        // Continue game loop
        if (this.gameState === 'playing') {
            this.gameLoop = requestAnimationFrame(() => this.update());
        }
    }

    updatePlayer(player, deltaTime) {
        // Apply gravity
        player.velocityY += this.settings.gravity;
        
        // Update position
        player.x += player.velocityX;
        player.y += player.velocityY;
        
        // Apply friction
        player.velocityX *= 0.95;
        
        // Boundary checks
        if (player.x < 0) player.x = 0;
        if (player.x > this.canvas.width - player.width) {
            player.x = this.canvas.width - player.width;
        }
        
        // Check if player fell off screen
        if (player.y > this.canvas.height) {
            this.respawnPlayer(player);
            
            // Play engine malfunction sound when falling off
            this.soundManager.playRandomMalfunction();
        }
    }

    updateAI() {
        // Simple AI behavior for player 2
        const ai = this.player2;
        const target = this.player1;
        
        // Move towards player 1 at same speed as player
        if (Math.abs(target.x - ai.x) > 50) {
            if (target.x < ai.x) {
                ai.moveLeft();
            } else {
                ai.moveRight();
            }
        }
        
        // Jump if player 1 is above
        if (target.y < ai.y - 50 && Math.abs(target.x - ai.x) < 100) {
            if (Math.random() < 0.015) { // 1.5% chance per frame - more balanced
                ai.jump();
                this.soundManager.playRandomComm();
            }
        }
        
        // Flap occasionally
        if (Math.random() < 0.008) { // 0.8% chance per frame - more balanced
            ai.flap();
            this.soundManager.playRandomThruster();
        }
    }

    checkCollisions() {
        // Platform collisions for both players
        [this.player1, this.player2].forEach(player => {
            this.platforms.forEach(platform => {
                if (this.collisionDetector.checkPlayerPlatform(player, platform)) {
                    // Land on platform
                    player.y = platform.y - player.height;
                    player.velocityY = 0;
                    player.onGround = true;
                    
                    // Play landing sound occasionally
                    if (Math.random() < 0.3) {
                        this.soundManager.playSound('landing');
                    }
                }
            });
        });

        // Player vs player collision (jousting)
        if (this.collisionDetector.checkPlayerPlayer(this.player1, this.player2)) {
            this.handleJoustCollision();
        }
    }

    handleJoustCollision() {
        // Determine winner based on position and momentum
        const p1 = this.player1;
        const p2 = this.player2;
        
        let winner = null;
        
        // Higher player wins
        if (Math.abs(p1.y - p2.y) > 20) {
            winner = p1.y < p2.y ? p1 : p2;
        } else {
            // Similar height, faster player wins
            const p1Speed = Math.abs(p1.velocityX) + Math.abs(p1.velocityY);
            const p2Speed = Math.abs(p2.velocityX) + Math.abs(p2.velocityY);
            winner = p1Speed > p2Speed ? p1 : p2;
        }
        
        if (winner) {
            this.scorePoint(winner);
            this.respawnBothPlayers();
            
            // Play collision sound
            this.soundManager.playSound('collision');
            
            // Winner communicates victory, loser has engine malfunction
            setTimeout(() => {
                if (winner === this.player1) {
                    this.soundManager.playRandomComm();
                    setTimeout(() => this.soundManager.playRandomMalfunction(), 500);
                } else {
                    this.soundManager.playRandomMalfunction();
                    setTimeout(() => this.soundManager.playRandomComm(), 500);
                }
            }, 200);
        }
    }

    scorePoint(winner) {
        if (winner === this.player1) {
            this.scores.player1++;
        } else {
            this.scores.player2++;
        }
        
        this.updateUI();
        
        // Check if round is won
        if (this.scores.player1 >= 3 || this.scores.player2 >= 3) {
            this.endRound();
        }
    }

    respawnPlayer(player) {
        if (player === this.player1) {
            player.x = 150;
            player.y = 300;
        } else {
            player.x = 650;
            player.y = 300;
        }
        player.velocityX = 0;
        player.velocityY = 0;
    }

    respawnBothPlayers() {
        setTimeout(() => {
            this.respawnPlayer(this.player1);
            this.respawnPlayer(this.player2);
        }, this.settings.respawnDelay);
    }

    checkRoundEnd() {
        const elapsed = Date.now() - this.roundStartTime;
        if (elapsed > this.settings.roundTime) {
            this.endRound();
        }
    }

    endRound() {
        this.currentRound++;
        
        if (this.currentRound > this.settings.maxRounds) {
            this.endGame();
        } else {
            // Start next round
            this.roundStartTime = Date.now();
            this.respawnBothPlayers();
            this.updateUI();
        }
    }

    endGame() {
        this.gameState = 'ended';
        
        // Determine overall winner
        let winner = null;
        if (this.scores.player1 > this.scores.player2) {
            winner = this.player1;
        } else if (this.scores.player2 > this.scores.player1) {
            winner = this.player2;
        }
        
        const result = {
            player1: { name: this.player1.name, score: this.scores.player1 },
            player2: { name: this.player2.name, score: this.scores.player2 },
            winner: winner
        };
        
        if (this.onGameEnd) {
            this.onGameEnd(result);
        }
        
        // Play victory sounds
        if (winner) {
            this.soundManager.playSound('victory');
        } else {
            // It's a tie - both pilots communicate
            this.soundManager.playRandomComm();
            setTimeout(() => this.soundManager.playRandomComm(), 300);
        }
    }

    updateUI() {
        // Update score display
        document.getElementById('p1-score').textContent = this.scores.player1;
        document.getElementById('p2-score').textContent = this.scores.player2;
        document.getElementById('p1-name').textContent = this.player1.name;
        document.getElementById('p2-name').textContent = this.player2.name;
        document.getElementById('round-counter').textContent = `Round ${this.currentRound}`;
    }

    render() {
        this.renderer.clear();
        this.renderer.drawBackground();
        this.renderer.drawPlatforms(this.platforms);
        this.renderer.drawPlayer(this.player1);
        this.renderer.drawPlayer(this.player2);
        this.renderer.drawUI(this.scores, this.currentRound);
    }

    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.gameLoop = requestAnimationFrame(() => this.update());
        }
    }

    stop() {
        this.gameState = 'ended';
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
        }
    }

    getSoundManager() {
        return this.soundManager;
    }
}