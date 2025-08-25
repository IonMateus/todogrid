// Arquivo: assets/js/settings.js
import { Storage } from './storage.js';

export class Settings {
    constructor(canvasInstance) {
        this.canvasInstance = canvasInstance;
        this.popupOverlay = document.getElementById('settings-popup-overlay');
        this.openBtn = document.getElementById('open-settings-btn');
        this.closeBtn = document.getElementById('close-settings-btn');
        
        this.backgroundUrlInput = document.getElementById('background-url');
        this.applyBgBtn = document.getElementById('apply-background-btn');
        this.removeBgBtn = document.getElementById('remove-background-btn');
        this.cardOpacityInput = document.getElementById('card-opacity-input');

        this.exportBtn = document.getElementById('export-data-btn');
        this.importBtn = document.getElementById('import-data-btn');
        this.importInput = document.getElementById('import-data-file');

        this.initListeners();
        this.loadSettings();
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
        this.cardOpacityInput.addEventListener('input', (e) => this.setCardOpacity(e.target.value));

        this.exportBtn.addEventListener('click', () => this.exportData());
        this.importBtn.addEventListener('click', () => this.importInput.click());
        this.importInput.addEventListener('change', (e) => this.importData(e));
        
        document.querySelectorAll('.popup-sidebar a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchSection(e.target.getAttribute('href').substring(1));
            });
        });
    }

    open() {
        this.popupOverlay.classList.add('show');
    }

    close() {
        this.popupOverlay.classList.remove('show');
    }

    switchSection(sectionId) {
        document.querySelectorAll('.popup-sidebar a').forEach(link => link.classList.remove('active'));
        document.querySelector(`.popup-sidebar a[href="#${sectionId}"]`).classList.add('active');
        document.querySelectorAll('.popup-main section').forEach(section => section.style.display = 'none');
        document.getElementById(sectionId).style.display = 'block';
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

    setCardOpacity(value) {
        document.documentElement.style.setProperty('--card-opacity', value);
        Storage.set('cardOpacity', value);
    }

    exportData() {
        const data = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            data[key] = Storage.get(key);
        }
        const jsonData = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonData], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'todo_grid_data.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    importData(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (window.confirm('Importar dados substituirá os dados atuais. Deseja continuar?')) {
                    localStorage.clear();
                    for (const key in importedData) {
                        if (importedData.hasOwnProperty(key)) {
                            Storage.set(key, importedData[key]);
                        }
                    }
                    window.location.reload();
                }
            } catch (error) {
                alert('Erro ao importar dados. Verifique se o arquivo está no formato correto.');
            }
        };
        reader.readAsText(file);
    }

    loadSettings() {
        const savedUrl = Storage.get('backgroundImage');
        if (savedUrl) {
            document.body.style.backgroundImage = `url(${savedUrl})`;
            this.backgroundUrlInput.value = savedUrl;
        }

        const savedOpacity = Storage.get('cardOpacity');
        if (savedOpacity !== null) {
            this.cardOpacityInput.value = savedOpacity;
            this.setCardOpacity(savedOpacity);
        }
    }
}