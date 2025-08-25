document.addEventListener('DOMContentLoaded', () => {
    // 1. Cria o gerenciador da UI geral
    const uiManager = new UIManager();
    
    // 2. Cria a instância do Canvas
    const canvasElement = document.getElementById('canvas');
    const canvasInstance = new Canvas('canvas-container', 'canvas');
    
    // 3. Cria o gerenciador de tarefas, passando referências
    const taskManager = new TaskManager(canvasElement, canvasInstance, uiManager);

    // 4. Cria as configurações, passando referências
    new Settings(canvasInstance, uiManager);
});
