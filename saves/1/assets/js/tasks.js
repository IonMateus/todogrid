class TaskManager {
    constructor(canvas, canvasInstance) {
        this.canvas = canvas;
        this.canvasInstance = canvasInstance;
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

        this.confirmPopup = document.getElementById('confirm-popup-overlay');
        this.confirmYesBtn = document.getElementById('confirm-btn-yes');
        this.confirmNoBtn = document.getElementById('confirm-btn-no');
        
        this.loadTasks();
        this.initListeners();
    }

    initListeners() {
        // MUDANÇA: O listener agora está no container para permitir criação em qualquer lugar
        this.canvas.parentElement.addEventListener('dblclick', this.createTask.bind(this));
        
        document.addEventListener('mousedown', this.handleMouseDown.bind(this));
        document.addEventListener('mousemove', this.handleMouseMove.bind(this));
        document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    }

    // NOVA FUNÇÃO: Formata minutos para "Xh Ym"
    formatTime(minutes) {
        if (!minutes || minutes <= 0) {
            return '';
        }
        if (minutes < 60) {
            return `${minutes} min`;
        }
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        if (remainingMinutes === 0) {
            return `${hours}h`;
        }
        return `${hours}h ${remainingMinutes}m`;
    }

    createTask(e) {
        if (e.target !== this.canvas && e.target !== this.canvas.parentElement) return;
        
        const pos = this.canvasInstance.getCanvasCoords(e.clientX, e.clientY);

        const newTask = {
            id: `task_${Date.now()}`,
            title: 'Nova Tarefa',
            description: '',
            time: '',
            difficulty: 'media',
            x: pos.x - 125,
            y: pos.y - 60,
            completed: false,
        };

        this.tasks.push(newTask);
        this.renderTask(newTask);
        this.saveTasks();
    }
    
    renderTask(taskData) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-card';
        if (taskData.completed) taskElement.classList.add('completed');
        taskElement.id = taskData.id;
        taskElement.style.left = `${taskData.x}px`;
        taskElement.style.top = `${taskData.y}px`;
        taskElement.dataset.difficulty = taskData.difficulty;

        taskElement.innerHTML = `
            <h3 class="task-title">${taskData.title}</h3>
            <p class="task-description">${taskData.description}</p>
            <span class="task-time">${this.formatTime(taskData.time)}</span>
        `;
        this.canvas.appendChild(taskElement);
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
            <button class="close-popup-btn" id="close-task-popup-btn" aria-label="Fechar">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            <div class="task-popup-header"><h2>Editar Tarefa</h2></div>
            <div class="form-group">
                <label for="task-title-input">Título</label>
                <input type="text" id="task-title-input" value="${this.activeTaskData.title}">
            </div>
            <div class="form-group">
                <label for="task-desc-input">Descrição</label>
                <textarea id="task-desc-input" rows="4">${this.activeTaskData.description}</textarea>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="task-difficulty-select">Dificuldade</label>
                    <select id="task-difficulty-select">
                        <option value="baixa" ${this.activeTaskData.difficulty === 'baixa' ? 'selected' : ''}>Baixa</option>
                        <option value="media" ${this.activeTaskData.difficulty === 'media' ? 'selected' : ''}>Média</option>
                        <option value="alta" ${this.activeTaskData.difficulty === 'alta' ? 'selected' : ''}>Alta</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="task-time-input">Tempo (minutos)</label>
                    <input type="number" min="0" id="task-time-input" value="${this.activeTaskData.time}">
                </div>
            </div>
            <div class="task-popup-footer">
                <div class="actions-primary">
                    <button id="save-task-btn">Salvar</button>
                    <button id="complete-task-btn" class="${isCompleted ? 'reopen' : ''}">${isCompleted ? 'Reabrir Tarefa' : 'Concluir'}</button>
                </div>
                <div class="actions-secondary">
                    <button id="delete-task-btn">Excluir</button>
                </div>
            </div>
        `;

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
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeTaskPopup());
        }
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
        this.activeTaskData.time = document.getElementById('task-time-input').value;
        this.activeTaskData.difficulty = document.getElementById('task-difficulty-select').value;
        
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
        
        this.showConfirmation('Tem certeza que deseja excluir esta tarefa?').then((confirmed) => {
            if (confirmed) {
                this.tasks = this.tasks.filter(t => t.id !== this.activeTaskData.id);
                this.saveAndRerender();
                this.closeTaskPopup();
            }
        });
    }

    showConfirmation(message) {
        return new Promise((resolve) => {
            const messageEl = this.confirmPopup.querySelector('#confirm-message');
            messageEl.textContent = message;
            this.confirmPopup.classList.add('show');

            const yesHandler = () => {
                this.confirmPopup.classList.remove('show');
                cleanup();
                resolve(true);
            };

            const noHandler = () => {
                this.confirmPopup.classList.remove('show');
                cleanup();
                resolve(false);
            };

            const cleanup = () => {
                this.confirmYesBtn.removeEventListener('click', yesHandler);
                this.confirmNoBtn.removeEventListener('click', noHandler);
            };

            this.confirmYesBtn.addEventListener('click', yesHandler, { once: true });
            this.confirmNoBtn.addEventListener('click', noHandler, { once: true });
        });
    }

    saveAndRerender() {
        this.saveTasks();
        this.canvas.innerHTML = '';
        this.tasks.forEach(task => this.renderTask(task));
    }

    saveTasks() {
        Storage.set('tasks', this.tasks);
    }

    loadTasks() {
        const savedTasks = Storage.get('tasks');
        if (savedTasks) {
            this.tasks = savedTasks;
            this.tasks.forEach(task => this.renderTask(task));
        }
    }
}
