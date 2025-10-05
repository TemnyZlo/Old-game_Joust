export class UIManager {
    constructor() {
        this.currentScreen = null;
    }

    showScreen(screenId) {
        // Hide current screen
        if (this.currentScreen) {
            this.currentScreen.classList.remove('active');
        }

        // Show new screen
        const newScreen = document.getElementById(screenId);
        if (newScreen) {
            newScreen.classList.add('active');
            this.currentScreen = newScreen;
        }
    }

    updateScore(player1Score, player2Score) {
        document.getElementById('p1-score').textContent = player1Score;
        document.getElementById('p2-score').textContent = player2Score;
    }

    updateRound(roundNumber) {
        document.getElementById('round-counter').textContent = `Round ${roundNumber}`;
    }

    updatePlayerNames(player1Name, player2Name) {
        document.getElementById('p1-name').textContent = player1Name;
        document.getElementById('p2-name').textContent = player2Name;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });

        // Set background color based on type
        const colors = {
            info: '#2563eb',
            success: '#22c55e',
            warning: '#f59e0b',
            error: '#ef4444'
        };
        notification.style.backgroundColor = colors[type] || colors.info;

        // Add to DOM
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}