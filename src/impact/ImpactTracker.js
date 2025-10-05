export class ImpactTracker {
    constructor() {
        this.globalStats = {
            treesPlanted: 1247,
            awarenessRaised: 89,
            carbonOffset: 2.3,
            playersUnited: 1523
        };
        this.personalImpact = {
            carbonOffset: 0,
            awarenessContribution: 0,
            unityPoints: 0
        };
    }

    async init() {
        // Load personal impact from localStorage
        const savedImpact = localStorage.getItem('joustImpact');
        if (savedImpact) {
            this.personalImpact = JSON.parse(savedImpact);
        }

        // Simulate real-time global stats updates
        this.startGlobalStatsUpdates();
    }

    startGlobalStatsUpdates() {
        setInterval(() => {
            // Simulate organic growth in global stats
            this.globalStats.treesPlanted += Math.floor(Math.random() * 3);
            this.globalStats.awarenessRaised = Math.min(100, 
                this.globalStats.awarenessRaised + (Math.random() * 0.1));
            this.globalStats.playersUnited += Math.floor(Math.random() * 2);
            
            // Update UI if visible
            this.updateGlobalStatsDisplay();
        }, 30000); // Update every 30 seconds
    }

    recordGameImpact(gameResult) {
        // Each game contributes to environmental and social impact
        const gameImpact = {
            carbonOffset: 0.1, // kg CO2 per game
            awarenessContribution: 1, // awareness points
            unityPoints: 5 // unity points for playing together
        };

        // Bonus impact for longer games or higher scores
        const totalScore = gameResult.player1.score + gameResult.player2.score;
        const bonusMultiplier = Math.min(2, 1 + (totalScore / 100));
        
        this.personalImpact.carbonOffset += gameImpact.carbonOffset * bonusMultiplier;
        this.personalImpact.awarenessContribution += gameImpact.awarenessContribution;
        this.personalImpact.unityPoints += gameImpact.unityPoints;

        // Update global stats
        this.globalStats.carbonOffset += gameImpact.carbonOffset * bonusMultiplier;
        
        this.saveImpact();
        this.updateGlobalStatsDisplay();
    }

    getGlobalStats() {
        return this.globalStats;
    }

    getPersonalImpact() {
        return this.personalImpact;
    }

    saveImpact() {
        localStorage.setItem('joustImpact', JSON.stringify(this.personalImpact));
    }

    updateGlobalStatsDisplay() {
        // Update the global stats display if elements exist
        const treesElement = document.getElementById('trees-planted');
        const awarenessElement = document.getElementById('awareness-raised');
        
        if (treesElement) {
            treesElement.textContent = this.globalStats.treesPlanted.toLocaleString();
        }
        
        if (awarenessElement) {
            awarenessElement.textContent = `${Math.floor(this.globalStats.awarenessRaised)}%`;
        }
    }

    generateImpactReport() {
        return {
            environmental: {
                carbonOffset: this.personalImpact.carbonOffset,
                treesEquivalent: Math.floor(this.personalImpact.carbonOffset / 0.02), // Rough calculation
                sustainabilityScore: Math.min(100, this.personalImpact.carbonOffset * 10)
            },
            social: {
                unityPoints: this.personalImpact.unityPoints,
                awarenessContribution: this.personalImpact.awarenessContribution,
                communityImpact: Math.floor(this.personalImpact.unityPoints / 10)
            },
            global: this.globalStats
        };
    }
}