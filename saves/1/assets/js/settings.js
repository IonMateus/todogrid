
// Arquivo: assets/js/settings.js
class Settings {
    // MUDANÇA: O construtor agora aceita a instância do canvas
    constructor(canvasInstance) {
        this.canvasInstance = canvasInstance; // Armazena a referência

        this.popupOverlay = document.getElementById('settings-popup-overlay');
        this.openBtn = document.getElementById('open-settings-btn');
        this.closeBtn = document.getElementById('close-settings-btn');
        
        this.backgroundUrlInput = document.getElementById('background-url');
        this.applyBgBtn = document.getElementById('apply-background-btn');
        this.removeBgBtn = document.getElementById('remove-background-btn');
        
        this.gridToggle = document.getElementById('grid-toggle');
        this.canvasElement = document.getElementById('canvas');
        
        this.loadSettings();
        this.initListeners();
    }

    initListeners() {
        this.openBtn.addEventListener('click', () => this.open());
        this.closeBtn.addEventListener('click', () => this.close());
        this.popupOverlay.addEventListener('click', (e) => {
            if (e.target === this.popupOverlay) {
                this.close();
            }
        });

        this.applyBgBtn.addEventListener('click', () => this.applyBackground());
        this.removeBgBtn.addEventListener('click', () => this.removeBackground());

        this.gridToggle.addEventListener('change', () => this.toggleGrid());
    }

    open() {
        this.popupOverlay.classList.add('show');
    }

    close() {
        this.popupOverlay.classList.remove('show');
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
        if (this.gridToggle.checked) {
            this.canvasElement.classList.add('grid-enabled');
        } else {
            this.canvasElement.classList.remove('grid-enabled');
            // Limpa os estilos da malha quando desativada
            this.canvasElement.style.backgroundSize = '';
            this.canvasElement.style.backgroundPosition = '';
        }
        // MUDANÇA: Chama o método de atualização para aplicar/remover a malha imediatamente
        this.canvasInstance.updateTransform(); 
        Storage.set('gridEnabled', this.gridToggle.checked);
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
            this.canvasElement.classList.add('grid-enabled');
            // Atualiza a malha no carregamento da página
            this.canvasInstance.updateTransform();
        }
    }
}