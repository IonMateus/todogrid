class Settings {
    constructor(canvasInstance, uiManager) {
        this.canvasInstance = canvasInstance;
        this.uiManager = uiManager;

        // Elementos do Popup
        this.popupOverlay = document.getElementById('settings-popup-overlay');
        this.openBtn = document.getElementById('open-settings-btn');
        this.closeBtn = document.getElementById('close-settings-btn');
        
        // Abas
        this.navLinks = document.querySelectorAll('#settings-nav a');
        this.sections = document.querySelectorAll('.settings-section');

        // Controles de Aparência
        this.backgroundUrlInput = document.getElementById('background-url');
        this.applyBgBtn = document.getElementById('apply-background-btn');
        this.removeBgBtn = document.getElementById('remove-background-btn');
        this.gridToggle = document.getElementById('grid-toggle');
        this.canvasContainer = document.getElementById('canvas-container');
        this.cardOpacitySlider = document.getElementById('card-opacity-slider');
        this.cardColorPicker = document.getElementById('card-color-picker');

        // Controles de Seções
        this.infoToggle = document.getElementById('info-toggle');
        this.statsToggle = document.getElementById('stats-toggle');
        this.pomodoroToggle = document.getElementById('pomodoro-toggle');
        
        this.loadSettings();
        this.initListeners();
    }

    initListeners() {
        this.openBtn.addEventListener('click', () => this.open());
        this.closeBtn.addEventListener('click', () => this.close());
        this.popupOverlay.addEventListener('click', (e) => { if (e.target === this.popupOverlay) this.close(); });
        
        // CORREÇÃO: Navegação por abas
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });

        // Aparência
        this.applyBgBtn.addEventListener('click', () => this.applyBackground());
        this.removeBgBtn.addEventListener('click', () => this.removeBackground());
        this.gridToggle.addEventListener('change', () => this.toggleGrid());
        this.cardOpacitySlider.addEventListener('input', () => this.updateCardAppearance());
        this.cardColorPicker.addEventListener('input', () => this.updateCardAppearance());

        // Seções
        this.infoToggle.addEventListener('change', () => this.toggleSection('infoBtn', this.infoToggle.checked));
        this.statsToggle.addEventListener('change', () => this.toggleSection('statsCard', this.statsToggle.checked));
        this.pomodoroToggle.addEventListener('change', () => this.toggleSection('pomodoroWidget', this.pomodoroToggle.checked));
    }

    open() { this.popupOverlay.classList.add('show'); }
    close() { this.popupOverlay.classList.remove('show'); }

    handleNavClick(e) {
        e.preventDefault();
        const link = e.currentTarget;
        const sectionId = link.getAttribute('href').substring(1);
        const section = document.getElementById(sectionId);

        if (section) {
            this.navLinks.forEach(l => l.classList.remove('active'));
            this.sections.forEach(s => s.classList.remove('active'));
            
            link.classList.add('active');
            section.classList.add('active');
        }
    }

    applyBackground() {
        const url = this.backgroundUrlInput.value.trim();
        if (url) {
            document.body.style.backgroundImage = `url(${url})`;
            Storage.set('backgroundImage', url);
        }
    }
    removeBackground() {
        document.body.style.backgroundImage = 'none';
        this.backgroundUrlInput.value = '';
        Storage.remove('backgroundImage');
    }

    toggleGrid() {
        this.canvasContainer.classList.toggle('grid-enabled', this.gridToggle.checked);
        if (!this.gridToggle.checked) {
            this.canvasContainer.style.backgroundSize = '';
            this.canvasContainer.style.backgroundPosition = '';
        }
        this.canvasInstance.updateGrid(); 
        Storage.set('gridEnabled', this.gridToggle.checked);
    }
    
    hexToRgb(hex) {
        let r=0,g=0,b=0;
        if(hex.length==4){r="0x"+hex[1]+hex[1];g="0x"+hex[2]+hex[2];b="0x"+hex[3]+hex[3];}
        else if(hex.length==7){r="0x"+hex[1]+hex[2];g="0x"+hex[3]+hex[4];b="0x"+hex[5]+hex[6];}
        return `${+r},${+g},${+b}`;
    }

    updateCardAppearance() {
        const color = this.cardColorPicker.value;
        const opacity = this.cardOpacitySlider.value;
        const rgb = this.hexToRgb(color);
        const fullRgba = `rgba(${rgb}, ${opacity})`;
        document.documentElement.style.setProperty('--card-bg-color', fullRgba);
        Storage.set('cardColor', color);
        Storage.set('cardOpacity', opacity);
    }

    toggleSection(elementName, isVisible) {
        this.uiManager.setElementVisibility(elementName, isVisible);
        Storage.set(`${elementName}Visible`, isVisible);
    }

    loadSettings() {
        const savedUrl = Storage.get('backgroundImage');
        if (savedUrl) {
            document.body.style.backgroundImage = `url(${savedUrl})`;
            this.backgroundUrlInput.value = savedUrl;
        }
        const gridEnabled = Storage.get('gridEnabled');
        if (gridEnabled) {
            this.gridToggle.checked = true;
            this.canvasContainer.classList.add('grid-enabled');
            this.canvasInstance.updateGrid();
        }
        const cardColor = Storage.get('cardColor') || '#2c2c2c';
        const cardOpacity = Storage.get('cardOpacity') || 0.7;
        this.cardColorPicker.value = cardColor;
        this.cardOpacitySlider.value = cardOpacity;
        this.updateCardAppearance();

        const infoVisible = Storage.get('infoBtnVisible') ?? true;
        this.infoToggle.checked = infoVisible;
        this.uiManager.setElementVisibility('infoBtn', infoVisible);
        
        const statsVisible = Storage.get('statsCardVisible') ?? true;
        this.statsToggle.checked = statsVisible;
        this.uiManager.setElementVisibility('statsCard', statsVisible);

        const pomodoroVisible = Storage.get('pomodoroWidgetVisible') ?? true;
        this.pomodoroToggle.checked = pomodoroVisible;
        this.uiManager.setElementVisibility('pomodoroWidget', pomodoroVisible);
    }
}
