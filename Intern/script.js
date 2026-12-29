document.addEventListener('DOMContentLoaded',()=>{
    const taskInput =document.getElementById('task-input');
    const addTaskBtn =document.getElementById('add-task-btn');
    const taskList=document.getElementById('task-list');
    const emptyImage=document.querySelector('.empty-image');
    const todosContainer= document.querySelector('.todos-container');
    const progressBar= document.getElementById('progress');
    const progressNumbers= document.getElementById('numbers');
    let completionCelebrated = false;
    const priorityInput = document.getElementById(`task-priority`);
    const dueDateInput = document.getElementById('task-due-date');
    const searchInput = document.getElementById('search-input');
    const filterButtons = document.querySelectorAll('.filter-btn');

    let currentFilter = 'all';
    let searchText = '';
    
    // TASK REMINDER NOTIFICATION PERMISSION
if ("Notification" in window) {
    if (Notification.permission === "default") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                alert("Notifications enabled! You will receive task reminders.");
            } else {
                alert("Notification permission denied. Reminders are disabled.");
            }
        });
    }
}

// TASK REMINDER NOTIFICATION PERMISSION
const enableRemindersBtn = document.getElementById('enable-reminders-btn');

if (enableRemindersBtn) {
    enableRemindersBtn.addEventListener('click', async () => {

        if (!("Notification" in window)) {
            alert("Your browser does not support notifications.");
            return;
        }

        if (Notification.permission === "granted") {
            alert("Reminders are already enabled!");
            return;
        }

        if (Notification.permission === "denied") {
            alert("Notifications are blocked. Please enable them in your browser site settings.");
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === "granted") {
            alert("Notifications enabled successfully!");
            enableRemindersBtn.innerHTML =
                '<i class="fa-solid fa-bell"></i> Reminders Enabled';
        } else {
            alert("You denied notification permission.");
        }
    });
}
// ==================================
// UNDO DELETE
// ==================================

let deletedTask = null;
let deletedTaskIndex = null;
let undoTimeout = null;

const undoToast = document.getElementById('undo-toast');
const undoDeleteBtn = document.getElementById('undo-delete-btn');

const showUndoToast = () => {
    undoToast.classList.add('show');

    clearTimeout(undoTimeout);

    undoTimeout = setTimeout(() => {
        undoToast.classList.remove('show');
        deletedTask = null;
        deletedTaskIndex = null;
    }, 5000);
};

undoDeleteBtn.addEventListener('click', () => {
    if (!deletedTask) return;

    clearTimeout(undoTimeout);

    const task = deletedTask;
    const originalIndex = deletedTaskIndex;

    deletedTask = null;
    deletedTaskIndex = null;

    // Restore the deleted task
    addTask(
        task.text,
        task.completed,
        false,
        task.priority,
        task.dueDate
    );

    // Move it back to its original position
    const restoredTask = taskList.lastElementChild;
    const referenceTask = taskList.children[originalIndex];

    if (referenceTask && referenceTask !== restoredTask) {
        taskList.insertBefore(restoredTask, referenceTask);
    }

    saveTaskToLocalStorage();
    updateProgress(false);
    filterTasks();
    toggleEmptyState();

    undoToast.classList.remove('show');
});

    const toggleEmptyState=()=>{
        emptyImage.style.display=taskList.children.length ===0?'block':'none';
        todosContainer.style.width=taskList.children.length>0?'100%':'50%';
    };

    const updateProgress = (checkCompletion = true) => {
    const totalTasks = taskList.children.length;
    const completedTasks =
        taskList.querySelectorAll('.checkbox:checked').length;

    progressBar.style.width = totalTasks
        ? `${(completedTasks / totalTasks) * 100}%`
        : '0%';

    progressNumbers.textContent = `${completedTasks} / ${totalTasks}`;

    if (completedTasks < totalTasks) {
        completionCelebrated = false;
    }

    if (
        checkCompletion &&
        totalTasks > 0 &&
        completedTasks === totalTasks &&
        !completionCelebrated
    ) {
        Confetti();
        completionCelebrated = true;
    }
};

    
    // ==================================
    // SAVE TASKS
    // ==================================

    const saveTaskToLocalStorage = () => {
        const tasks = Array.from(taskList.querySelectorAll('li')).map(li => ({
            text: li.querySelector('.task-text').textContent,
            completed: li.querySelector('.checkbox').checked,
            priority: li.dataset.priority,
            dueDate: li.dataset.dueDate || '',
            notes: li.querySelector('.task-notes')?.value || ''
        }));

        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    // ==================================
    // ADD TASK
    // ==================================

    const addTask = (
        text = '',
        completed = false,
        checkCompletion = true,
        priority = null,
        dueDate = null,
        notes = ''
    ) => {
        const taskText = text || taskInput.value.trim();

        if (!taskText) return;

        const taskPriority = priority || priorityInput.value || 'medium';

        const taskDueDate =
            dueDate !== null ? dueDate : dueDateInput.value;

        const li = document.createElement('li');
        li.draggable = true;
        li.classList.add('draggable-task');

        li.dataset.priority = taskPriority;
        li.dataset.dueDate = taskDueDate;

        li.innerHTML = `
    <span class="drag-handle" title="Drag to reorder">
        <i class="fa-solid fa-grip-vertical"></i>
    </span>

    <input type="checkbox" class="checkbox"
                ${completed ? 'checked' : ''}>

            <span class="task-text"></span>

            <span class="priority-badge ${taskPriority}">
                ${taskPriority.toUpperCase()}
            </span>

            <span class="due-date"></span>

            <div class="task-buttons">
    <button type="button" class="notes-btn" title="Add or view notes">
        <i class="fa-solid fa-note-sticky"></i>
    </button>

    <button type="button" class="edit-btn" title="Edit task">
        <i class="fa-solid fa-pen"></i>
    </button>

    <button type="button" class="delete-btn" title="Delete task">
        <i class="fa-solid fa-trash"></i>
    </button>
</div>

<textarea class="task-notes"
    placeholder="Write your notes here..."
    rows="3"></textarea>
        `;

        li.querySelector('.task-text').textContent = taskText;
        // TASK NOTES

const notesTextarea = li.querySelector('.task-notes');
const notesBtn = li.querySelector('.notes-btn');

notesTextarea.value = notes;

if (notes.trim() !== '') {
    notesBtn.classList.add('has-notes');
}

notesBtn.addEventListener('click', () => {
    notesTextarea.classList.toggle('show-notes');

    if (notesTextarea.classList.contains('show-notes')) {
        notesTextarea.focus();
    }
});

notesTextarea.addEventListener('input', () => {
    if (notesTextarea.value.trim() !== '') {
        notesBtn.classList.add('has-notes');
    } else {
        notesBtn.classList.remove('has-notes');
    }

    saveTaskToLocalStorage();
});

        const checkbox = li.querySelector('.checkbox');
        const editBtn = li.querySelector('.edit-btn');
        const dueDateLabel = li.querySelector('.due-date');

        // Update due date display
        const updateDueDateDisplay = () => {
            li.classList.remove('overdue-task', 'today-task');

            if (!taskDueDate) {
                dueDateLabel.textContent = 'No due date';
                dueDateLabel.className = 'due-date no-date';
                return;
            }

            const [year, month, day] = taskDueDate.split('-').map(Number);
            const selectedDate = new Date(year, month - 1, day);

            const now = new Date();
            const today = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );

            const formattedDate = selectedDate.toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            });

            if (checkbox.checked) {
                dueDateLabel.textContent = `Due: ${formattedDate} · Completed`;
                dueDateLabel.className = 'due-date completed-date';
            } else if (selectedDate < today) {
                dueDateLabel.textContent = `Overdue: ${formattedDate}`;
                dueDateLabel.className = 'due-date overdue';
                li.classList.add('overdue-task');
            } else if (selectedDate.getTime() === today.getTime()) {
                dueDateLabel.textContent = `Due Today: ${formattedDate}`;
                dueDateLabel.className = 'due-date due-today';
                li.classList.add('today-task');
            } else {
                dueDateLabel.textContent = `Due: ${formattedDate}`;
                dueDateLabel.className = 'due-date upcoming';
            }
        };

        updateDueDateDisplay();

        // Restore completed task appearance
        if (completed) {
            li.classList.add('completed');
            editBtn.disabled = true;
            editBtn.style.opacity = '0.5';
            editBtn.style.pointerEvents = 'none';
        }

        // Complete / uncomplete task
        checkbox.addEventListener('change', () => {
            const isChecked = checkbox.checked;

            li.classList.toggle('completed', isChecked);

            editBtn.disabled = isChecked;
            editBtn.style.opacity = isChecked ? '0.5' : '1';
            editBtn.style.pointerEvents = isChecked ? 'none' : 'auto';

            updateDueDateDisplay();
            updateProgress();
            saveTaskToLocalStorage();
            filterTasks();
        });

        // Edit task
        editBtn.addEventListener('click', () => {
            if (checkbox.checked) return;

            taskInput.value = li.querySelector('.task-text').textContent;
            priorityInput.value = li.dataset.priority;
            dueDateInput.value = li.dataset.dueDate || '';

            li.remove();

            toggleEmptyState();
            updateProgress(false);
            saveTaskToLocalStorage();
            filterTasks();

            taskInput.focus();
        });

        
// Delete task with Undo option
li.querySelector('.delete-btn').addEventListener('click', () => {

    // Store task details before deleting
    deletedTask = {
        text: li.querySelector('.task-text').textContent,
        completed: checkbox.checked,
        priority: li.dataset.priority,
        dueDate: li.dataset.dueDate || ''
    };

    // Remember its original position
    deletedTaskIndex = Array.from(taskList.children).indexOf(li);

    // Remove task
    li.remove();

    toggleEmptyState();
    updateProgress(false);
    saveTaskToLocalStorage();
    filterTasks();

    // Show Undo notification
    showUndoToast();
});
// ==================================
// DRAG AND DROP USING HANDLE
// ==================================

const dragHandle = li.querySelector('.drag-handle');

dragHandle.addEventListener('mousedown', () => {
    li.draggable = true;
});

dragHandle.addEventListener('touchstart', () => {
    li.draggable = true;
}, { passive: true });

li.addEventListener('dragstart', (event) => {
    li.classList.add('dragging');

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', 'task');
});

li.addEventListener('dragend', () => {
    li.classList.remove('dragging');
    li.draggable = false;

    saveTaskToLocalStorage();
});

li.addEventListener('dragover', (event) => {
    event.preventDefault();

    const draggingTask = taskList.querySelector('.dragging');

    if (!draggingTask || draggingTask === li) return;

    const rect = li.getBoundingClientRect();
    const middle = rect.top + rect.height / 2;

    if (event.clientY < middle) {
        taskList.insertBefore(draggingTask, li);
    } else {
        taskList.insertBefore(draggingTask, li.nextSibling);
    }
});

        taskList.appendChild(li);

        taskInput.value = '';
        priorityInput.value = 'medium';
        dueDateInput.value = '';

        toggleEmptyState();
        updateProgress(checkCompletion);
        saveTaskToLocalStorage();
        filterTasks();
    };

    // ==================================
    // FILTER TASKS
    // ==================================

    const filterTasks = () => {
        const tasks = taskList.querySelectorAll('li');
        let visibleTasks = 0;

        const now = new Date();

        const today =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        tasks.forEach(li => {
            const taskName =
                li.querySelector('.task-text').textContent.toLowerCase();

            const priority = li.dataset.priority;
            const completed = li.querySelector('.checkbox').checked;
            const dueDate = li.dataset.dueDate || '';

            const matchesSearch = taskName.includes(searchText);

            let matchesFilter = false;

            switch (currentFilter) {
                case 'all':
                    matchesFilter = true;
                    break;

                case 'pending':
                    matchesFilter = !completed;
                    break;

                case 'completed':
                    matchesFilter = completed;
                    break;

                case 'high':
                case 'medium':
                case 'low':
                    matchesFilter = priority === currentFilter;
                    break;

                case 'overdue':
                    matchesFilter =
                        !completed && dueDate !== '' && dueDate < today;
                    break;

                case 'upcoming':
                    matchesFilter =
                        !completed && dueDate !== '' && dueDate > today;
                    break;

                default:
                    matchesFilter = true;
            }

            const showTask = matchesSearch && matchesFilter;

            li.style.display = showTask ? 'flex' : 'none';

            if (showTask) {
                visibleTasks++;
            }
        });

        const noResults = document.getElementById('no-results');

        if (noResults) {
            noResults.hidden =
                visibleTasks !== 0 || tasks.length === 0;
        }

        emptyImage.style.display =
            tasks.length === 0 ? 'block' : 'none';
    };

    // ==================================
    // SEARCH
    // ==================================

    searchInput.addEventListener('input', () => {
        searchText = searchInput.value.trim().toLowerCase();
        filterTasks();
    });

    // ==================================
    // FILTER BUTTON EVENTS
    // ==================================

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
            });

            button.classList.add('active');

            currentFilter = button.dataset.filter;

            filterTasks();
        });
    });

    // ==================================
    // ADD TASK FORM SUBMISSION
    // ==================================

    document.querySelector('.input-area').addEventListener('submit', (e) => {
        e.preventDefault();
        addTask();
    });

    // ==================================
    // LOAD SAVED TASKS
    // ==================================

    const loadTasksFromLocalStorage = () => {
        let savedTasks = [];

        try {
            savedTasks = JSON.parse(localStorage.getItem('tasks')) || [];

            if (!Array.isArray(savedTasks)) {
                savedTasks = [];
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            savedTasks = [];
        }

        savedTasks.forEach(task => {
            addTask(
                task.text,
                task.completed,
                false,
                task.priority || 'medium',
                task.dueDate || '',
                task.notes || ''
            );
        });

        toggleEmptyState();
        updateProgress(false);
        filterTasks();
    };

    loadTasksFromLocalStorage();


// TASK DUE DATE REMINDERS
const reminderStorageKey = 'todoReminderSent';

function checkTaskReminders() {
    if (!("Notification" in window) ||
        Notification.permission !== "granted") {
        return;
    }

    const today = new Date();
    const todayString =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    let sentReminders = [];

    try {
        sentReminders = JSON.parse(
            localStorage.getItem(reminderStorageKey) || '[]'
        );
    } catch (error) {
        sentReminders = [];
    }

    taskList.querySelectorAll('li').forEach(task => {
        const dueDate = task.dataset.dueDate;
        const checkbox = task.querySelector('.checkbox');
        const taskText = task.querySelector('.task-text');

        if (!dueDate || !taskText || !checkbox || checkbox.checked) {
            return;
        }

        // Skip tasks whose due date has not arrived
        if (dueDate > todayString) {
            return;
        }

        const reminderId = `${taskText.textContent.trim()}_${dueDate}`;

        // Avoid sending the same reminder again
        if (sentReminders.includes(reminderId)) {
            return;
        }

        const isOverdue = dueDate < todayString;

        new Notification(
            isOverdue ? 'Overdue Task!' : 'Task Due Today!',
            {
                body: taskText.textContent.trim(),
                icon: 'https://cdn-icons-png.flaticon.com/512/2693/2693507.png'
            }
        );

        sentReminders.push(reminderId);
        localStorage.setItem(
            reminderStorageKey,
            JSON.stringify(sentReminders)
        );
    });
}

// Check immediately and then every minute
checkTaskReminders();
setInterval(checkTaskReminders, 60000);


// ==================================
// CALENDAR VIEW
// ==================================

const calendarToggleBtn = document.getElementById('calendar-toggle-btn');
const calendarPanel = document.getElementById('calendar-panel');
const calendarMonthYear = document.getElementById('calendar-month-year');
const calendarDays = document.getElementById('calendar-days');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const calendarTaskList = document.getElementById('calendar-task-list');
const selectedDateHeading = document.getElementById('selected-date-heading');

const calendarToday = new Date();

let calendarMonth = new Date(
    calendarToday.getFullYear(),
    calendarToday.getMonth(),
    1
);

let selectedCalendarDate = formatCalendarDate(calendarToday);

// Format date as YYYY-MM-DD using local date
function formatCalendarDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// Display selected date's tasks
function showCalendarTasks(dateString) {
    calendarTaskList.innerHTML = '';

    const [year, month, day] = dateString.split('-').map(Number);

    const selectedDate = new Date(year, month - 1, day);

    selectedDateHeading.textContent =
        `Tasks for ${selectedDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })}`;

    const matchingTasks = Array.from(taskList.querySelectorAll('li'))
        .filter(li => li.dataset.dueDate === dateString);

    if (matchingTasks.length === 0) {
        calendarTaskList.textContent = 'No tasks for this date.';
        calendarTaskList.classList.add('no-calendar-tasks');
        return;
    }

    calendarTaskList.classList.remove('no-calendar-tasks');

    matchingTasks.forEach(li => {
        const taskItem = document.createElement('div');
        taskItem.className = 'calendar-task-item';

        const taskName = document.createElement('span');
        taskName.textContent =
            li.querySelector('.task-text').textContent;

        const taskInfo = document.createElement('small');

        const completed = li.querySelector('.checkbox').checked;
        const priority = li.dataset.priority;

        taskInfo.textContent =
            `${completed ? 'Completed' : 'Pending'} · ${priority.toUpperCase()} Priority`;

        taskItem.classList.toggle('calendar-completed', completed);

        taskItem.appendChild(taskName);
        taskItem.appendChild(taskInfo);

        calendarTaskList.appendChild(taskItem);
    });
}

// Render calendar
function renderCalendar() {
    calendarDays.innerHTML = '';

    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();

    calendarMonthYear.textContent =
        calendarMonth.toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric'
        });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const todayString = formatCalendarDate(new Date());

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty-day';
        calendarDays.appendChild(emptyDay);
    }

    // Calendar dates
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateString = formatCalendarDate(date);

        const dayButton = document.createElement('button');
        dayButton.type = 'button';
        dayButton.className = 'calendar-day';
        dayButton.textContent = day;
        dayButton.dataset.date = dateString;

        const hasTasks = Array.from(taskList.querySelectorAll('li'))
            .some(li => li.dataset.dueDate === dateString);

        if (dateString === todayString) {
            dayButton.classList.add('today');
        }

        if (dateString === selectedCalendarDate) {
            dayButton.classList.add('selected-day');
        }

        if (hasTasks) {
            dayButton.classList.add('has-tasks');
        }

        dayButton.addEventListener('click', () => {
            selectedCalendarDate = dateString;
            renderCalendar();
            showCalendarTasks(dateString);
        });

        calendarDays.appendChild(dayButton);
    }

    showCalendarTasks(selectedCalendarDate);
}

// Open and close calendar
calendarToggleBtn.addEventListener('click', () => {
    calendarPanel.hidden = !calendarPanel.hidden;

    if (!calendarPanel.hidden) {
        renderCalendar();
        calendarToggleBtn.innerHTML =
            '<i class="fa-solid fa-list-check"></i> Hide Calendar';
    } else {
        calendarToggleBtn.innerHTML =
            '<i class="fa-solid fa-calendar-days"></i> Calendar View';
    }
});

// Previous month
prevMonthBtn.addEventListener('click', () => {
    calendarMonth.setMonth(calendarMonth.getMonth() - 1);
    renderCalendar();
});

// Next month
nextMonthBtn.addEventListener('click', () => {
    calendarMonth.setMonth(calendarMonth.getMonth() + 1);
    renderCalendar();
});

// Refresh calendar when tasks change
taskList.addEventListener('change', () => {
    if (!calendarPanel.hidden) {
        renderCalendar();
    }
});

const calendarObserver = new MutationObserver(() => {
    if (!calendarPanel.hidden) {
        renderCalendar();
    }
});

calendarObserver.observe(taskList, {
    childList: true,
    subtree: true
});


    // ==================================
// PERSONALIZATION SETTINGS
// ==================================

const settingsBtn = document.getElementById("settings-btn");
const settingsPanel = document.getElementById("settings-panel");

const themeSelect = document.getElementById("theme-select");
const wallpaperSelect = document.getElementById("wallpaper-select");
const wallpaperUpload = document.getElementById("wallpaper-upload");

const cardOpacity = document.getElementById("card-opacity");
const opacityValue = document.getElementById("opacity-value");

const wallpaperFit = document.getElementById("wallpaper-fit");
const resetSettings = document.getElementById("reset-settings");

const todoApp = document.querySelector(".todo-app");

let customWallpaperURL = null;

// IndexedDB configuration
const DB_NAME = "TodoSettingsDB";
const STORE_NAME = "wallpapers";

// Open IndexedDB
function openWallpaperDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Save custom wallpaper
async function saveWallpaper(file) {
    const db = await openWallpaperDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).put(file, "customWallpaper");

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

// Get saved wallpaper
async function getWallpaper() {
    const db = await openWallpaperDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).get("customWallpaper");

        request.onsuccess = () => {
            db.close();
            resolve(request.result);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

// Delete saved wallpaper
async function deleteWallpaper() {
    const db = await openWallpaperDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).delete("customWallpaper");

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

// Apply card transparency
function applyCardOpacity(value) {
    const opacity = Number(value) / 100;

    const backgroundColor = document.body.classList.contains("dark-theme")
        ? `rgba(15, 23, 42, ${opacity})`
        : `rgba(255, 255, 255, ${opacity})`;

    todoApp.style.background = backgroundColor;
    opacityValue.textContent = `${value}%`;
}

// Apply theme
function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");
    document.body.classList.toggle("light-theme", theme === "light");

    themeSelect.value = theme;

    applyCardOpacity(cardOpacity.value);
}

// Apply wallpaper preset
function applyWallpaper(preset) {

    // Remove the previously uploaded wallpaper from the page
    document.body.style.backgroundImage = "";

    // Remove all preset classes
    document.body.classList.remove(
        "wallpaper-default",
        "wallpaper-lavender",
        "wallpaper-ocean",
        "wallpaper-sunset",
        "wallpaper-forest"
    );

    // Apply selected preset
    document.body.classList.add(`wallpaper-${preset}`);

    wallpaperSelect.value = preset;
}

// Apply wallpaper size
function applyWallpaperFit(value) {
    document.body.style.backgroundSize = value;
    wallpaperFit.value = value;
}

// Save settings
function saveAppearanceSettings() {
    const settings = {
        theme: themeSelect.value,
        wallpaper: wallpaperSelect.value,
        opacity: cardOpacity.value,
        fit: wallpaperFit.value
    };

    localStorage.setItem("todoAppearance", JSON.stringify(settings));
}

// Open and close settings
settingsBtn.addEventListener("click", () => {
    settingsPanel.hidden = !settingsPanel.hidden;
});

// Theme change
themeSelect.addEventListener("change", () => {
    applyTheme(themeSelect.value);
    saveAppearanceSettings();
});

// Wallpaper change
wallpaperSelect.addEventListener("change", async () => {

    try {
        // Remove uploaded wallpaper URL
        if (customWallpaperURL) {
            URL.revokeObjectURL(customWallpaperURL);
            customWallpaperURL = null;
        }

        // Delete uploaded wallpaper from IndexedDB
        await deleteWallpaper();

        // Apply selected preset
        applyWallpaper(wallpaperSelect.value);

        // Save selection
        saveAppearanceSettings();

    } catch (error) {
        alert("Could not change wallpaper.");
        console.error(error);
    }
});

// Upload custom wallpaper
wallpaperUpload.addEventListener("change", async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Please select a JPG, PNG or WebP image.");
        wallpaperUpload.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image must be smaller than 5 MB.");
        wallpaperUpload.value = "";
        return;
    }

    try {
        await saveWallpaper(file);

        if (customWallpaperURL) {
            URL.revokeObjectURL(customWallpaperURL);
        }

        customWallpaperURL = URL.createObjectURL(file);

        document.body.style.backgroundImage =
            `url("${customWallpaperURL}")`;

        wallpaperSelect.value = "default";

        saveAppearanceSettings();

    } catch (error) {
        alert("Unable to save wallpaper. Please try another image.");
        console.error(error);
    }
});

// Transparency change
cardOpacity.addEventListener("input", () => {
    applyCardOpacity(cardOpacity.value);
});

cardOpacity.addEventListener("change", saveAppearanceSettings);

// Wallpaper size change
wallpaperFit.addEventListener("change", () => {
    applyWallpaperFit(wallpaperFit.value);
    saveAppearanceSettings();
});

// Restore saved appearance
async function loadAppearanceSettings() {
    try {
        const saved = JSON.parse(
            localStorage.getItem("todoAppearance")
        ) || {};

        const theme = saved.theme === "dark" ? "dark" : "light";
        const wallpaper = [
            "default",
            "lavender",
            "ocean",
            "sunset",
            "forest"
        ].includes(saved.wallpaper) ? saved.wallpaper : "default";

        const opacity = Math.min(
            80,
            Math.max(5, Number(saved.opacity) || 25)
        );

        const fit = ["cover", "contain", "auto"].includes(saved.fit)
            ? saved.fit
            : "cover";

        themeSelect.value = theme;
        wallpaperSelect.value = wallpaper;
        cardOpacity.value = opacity;
        wallpaperFit.value = fit;

        applyTheme(theme);
        applyWallpaper(wallpaper);
        applyWallpaperFit(fit);
        applyCardOpacity(opacity);

        const savedWallpaper = await getWallpaper();

        if (savedWallpaper) {
            customWallpaperURL = URL.createObjectURL(savedWallpaper);

            document.body.style.backgroundImage =
                `url("${customWallpaperURL}")`;
        }
    } catch (error) {
        console.error("Unable to restore appearance settings:", error);
    }
}

// Reset all appearance settings
// ==================================
// CUSTOM RESET POPUP
// ==================================

const resetModal = document.getElementById("reset-modal");
const cancelReset = document.getElementById("cancel-reset");
const confirmReset = document.getElementById("confirm-reset");
const successToast = document.getElementById("success-toast");

let toastTimeout;

// Open custom confirmation modal
resetSettings.addEventListener("click", () => {
    resetModal.classList.add("show");
});

// Close modal using Cancel
cancelReset.addEventListener("click", () => {
    resetModal.classList.remove("show");
});

// Close modal when clicking outside
resetModal.addEventListener("click", (event) => {
    if (event.target === resetModal) {
        resetModal.classList.remove("show");
    }
});

// Show success notification
function showSuccessToast() {
    clearTimeout(toastTimeout);

    successToast.classList.add("show");

    toastTimeout = setTimeout(() => {
        successToast.classList.remove("show");
    }, 3000);
}

// Reset appearance after confirmation
confirmReset.addEventListener("click", async () => {

    confirmReset.disabled = true;

    try {
        await deleteWallpaper();

        if (customWallpaperURL) {
            URL.revokeObjectURL(customWallpaperURL);
            customWallpaperURL = null;
        }

        document.body.style.backgroundImage = "";

        localStorage.removeItem("todoAppearance");

        wallpaperUpload.value = "";

        themeSelect.value = "light";
        wallpaperSelect.value = "default";
        cardOpacity.value = 25;
        wallpaperFit.value = "cover";

        applyTheme("light");
        applyWallpaper("default");
        applyWallpaperFit("cover");
        applyCardOpacity(25);

        settingsPanel.hidden = true;
        resetModal.classList.remove("show");

        showSuccessToast();

    } catch (error) {
        console.error("Reset failed:", error);
        alert("Unable to reset settings. Please try again.");

    } finally {
        confirmReset.disabled = false;
    }
});

// Load saved settings when app starts
loadAppearanceSettings();
});

const Confetti = () => {
    confetti({
        particleCount: 100,
        spread: 70,
        startVelocity: 25,
        gravity: 1,
        ticks: 100,
        scalar: 0.8,
        origin: { y: 0.7 }
    });
};

