class UIManager {
    constructor() {
        // Elementos da UI
        this.infoBtn = document.getElementById('info-btn');
        this.statsCard = document.getElementById('stats-card');
        this.pomodoroWidget = document.getElementById('pomodoro-widget');
        this.infoPopupOverlay = document.getElementById('info-popup-overlay');
        this.closeInfoPopupBtn = document.getElementById('close-info-popup-btn');

        // Elementos das Estatísticas
        this.tasksCompletedStat = document.getElementById('tasks-completed-stat');
        this.timeRemainingStat = document.getElementById('time-remaining-stat');

        // Elementos do Countdown
        this.countdownStat = document.getElementById('countdown-stat');
        this.countdownTargetDisplay = document.getElementById('countdown-target-display');
        this.countdownSettingsBtn = document.getElementById('countdown-settings-btn');
        this.countdownSettingsOverlay = document.getElementById('countdown-settings-overlay');
        this.countdownTimeInput = document.getElementById('countdown-time-input');
        this.saveCountdownBtn = document.getElementById('save-countdown-btn');
        this.cancelCountdownBtn = document.getElementById('cancel-countdown-btn');
        
        this.targetTime = Storage.get('targetTime') || '21:00';
        this.countdownInterval = null;

        this.initListeners();
        this.updateCountdown();
    }

    initListeners() {
        this.infoBtn.addEventListener('click', () => this.showInfoPopup());
        this.closeInfoPopupBtn.addEventListener('click', () => this.hideInfoPopup());
        this.infoPopupOverlay.addEventListener('click', (e) => {
            if (e.target === this.infoPopupOverlay) this.hideInfoPopup();
        });

        this.countdownSettingsBtn.addEventListener('click', () => this.showCountdownSettings());
        this.saveCountdownBtn.addEventListener('click', () => this.saveCountdownSettings());
        this.cancelCountdownBtn.addEventListener('click', () => this.hideCountdownSettings());
    }

    showInfoPopup() { this.infoPopupOverlay.classList.add('show'); }
    hideInfoPopup() { this.infoPopupOverlay.classList.remove('show'); }
    
    showCountdownSettings() {
        this.countdownTimeInput.value = this.targetTime;
        this.countdownSettingsOverlay.classList.add('show');
    }
    hideCountdownSettings() { this.countdownSettingsOverlay.classList.remove('show'); }
    
    saveCountdownSettings() {
        this.targetTime = this.countdownTimeInput.value;
        Storage.set('targetTime', this.targetTime);
        this.updateCountdown();
        this.hideCountdownSettings();
    }

    updateCountdown() {
        this.countdownTargetDisplay.textContent = this.targetTime;
        if (this.countdownInterval) clearInterval(this.countdownInterval);

        const update = () => {
            const now = new Date();
            const target = new Date();
            const [hours, minutes] = this.targetTime.split(':');
            target.setHours(hours, minutes, 0, 0);

            if (target < now) target.setDate(target.getDate() + 1);

            const diff = target - now;
            // CORREÇÃO: Mostra apenas horas e minutos
            const h = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0');
            const m = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
            
            this.countdownStat.textContent = `${h}:${m}`;
        };
        
        update(); // Chama uma vez imediatamente
        this.countdownInterval = setInterval(update, 1000); // Continua atualizando a cada segundo
    }

    setElementVisibility(elementName, visible) {
        const element = this[elementName];
        if (element) {
            element.classList.toggle('hidden', !visible);
        }
    }

    updateStatistics(tasks) {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        
        // Calcula o tempo restante considerando o tempo já gasto
        const remainingTime = tasks
            .filter(task => !task.completed)
            .reduce((sum, task) => {
                const timeSpentMinutes = (task.timeSpent || 0) / 60;
                const remainingMinutes = Math.max(0, task.time - timeSpentMinutes);
                return sum + remainingMinutes;
            }, 0);

        this.tasksCompletedStat.textContent = `${completedTasks} / ${totalTasks}`;
        this.timeRemainingStat.textContent = this.formatTime(Math.round(remainingTime));
    }

    formatTime(minutes) {
        if (!minutes || minutes <= 0) return '0 min';
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        if (remainingMinutes === 0) return `${hours}h`;
        return `${hours}h ${remainingMinutes}m`;
    }
}
