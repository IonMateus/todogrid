document.addEventListener('DOMContentLoaded', () => {
    const canvasElement = document.getElementById('canvas');
    const canvasInstance = new Canvas('canvas-container', 'canvas');
    
    // MUDANÇA: Passamos a instância do canvas para as configurações
    // para que ela possa chamar o método de atualização da malha.
    new Settings(canvasInstance); 

    new TaskManager(canvasElement, canvasInstance);
});