// Arquivo: assets/js/main.js
import { Canvas } from './canvas.js';
import { Settings } from './settings.js';
import { TaskManager } from './tasks.js';

document.addEventListener('DOMContentLoaded', () => {
    const canvasElement = document.getElementById('canvas');
    const canvasInstance = new Canvas('canvas-container', 'canvas');
    
    new Settings(canvasInstance); 
    new TaskManager(canvasElement, canvasInstance);
});