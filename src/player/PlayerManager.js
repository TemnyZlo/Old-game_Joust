export class PlayerManager {
    constructor() {
        this.currentPlayer = null;
        this.badges = this.initializeBadges();
    }

    async init() {
        // Load player data from localStorage
        const savedPlayer = localStorage.getItem('joustPlayer');
        if (savedPlayer) {
            this.currentPlayer = JSON.parse(savedPlayer);
        }
    }

    initializeBadges() {
        return [
            {
                id: 'first_game',
                name: 'First Flight',
                description: 'Played your first game',
                icon: '🎮',
                condition: (stats) => stats.gamesPlayed >= 1
            },
            {
                id: 'eco_warrior',
                name: 'Eco Warrior',
                description: 'Contributed to environmental awareness',
                icon: '🌱',
                condition: (stats) => stats.gamesPlayed >= 5
            },
            {
                id: 'unity_champion',
                name: 'Unity Champion',
                description: 'Promoted social unity through gaming',
                icon: '🤝',
                condition: (stats) => stats.gamesPlayed >= 10
            },
            {
                id: 'justice_advocate',
                name: 'Justice Advocate',
                description: 'Stood for equality and fair play',
                icon: '⚖️',
                condition: (stats) => stats.gamesWon >= 5
            },
            {
                id: 'sustainability_hero',
                name: 'Sustainability Hero',
                description: 'Championed sustainable gaming practices',
                icon: '♻️',
                condition: (stats) => stats.gamesPlayed >= 20
            },
            {
                id: 'community_builder',
                name: 'Community Builder',
                description: 'Helped build an inclusive gaming community',
                icon: '🏗️',
                condition: (stats) => stats.gamesPlayed >= 15
            },
            {
                id: 'change_maker',
                name: 'Change Maker',
                description: 'Making a difference through gaming',
                icon: '✨',
                condition: (stats) => stats.gamesWon >= 10
            },
            {
                id: 'earth_guardian',
                name: 'Earth Guardian',
                description: 'Protected our planet through awareness',
                icon: '🌍',
                condition: (stats) => stats.gamesPlayed >= 30
            }
        ];
    }

    setPlayer(name) {
        if (!this.currentPlayer) {
            this.currentPlayer = {
                name: name,
                badges: [],
                stats: {
                    gamesPlayed: 0,
                    gamesWon: 0,
                    totalScore: 0,
                    impactPoints: 0
                },
                joinDate: new Date().toISOString()
            };
        } else {
            this.currentPlayer.name = name;
        }
        
        this.savePlayer();
        this.checkAndAwardBadges();
    }

    getCurrentPlayer() {
        return this.currentPlayer;
    }

    getAllBadges() {
        return this.badges;
    }

    awardGameBadges(gameResult) {
        if (!this.currentPlayer) return;

        // Update stats
        this.currentPlayer.stats.gamesPlayed++;
        this.currentPlayer.stats.totalScore += gameResult.player1.score;
        this.currentPlayer.stats.impactPoints += 10; // Base impact points per game

        // Check if player won
        if (gameResult.winner && gameResult.winner.name === this.currentPlayer.name) {
            this.currentPlayer.stats.gamesWon++;
            this.currentPlayer.stats.impactPoints += 20; // Bonus for winning
        }

        this.checkAndAwardBadges();
        this.savePlayer();
    }

    checkAndAwardBadges() {
        if (!this.currentPlayer) return;

        const earnedBadgeIds = this.currentPlayer.badges.map(b => b.id);
        
        this.badges.forEach(badge => {
            if (!earnedBadgeIds.includes(badge.id) && 
                badge.condition(this.currentPlayer.stats)) {
                
                this.currentPlayer.badges.push({
                    id: badge.id,
                    name: badge.name,
                    earnedDate: new Date().toISOString()
                });

                // Show notification for new badge
                if (typeof window !== 'undefined' && window.app && window.app.uiManager) {
                    window.app.uiManager.showNotification(
                        `New badge earned: ${badge.name}!`, 
                        'success'
                    );
                }
            }
        });
    }

    savePlayer() {
        if (this.currentPlayer) {
            localStorage.setItem('joustPlayer', JSON.stringify(this.currentPlayer));
        }
    }

    getPlayerStats() {
        return this.currentPlayer ? this.currentPlayer.stats : null;
    }
}