class Canvas {
    constructor(canvasContainerId, canvasId) {
        this.container = document.getElementById(canvasContainerId);
        this.canvas = document.getElementById(canvasId);

        this.isPanning = false;
        this.startX = 0;
        this.startY = 0;
        
        this.pan = { x: 0, y: 0 };
        this.zoom = 1;
        
        this.loadState();
        this.updateTransform();
        this.initListeners();
    }

    initListeners() {
        this.container.addEventListener('mousedown', this.startPan.bind(this));
        this.container.addEventListener('mousemove', this.dragCanvas.bind(this));
        this.container.addEventListener('mouseup', this.endPan.bind(this));
        this.container.addEventListener('mouseleave', this.endPan.bind(this));
        this.container.addEventListener('wheel', this.handleZoom.bind(this));
    }

    startPan(e) {
        if (e.target !== this.container && e.target !== this.canvas) return;
        this.isPanning = true;
        this.startX = e.clientX - this.pan.x;
        this.startY = e.clientY - this.pan.y;
        this.container.style.cursor = 'grabbing';
    }

    dragCanvas(e) {
        if (!this.isPanning) return;
        e.preventDefault();
        this.pan.x = e.clientX - this.startX;
        this.pan.y = e.clientY - this.startY;
        this.updateTransform();
    }

    endPan() {
        if (!this.isPanning) return;
        this.isPanning = false;
        this.container.style.cursor = 'grab';
        this.saveState();
    }

    handleZoom(e) {
        e.preventDefault();
        const zoomIntensity = 0.1;
        const wheel = e.deltaY < 0 ? 1 : -1;
        const newZoom = Math.max(0.2, Math.min(3, this.zoom + wheel * zoomIntensity));
    
        const mouseX = e.clientX;
        const mouseY = e.clientY;
    
        const panXBeforeZoom = (mouseX - this.pan.x) / this.zoom;
        const panYBeforeZoom = (mouseY - this.pan.y) / this.zoom;
    
        const panXAfterZoom = (mouseX - this.pan.x) / newZoom;
        const panYAfterZoom = (mouseY - this.pan.y) / newZoom;
    
        this.pan.x += (panXAfterZoom - panXBeforeZoom) * newZoom;
        this.pan.y += (panYAfterZoom - panYBeforeZoom) * newZoom;
    
        this.zoom = newZoom;
    
        this.updateTransform();
        this.saveState();
    }

    updateTransform() {
        // 1. Transforma apenas o canvas interno (onde ficam as tarefas)
        this.canvas.style.transform = `translate(${this.pan.x}px, ${this.pan.y}px) scale(${this.zoom})`;
        
        // 2. Atualiza a malha no container (que não se move)
        this.updateGrid();
    }

    // Lógica da malha infinita e sincronizada
    updateGrid() {
        if (this.container.classList.contains('grid-enabled')) {
            const gridSize = 50;
            const bgSize = gridSize * this.zoom;
            
            // A posição do fundo do container é ajustada pelo pan, criando
            // a ilusão de que o conteúdo se move sobre uma grade estática.
            this.container.style.backgroundSize = `${bgSize}px ${bgSize}px`;
            this.container.style.backgroundPosition = `${this.pan.x}px ${this.pan.y}px`;
        }
    }
    
    saveState() {
        Storage.set('canvasState', { pan: this.pan, zoom: this.zoom });
    }
    
    loadState() {
        const state = Storage.get('canvasState');
        if (state) {
            this.pan = state.pan || { x: 0, y: 0 };
            this.zoom = state.zoom || 1;
        }
    }

    getCanvasCoords(clientX, clientY) {
        return {
            x: (clientX - this.pan.x) / this.zoom,
            y: (clientY - this.pan.y) / this.zoom
        };
    }
}
