import { GameManager } from './game/GameManager.js';
import { UIManager } from './ui/UIManager.js';
import { PlayerManager } from './player/PlayerManager.js';
import { ImpactTracker } from './impact/ImpactTracker.js';

class App {
    constructor() {
        this.gameManager = null;
        this.uiManager = new UIManager();
        this.playerManager = new PlayerManager();
        this.impactTracker = new ImpactTracker();
        
        this.init();
    }

    async init() {
        // Show loading screen
        this.uiManager.showScreen('loading-screen');
        
        // Simulate loading time
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Initialize managers
        await this.playerManager.init();
        await this.impactTracker.init();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Show main menu
        this.uiManager.showScreen('main-menu');
        
        // Update UI with player data
        this.updatePlayerUI();
    }

    setupEventListeners() {
        // Auth events
        document.getElementById('login-btn').addEventListener('click', () => {
            this.handleLogin();
        });

        document.getElementById('username-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleLogin();
            }
        });

        // Menu events
        document.getElementById('play-btn').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('impact-btn').addEventListener('click', () => {
            this.showImpactDashboard();
        });

        document.getElementById('back-to-menu').addEventListener('click', () => {
            this.uiManager.showScreen('main-menu');
        });

        // Game events
        document.getElementById('pause-btn').addEventListener('click', () => {
            if (this.gameManager) {
                this.gameManager.togglePause();
            }
        });

        document.getElementById('mute-btn').addEventListener('click', () => {
            if (this.gameManager) {
                const soundManager = this.gameManager.getSoundManager();
                const isMuted = soundManager.toggleMute();
                const muteBtn = document.getElementById('mute-btn');
                muteBtn.textContent = isMuted ? '🔇 MUTED' : '🔊 AUDIO';
                muteBtn.classList.toggle('muted', isMuted);
            }
        });

        document.getElementById('quit-btn').addEventListener('click', () => {
            this.endGame();
        });

        // Game over events
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('menu-btn').addEventListener('click', () => {
            this.uiManager.showScreen('main-menu');
        });
    }

    handleLogin() {
        const username = document.getElementById('username-input').value.trim();
        if (username.length < 3) {
            alert('Please enter a username with at least 3 characters');
            return;
        }

        this.playerManager.setPlayer(username);
        this.updatePlayerUI();
    }

    updatePlayerUI() {
        const player = this.playerManager.getCurrentPlayer();
        if (player) {
            // Show player info
            document.getElementById('auth-section').style.display = 'none';
            document.getElementById('player-info').style.display = 'block';
            document.getElementById('menu-buttons').style.display = 'block';

            // Update player display
            document.getElementById('player-name').textContent = player.name;
            document.getElementById('player-avatar').textContent = player.name.charAt(0).toUpperCase();
            
            // Update badges
            this.updateBadgesDisplay();
        }

        // Update impact stats
        this.updateImpactStats();
    }

    updateBadgesDisplay() {
        const player = this.playerManager.getCurrentPlayer();
        const badgesContainer = document.getElementById('player-badges');
        const allBadgesContainer = document.getElementById('all-badges');
        
        if (player) {
            // Update mini badges display
            badgesContainer.innerHTML = '';
            player.badges.slice(0, 3).forEach(badge => {
                const badgeEl = document.createElement('span');
                badgeEl.className = 'badge';
                badgeEl.textContent = badge.name;
                badgesContainer.appendChild(badgeEl);
            });

            // Update full badges display
            if (allBadgesContainer) {
                allBadgesContainer.innerHTML = '';
                this.playerManager.getAllBadges().forEach(badge => {
                    const badgeCard = document.createElement('div');
                    badgeCard.className = `badge-card ${player.badges.some(b => b.id === badge.id) ? 'earned' : ''}`;
                    badgeCard.innerHTML = `
                        <div class="badge-icon">${badge.icon}</div>
                        <div class="badge-name">${badge.name}</div>
                        <div class="badge-description">${badge.description}</div>
                    `;
                    allBadgesContainer.appendChild(badgeCard);
                });
            }
        }
    }

    updateImpactStats() {
        const stats = this.impactTracker.getGlobalStats();
        document.getElementById('trees-planted').textContent = stats.treesPlanted.toLocaleString();
        document.getElementById('awareness-raised').textContent = `${stats.awarenessRaised}%`;
    }

    startGame() {
        const canvas = document.getElementById('game-canvas');
        this.gameManager = new GameManager(canvas, this.playerManager, this.impactTracker);
        
        this.gameManager.onGameEnd = (result) => {
            this.handleGameEnd(result);
        };

        this.uiManager.showScreen('game-screen');
        this.gameManager.start();
    }

    handleGameEnd(result) {
        // Update UI with results
        document.getElementById('final-p1-name').textContent = result.player1.name;
        document.getElementById('final-p1-score').textContent = result.player1.score;
        document.getElementById('final-p2-name').textContent = result.player2.name;
        document.getElementById('final-p2-score').textContent = result.player2.score;

        const winnerText = result.winner ? 
            `${result.winner.name} Wins!` : 
            "It's a Tie!";
        document.getElementById('winner-announcement').textContent = winnerText;

        // Award badges and track impact
        this.playerManager.awardGameBadges(result);
        this.impactTracker.recordGameImpact(result);

        // Update displays
        this.updatePlayerUI();
        
        this.uiManager.showScreen('game-over-screen');
    }

    endGame() {
        if (this.gameManager) {
            this.gameManager.stop();
            this.gameManager = null;
        }
        this.uiManager.showScreen('main-menu');
    }

    showImpactDashboard() {
        this.updateBadgesDisplay();
        this.uiManager.showScreen('impact-screen');
    }
}

// Start the application
new App();