class TaskManager {
    constructor(canvas, canvasInstance, uiManager) {
        this.canvas = canvas;
        this.canvasInstance = canvasInstance;
        this.uiManager = uiManager;
        this.tasks = [];
        this.taskPopupOverlay = document.getElementById('task-popup-overlay');
        
        this.activeTask = null;
        this.isDraggingTask = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.CLICK_THRESHOLD = 5;

        this.activeTaskData = null;
        this.offsetX = 0;
        this.offsetY = 0;
        
        // Variáveis do Pomodoro
        this.pomodoroWidget = document.getElementById('pomodoro-widget');
        this.pomodoroTimeDisplay = this.pomodoroWidget.querySelector('.pomodoro-time');
        this.pomodoroPlayPauseBtn = this.pomodoroWidget.querySelector('#pomodoro-play-pause-btn');
        this.pomodoroStopBtn = this.pomodoroWidget.querySelector('#pomodoro-stop-btn');
        this.currentPomodoroTask = null;
        this.pomodoroInterval = null;
        this.pomodoroTimeLeft = 25 * 60; // 25 minutos em segundos
        this.isPomodoroRunning = false;
        
        this.loadTasks();
        this.initListeners();
        this.initPomodoroListeners();
    }

    initListeners() {
        this.canvas.parentElement.addEventListener('dblclick', this.createTask.bind(this));
        document.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    }

    initPomodoroListeners() {
        this.pomodoroPlayPauseBtn.addEventListener('click', () => this.togglePomodoro());
        this.pomodoroStopBtn.addEventListener('click', () => this.stopPomodoro());
    }

    formatTime(minutes) {
        if (!minutes || minutes <= 0) return '';
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        if (remainingMinutes === 0) return `${hours}h`;
        return `${hours}h ${remainingMinutes}m`;
    }

    formatTimeStudied(minutes) {
        if (!minutes || minutes <= 0) return '0 min';
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        if (remainingMinutes === 0) return `${hours}h`;
        return `${hours}h ${remainingMinutes}m`;
    }

    formatTimeSpent(seconds) {
        if (!seconds || seconds <= 0) return '';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        if (remainingMinutes === 0) return `${hours}h`;
        return `${hours}h ${remainingMinutes}m`;
    }

    createTask(e) {
        if (e.target !== this.canvas && e.target !== this.canvas.parentElement) return;
        const pos = this.canvasInstance.getCanvasCoords(e.clientX, e.clientY);
        const newTask = {
            id: `task_${Date.now()}`,
            title: 'Nova Tarefa', description: '',
            time: 10, difficulty: 'baixa',
            x: pos.x - 125, y: pos.y - 60,
            completed: false,
            timeSpent: 0, // Tempo gasto em segundos
        };
        this.tasks.push(newTask);
        this.saveAndRerender();
    }
    
    renderTask(taskData) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-card';
        if (taskData.completed) taskElement.classList.add('completed');
        taskElement.id = taskData.id;
        taskElement.style.left = `${taskData.x}px`;
        taskElement.style.top = `${taskData.y}px`;
        taskElement.dataset.difficulty = taskData.difficulty;

        // Calcula o progresso da barra
        const progressPercent = Math.min((taskData.timeSpent / 60) / taskData.time * 100, 100);
        const overProgressPercent = Math.max(((taskData.timeSpent / 60) - taskData.time) / taskData.time * 100, 0);

        // Calcula o tempo estudado em minutos inteiros
        const timeStudiedMinutes = Math.floor(taskData.timeSpent / 60);
        
        taskElement.innerHTML = `
            <div>
                <h3 class="task-title">${taskData.title}</h3>
                <p class="task-description">${taskData.description}</p>
            </div>
            <div class="task-footer">
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${progressPercent}%"></div>
                    ${overProgressPercent > 0 ? `<div class="progress-bar-overflow" style="width: ${overProgressPercent}%"></div>` : ''}
                </div>
                <button class="icon-btn pomodoro-btn" data-task-id="${taskData.id}" title="Iniciar Pomodoro">
                    <i data-feather="clock" class="feather-sm"></i>
                </button>
                <div class="task-time-container">
                    <span class="task-time-studied">${this.formatTimeStudied(timeStudiedMinutes)}</span>
                    <span class="task-time-divider">/</span>
                    <span class="task-time-estimated">${this.formatTime(taskData.time)}</span>
                </div>
            </div>
        `;
        this.canvas.appendChild(taskElement);
        
        // Adiciona listener para o botão de Pomodoro
        const pomodoroBtn = taskElement.querySelector('.pomodoro-btn');
        pomodoroBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.startPomodoroForTask(taskData.id);
        });
    }
    
    handleMouseDown(e) {
        const taskCard = e.target.closest('.task-card');
        if (taskCard) {
            e.stopPropagation();
            this.activeTask = taskCard;
            this.isDraggingTask = false;
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            const rect = this.activeTask.getBoundingClientRect();
            this.offsetX = (e.clientX - rect.left) / this.canvasInstance.zoom;
            this.offsetY = (e.clientY - rect.top) / this.canvasInstance.zoom;
        }
    }

    handleMouseMove(e) {
        if (!this.activeTask) return;
        e.preventDefault();
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        if (!this.isDraggingTask && (Math.abs(dx) > this.CLICK_THRESHOLD || Math.abs(dy) > this.CLICK_THRESHOLD)) {
            this.isDraggingTask = true;
        }
        if (this.isDraggingTask) {
            const pos = this.canvasInstance.getCanvasCoords(e.clientX, e.clientY);
            this.activeTask.style.left = `${pos.x - this.offsetX}px`;
            this.activeTask.style.top = `${pos.y - this.offsetY}px`;
        }
    }

    handleMouseUp(e) {
        if (!this.activeTask) return;
        
        // Verifica se o clique foi no botão de Pomodoro
        if (e.target.closest('.pomodoro-btn')) {
            this.activeTask = null;
            this.isDraggingTask = false;
            return;
        }
        
        if (this.isDraggingTask) {
            const taskData = this.tasks.find(t => t.id === this.activeTask.id);
            if (taskData) {
                taskData.x = parseFloat(this.activeTask.style.left);
                taskData.y = parseFloat(this.activeTask.style.top);
                this.saveTasks();
            }
        } else {
            this.openTaskPopup(this.activeTask);
        }
        this.activeTask = null;
        this.isDraggingTask = false;
    }

    openTaskPopup(taskCard) {
        this.activeTaskData = this.tasks.find(t => t.id === taskCard.id);
        if (!this.activeTaskData) return;
        const isCompleted = this.activeTaskData.completed;
        const popupContent = `
            <button class="close-popup-btn" id="close-task-popup-btn" aria-label="Fechar">X</button>
            <div class="task-popup-header"><h2>Editar Tarefa</h2></div>
            <div class="form-group">
                <input type="text" id="task-title-input" placeholder="Digite o título da tarefa..." value="${this.activeTaskData.title}">
            </div>
            <div class="form-group">
                <textarea id="task-desc-input" rows="4" placeholder="Descreva a tarefa em detalhes...">${this.activeTaskData.description}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <select id="task-difficulty-select" class="difficulty-select">
                        <option value="baixa" ${this.activeTaskData.difficulty === 'baixa' ? 'selected' : ''}>🟢 Baixa</option>
                        <option value="media" ${this.activeTaskData.difficulty === 'media' ? 'selected' : ''}>🟡 Média</option>
                        <option value="alta" ${this.activeTaskData.difficulty === 'alta' ? 'selected' : ''}>🔴 Alta</option>
                    </select>
                </div>
                <div class="form-group">
                    <div class="time-input-container">
                        <input type="number" min="0" id="task-time-input" placeholder="0" value="${this.activeTaskData.time}">
                        <span class="time-unit">min</span>
                    </div>
                </div>
            </div>
            <div class="task-popup-footer">
                <div class="actions-primary">
                    <button id="save-task-btn">💾 Salvar Alterações</button>
                    <button id="complete-task-btn" class="${isCompleted ? 'reopen' : ''}">
                        ${isCompleted ? '🔄 Reabrir Tarefa' : '✅ Marcar como Concluída'}
                    </button>
                </div>
                <div class="actions-secondary">
                    <button id="delete-task-btn">🗑️ Excluir Tarefa</button>
                </div>
            </div>`;
        this.taskPopupOverlay.querySelector('.popup-window').innerHTML = popupContent;
        this.taskPopupOverlay.classList.add('show');
        this.addTaskPopupListeners();
    }

    closeTaskPopup() {
        this.taskPopupOverlay.classList.remove('show');
        this.activeTaskData = null;
    }

    addTaskPopupListeners() {
        const closeBtn = document.getElementById('close-task-popup-btn');
        if (closeBtn) closeBtn.addEventListener('click', () => this.closeTaskPopup());
        document.getElementById('save-task-btn').addEventListener('click', () => this.updateTask());
        document.getElementById('complete-task-btn').addEventListener('click', () => this.toggleCompleteTask());
        document.getElementById('delete-task-btn').addEventListener('click', () => this.deleteTask());
        this.taskPopupOverlay.addEventListener('click', (e) => {
            if (e.target === this.taskPopupOverlay) this.closeTaskPopup();
        }, { once: true });
    }

    updateTask() {
        if (!this.activeTaskData) return;
        this.activeTaskData.title = document.getElementById('task-title-input').value;
        this.activeTaskData.description = document.getElementById('task-desc-input').value;
        this.activeTaskData.time = parseInt(document.getElementById('task-time-input').value);
        this.activeTaskData.difficulty = document.getElementById('task-difficulty-select').value;
        // Preserva o tempo gasto
        this.activeTaskData.timeSpent = this.activeTaskData.timeSpent || 0;
        this.saveAndRerender();
        this.closeTaskPopup();
    }

    toggleCompleteTask() {
        if (!this.activeTaskData) return;
        this.activeTaskData.completed = !this.activeTaskData.completed;
        this.saveAndRerender();
        this.closeTaskPopup();
    }

    deleteTask() {
        if (!this.activeTaskData) return;
        this.tasks = this.tasks.filter(t => t.id !== this.activeTaskData.id);
        this.saveAndRerender();
        this.closeTaskPopup();
    }

    saveAndRerender() {
        this.saveTasks();
        this.canvas.innerHTML = '';
        this.tasks.forEach(task => this.renderTask(task));
        feather.replace();
        this.uiManager.updateStatistics(this.tasks);
    }

    saveTasks() { Storage.set('tasks', this.tasks); }

    loadTasks() {
        const savedTasks = Storage.get('tasks') || [];
        // Garante que todas as tarefas tenham o campo timeSpent
        this.tasks = savedTasks.map(task => ({
            ...task,
            timeSpent: task.timeSpent || 0
        }));
        // CORREÇÃO: Garante que a primeira renderização e cálculo aconteçam corretamente.
        this.saveAndRerender();
    }

    startPomodoroForTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        // Se já há um Pomodoro rodando, para ele primeiro
        if (this.isPomodoroRunning) {
            this.stopPomodoro();
        }

        this.currentPomodoroTask = task;
        
        // Calcula o tempo restante considerando o tempo já gasto
        const timeSpentMinutes = task.timeSpent / 60;
        const remainingMinutes = task.time - timeSpentMinutes;
        this.pomodoroTimeLeft = remainingMinutes * 60; // Converte para segundos
        
        this.isPomodoroRunning = false;
        
        // Mostra o widget do Pomodoro
        this.pomodoroWidget.classList.add('active');
        
        // Atualiza o display
        this.updatePomodoroDisplay();
        
        // Atualiza o botão
        this.pomodoroPlayPauseBtn.innerHTML = '<i data-feather="play"></i>';
        feather.replace();
    }

    togglePomodoro() {
        if (!this.currentPomodoroTask) return;

        if (this.isPomodoroRunning) {
            this.pausePomodoro();
        } else {
            this.playPomodoro();
        }
    }

    playPomodoro() {
        if (!this.currentPomodoroTask) return;

        this.isPomodoroRunning = true;
        this.pomodoroPlayPauseBtn.innerHTML = '<i data-feather="pause"></i>';
        feather.replace();

        this.pomodoroInterval = setInterval(() => {
            this.pomodoroTimeLeft--;
            
            // Atualiza o tempo gasto na tarefa
            if (this.currentPomodoroTask) {
                this.currentPomodoroTask.timeSpent++;
                this.saveTasks();
                
                // Atualiza a barra de progresso da tarefa
                this.updateTaskProgress(this.currentPomodoroTask.id);
            }
            
            this.updatePomodoroDisplay();
        }, 1000);
    }

    pausePomodoro() {
        this.isPomodoroRunning = false;
        this.pomodoroPlayPauseBtn.innerHTML = '<i data-feather="play"></i>';
        feather.replace();

        if (this.pomodoroInterval) {
            clearInterval(this.pomodoroInterval);
            this.pomodoroInterval = null;
        }
    }

    stopPomodoro() {
        this.pausePomodoro();
        this.currentPomodoroTask = null;
        this.pomodoroWidget.classList.remove('active');
        this.pomodoroTimeLeft = 25 * 60; // Reset para 25 minutos padrão
        this.updatePomodoroDisplay();
    }

    updatePomodoroDisplay() {
        const absTime = Math.abs(this.pomodoroTimeLeft);
        const minutes = Math.floor(absTime / 60);
        const seconds = Math.floor(absTime % 60);
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Adiciona sinal negativo se o tempo for negativo
        if (this.pomodoroTimeLeft < 0) {
            this.pomodoroTimeDisplay.textContent = `-${timeString}`;
        } else {
            this.pomodoroTimeDisplay.textContent = timeString;
        }
    }

    updateTaskProgress(taskId) {
        const taskElement = document.getElementById(taskId);
        if (!taskElement) return;

        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const progressBar = taskElement.querySelector('.progress-bar');
        const progressBarOverflow = taskElement.querySelector('.progress-bar-overflow');
        const timeStudiedSpan = taskElement.querySelector('.task-time-studied');

        // Calcula o progresso
        const progressPercent = Math.min((task.timeSpent / 60) / task.time * 100, 100);
        const overProgressPercent = Math.max(((task.timeSpent / 60) - task.time) / task.time * 100, 0);

        // Atualiza a barra principal
        progressBar.style.width = `${progressPercent}%`;

        // Atualiza ou cria a barra de overflow
        if (overProgressPercent > 0) {
            if (!progressBarOverflow) {
                const overflowBar = document.createElement('div');
                overflowBar.className = 'progress-bar-overflow';
                taskElement.querySelector('.progress-bar-container').appendChild(overflowBar);
            }
            taskElement.querySelector('.progress-bar-overflow').style.width = `${overProgressPercent}%`;
        } else if (progressBarOverflow) {
            progressBarOverflow.remove();
        }

        // Atualiza o tempo estudado
        if (timeStudiedSpan) {
            const timeStudiedMinutes = Math.floor(task.timeSpent / 60);
            timeStudiedSpan.textContent = this.formatTimeStudied(timeStudiedMinutes);
        }

        // Atualiza as estatísticas
        this.uiManager.updateStatistics(this.tasks);
    }
}
