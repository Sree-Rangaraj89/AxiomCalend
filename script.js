// ==================== GLOBAL STATE ====================
const state = {
    currentView: 'home',
    currentDate: new Date(),
    viewType: 'month', // month, week, year
    events: [],
    settings: {
        userName: 'Guest User',
        profilePhoto: '',
        primaryColor: '#00d4ff',
        glassIntensity: 70,
        backgroundStyle: 'gradient',
        showTime: true,
        showWeather: true,
        enableSound: true,
        showWeekNumbers: true,
        city: 'New York'
    },
    darkMode: true,
    editingEventId: null
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    initSplashScreen();
    initNavigation();
    initCalendar();
    initEvents();
    initSettings();
    initTheme();
    initDashboard();
    initParticles();
    checkReminders();
    setInterval(checkReminders, 60000); // Check every minute
});

// ==================== SPLASH SCREEN ====================
function initSplashScreen() {
    const splashScreen = document.getElementById('splashScreen');
    const mainApp = document.getElementById('mainApp');
    const loadSound = document.getElementById('loadSound');
    
    // Try to play sound if enabled
    if (state.settings.enableSound) {
        loadSound.play().catch(() => {
            // Sound file not found or autoplay blocked
        });
    }
    
    // Hide splash after 3 seconds
    setTimeout(() => {
        splashScreen.style.animation = 'fadeOut 0.5s ease forwards';
        setTimeout(() => {
            splashScreen.style.display = 'none';
            mainApp.classList.remove('hidden');
        }, 500);
    }, 3000);
}

// ==================== NAVIGATION ====================
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const viewSections = document.querySelectorAll('.view-section');
    const pageTitle = document.getElementById('pageTitle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
        });
    });
    
    // Mobile menu toggle
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
    
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });
    
    function switchView(view) {
        state.currentView = view;
        
        // Update navigation
        navItems.forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        // Update views
        viewSections.forEach(section => section.classList.remove('active'));
        document.getElementById(`${view}View`).classList.add('active');
        
        // Update title
        const titles = {
            home: 'Dashboard',
            calendar: 'Calendar',
            events: 'Events',
            settings: 'Settings',
            about: 'About'
        };
        pageTitle.textContent = titles[view];
        
        // Close mobile menu
        if (window.innerWidth <= 1024) {
            sidebar.classList.remove('active');
        }
        
        // Render views
        if (view === 'calendar') renderCalendar();
        if (view === 'events') renderEventsList();
        if (view === 'home') updateDashboard();
    }
}

// ==================== THEME ====================
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    
    // Apply saved theme
    if (!state.darkMode) {
        document.body.classList.add('light-mode');
        themeToggle.textContent = '☀️';
    }
    
    themeToggle.addEventListener('click', () => {
        state.darkMode = !state.darkMode;
        document.body.classList.toggle('light-mode');
        themeToggle.textContent = state.darkMode ? '🌙' : '☀️';
        saveToStorage();
    });
}

// ==================== DASHBOARD ====================
function initDashboard() {
    updateDashboard();
    setInterval(updateDashboard, 1000);
}

function updateDashboard() {
    const now = new Date();
    
    // Greeting
    const hour = now.getHours();
    let greeting = 'Good Morning';
    if (hour >= 12 && hour < 18) greeting = 'Good Afternoon';
    if (hour >= 18) greeting = 'Good Evening';
    document.getElementById('greeting').textContent = `${greeting}!`;
    
    // User name
    document.getElementById('userName').textContent = state.settings.userName;
    document.getElementById('sidebarProfileName').textContent = state.settings.userName;
    
    // Profile photo
    updateProfilePhoto();
    
    // Current date and time
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', dateOptions);
    
    if (state.settings.showTime) {
        document.getElementById('currentTime').textContent = now.toLocaleTimeString('en-US');
    }
    
    // Today's events
    renderTodayEvents();
    
    // Stats
    updateStats();
    
    // Weather
    if (state.settings.showWeather) {
        updateWeather();
    }
}

function updateProfilePhoto() {
    const photo = state.settings.profilePhoto;
    const userAvatar = document.getElementById('userAvatar');
    const userPlaceholder = document.querySelector('.user-placeholder');
    const sidebarPhoto = document.getElementById('sidebarProfilePhoto');
    const sidebarPlaceholder = document.querySelector('.profile-placeholder');
    
    if (photo) {
        userAvatar.src = photo;
        userAvatar.style.display = 'block';
        userPlaceholder.style.display = 'none';
        sidebarPhoto.src = photo;
        sidebarPhoto.style.display = 'block';
        sidebarPlaceholder.style.display = 'none';
    } else {
        userAvatar.style.display = 'none';
        userPlaceholder.style.display = 'flex';
        sidebarPhoto.style.display = 'none';
        sidebarPlaceholder.style.display = 'flex';
    }
}

function renderTodayEvents() {
    const todayEventsList = document.getElementById('todayEventsList');
    const today = new Date().toDateString();
    const todayEvents = state.events.filter(event => {
        const eventDate = new Date(event.date).toDateString();
        return eventDate === today;
    });
    
    if (todayEvents.length === 0) {
        todayEventsList.innerHTML = '<p class="no-events">No events scheduled for today</p>';
        return;
    }
    
    todayEventsList.innerHTML = todayEvents.map(event => `
        <div class="event-item">
            <div class="event-title">${event.title}</div>
            <div class="event-time">${event.time || 'All day'}</div>
        </div>
    `).join('');
}

function updateStats() {
    const totalEvents = state.events.length;
    const now = new Date();
    const upcomingEvents = state.events.filter(event => new Date(event.date) >= now).length;
    
    document.getElementById('totalEvents').textContent = totalEvents;
    document.getElementById('upcomingEvents').textContent = upcomingEvents;
}

async function updateWeather() {
    const weatherInfo = document.getElementById('weatherInfo');
    
    // Simple mock weather (in production, use real API like OpenWeatherMap)
    const weather = {
        temp: Math.floor(Math.random() * 20) + 15,
        condition: ['Sunny', 'Cloudy', 'Rainy', 'Partly Cloudy'][Math.floor(Math.random() * 4)],
        city: state.settings.city
    };
    
    const icons = {
        'Sunny': '☀️',
        'Cloudy': '☁️',
        'Rainy': '🌧️',
        'Partly Cloudy': '⛅'
    };
    
    weatherInfo.innerHTML = `
        <div style="font-size: 2rem; margin-bottom: 0.5rem;">${icons[weather.condition]}</div>
        <div style="font-size: 1.5rem; font-weight: 700;">${weather.temp}°C</div>
        <div>${weather.condition}</div>
        <div style="font-size: 0.9rem; color: var(--text-secondary); margin-top: 0.5rem;">${weather.city}</div>
    `;
}

// ==================== CALENDAR ====================
function initCalendar() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const prevBtn = document.getElementById('prevPeriod');
    const nextBtn = document.getElementById('nextPeriod');
    const todayBtn = document.getElementById('todayBtn');
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    const addEventBtns = [document.getElementById('addEventBtn'), document.getElementById('addEventBtn2')];
    
    // Populate month select
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    monthSelect.innerHTML = months.map((m, i) => `<option value="${i}">${m}</option>`).join('');
    
    // Populate year select
    const currentYear = new Date().getFullYear();
    for (let y = currentYear - 10; y <= currentYear + 10; y++) {
        yearSelect.innerHTML += `<option value="${y}">${y}</option>`;
    }
    
    // Set current date
    monthSelect.value = state.currentDate.getMonth();
    yearSelect.value = state.currentDate.getFullYear();
    
    // View switcher
    viewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            viewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.viewType = btn.dataset.viewType;
            renderCalendar();
        });
    });
    
    // Navigation
    prevBtn.addEventListener('click', () => {
        if (state.viewType === 'month') {
            state.currentDate.setMonth(state.currentDate.getMonth() - 1);
        } else if (state.viewType === 'week') {
            state.currentDate.setDate(state.currentDate.getDate() - 7);
        } else {
            state.currentDate.setFullYear(state.currentDate.getFullYear() - 1);
        }
        updateDateSelects();
        renderCalendar();
    });
    
    nextBtn.addEventListener('click', () => {
        if (state.viewType === 'month') {
            state.currentDate.setMonth(state.currentDate.getMonth() + 1);
        } else if (state.viewType === 'week') {
            state.currentDate.setDate(state.currentDate.getDate() + 7);
        } else {
            state.currentDate.setFullYear(state.currentDate.getFullYear() + 1);
        }
        updateDateSelects();
        renderCalendar();
    });
    
    todayBtn.addEventListener('click', () => {
        state.currentDate = new Date();
        updateDateSelects();
        renderCalendar();
    });
    
    monthSelect.addEventListener('change', () => {
        state.currentDate.setMonth(parseInt(monthSelect.value));
        renderCalendar();
    });
    
    yearSelect.addEventListener('change', () => {
        state.currentDate.setFullYear(parseInt(yearSelect.value));
        renderCalendar();
    });
    
    addEventBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => openEventModal());
        }
    });
}

function updateDateSelects() {
    document.getElementById('monthSelect').value = state.currentDate.getMonth();
    document.getElementById('yearSelect').value = state.currentDate.getFullYear();
}

function renderCalendar() {
    const container = document.getElementById('calendarViewContent');
    
    if (state.viewType === 'month') {
        container.innerHTML = renderMonthView();
    } else if (state.viewType === 'week') {
        container.innerHTML = renderWeekView();
    } else {
        container.innerHTML = renderYearView();
    }
    
    // Add event listeners
    addCalendarEventListeners();
}

function renderMonthView() {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    
    let html = '<div class="calendar-month-grid">';
    
    // Weekday headers
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    weekdays.forEach(day => {
        html += `<div class="calendar-weekday">${day}</div>`;
    });
    
    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        html += '<div class="calendar-day inactive"></div>';
    }
    
    // Days of month
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = date.toDateString();
        const isToday = dateStr === today.toDateString();
        const dayEvents = state.events.filter(e => new Date(e.date).toDateString() === dateStr);
        
        html += `
            <div class="calendar-day ${isToday ? 'today' : ''}" data-date="${date.toISOString()}">
                <div class="day-number">${day}</div>
                ${dayEvents.length > 0 ? `
                    <div class="day-events">
                        ${dayEvents.slice(0, 3).map(e => `<div class="event-dot" style="background: ${getCategoryColor(e.category)}"></div>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    html += '</div>';
    return html;
}

function renderWeekView() {
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let html = '<div style="text-align: center; margin-bottom: 1rem; font-size: 1.2rem; font-weight: 600;">Week View</div>';
    html += '<div class="calendar-week-grid">';
    
    // Get week start (Sunday)
    const weekStart = new Date(state.currentDate);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    // Day headers
    for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        const isToday = date.toDateString() === new Date().toDateString();
        
        html += `
            <div class="week-day-column ${isToday ? 'today' : ''}" style="${isToday ? 'border: 2px solid var(--primary-color);' : ''}">
                <div style="font-weight: 700; margin-bottom: 1rem; color: ${isToday ? 'var(--primary-color)' : 'var(--text-primary)'};">
                    ${weekdays[i]}<br>
                    <span style="font-size: 0.9rem;">${date.getDate()}</span>
                </div>
                ${renderWeekDayEvents(date)}
            </div>
        `;
    }
    
    html += '</div>';
    return html;
}

function renderWeekDayEvents(date) {
    const dateStr = date.toDateString();
    const dayEvents = state.events.filter(e => new Date(e.date).toDateString() === dateStr);
    
    if (dayEvents.length === 0) {
        return '<div style="color: var(--text-secondary); font-size: 0.9rem;">No events</div>';
    }
    
    return dayEvents.map(event => `
        <div class="event-item" style="margin-bottom: 0.5rem; cursor: pointer;" data-event-id="${event.id}">
            <div style="font-weight: 600; font-size: 0.9rem;">${event.title}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">${event.time || 'All day'}</div>
        </div>
    `).join('');
}

function renderYearView() {
    const year = state.currentDate.getFullYear();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    let html = '<div class="calendar-year-grid">';
    
    for (let m = 0; m < 12; m++) {
        html += '<div class="year-month">';
        html += `<div class="year-month-title">${months[m]}</div>`;
        html += '<div class="year-month-grid">';
        
        // Weekday headers
        const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        weekdays.forEach(day => {
            html += `<div style="text-align: center; font-size: 0.7rem; color: var(--text-secondary); font-weight: 600;">${day}</div>`;
        });
        
        const firstDay = new Date(year, m, 1).getDay();
        const daysInMonth = new Date(year, m + 1, 0).getDate();
        const today = new Date();
        
        // Empty cells
        for (let i = 0; i < firstDay; i++) {
            html += '<div></div>';
        }
        
        // Days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, m, day);
            const isToday = date.toDateString() === today.toDateString();
            
            html += `<div class="year-day ${isToday ? 'today' : ''}">${day}</div>`;
        }
        
        html += '</div></div>';
    }
    
    html += '</div>';
    return html;
}

function addCalendarEventListeners() {
    // Day click
    document.querySelectorAll('.calendar-day:not(.inactive)').forEach(day => {
        day.addEventListener('click', () => {
            const date = new Date(day.dataset.date);
            openEventModal(date);
        });
    });
    
    // Event item click
    document.querySelectorAll('[data-event-id]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const eventId = item.dataset.eventId;
            const event = state.events.find(e => e.id === eventId);
            if (event) openEventModal(null, event);
        });
    });
}

function getCategoryColor(category) {
    const colors = {
        work: '#3498db',
        personal: '#e74c3c',
        meeting: '#f39c12',
        birthday: '#9b59b6',
        other: '#95a5a6'
    };
    return colors[category] || colors.other;
}

// ==================== EVENTS ====================
function initEvents() {
    const modal = document.getElementById('eventModal');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelEventBtn');
    const saveBtn = document.getElementById('saveEventBtn');
    const deleteBtn = document.getElementById('deleteEventBtn');
    const searchInput = document.getElementById('eventSearch');
    
    closeModal.addEventListener('click', closeEventModal);
    cancelBtn.addEventListener('click', closeEventModal);
    saveBtn.addEventListener('click', saveEvent);
    deleteBtn.addEventListener('click', deleteEvent);
    
    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeEventModal();
    });
    
    // Search events
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderEventsList(e.target.value);
        });
    }
}

function openEventModal(date = null, event = null) {
    const modal = document.getElementById('eventModal');
    const modalTitle = document.getElementById('modalTitle');
    const deleteBtn = document.getElementById('deleteEventBtn');
    
    if (event) {
        // Edit mode
        state.editingEventId = event.id;
        modalTitle.textContent = 'Edit Event';
        deleteBtn.style.display = 'block';
        
        document.getElementById('eventTitle').value = event.title;
        document.getElementById('eventDate').value = event.date;
        document.getElementById('eventTime').value = event.time || '';
        document.getElementById('eventCategory').value = event.category;
        document.getElementById('eventDescription').value = event.description || '';
        document.getElementById('eventReminder').checked = event.reminder || false;
    } else {
        // Add mode
        state.editingEventId = null;
        modalTitle.textContent = 'Add Event';
        deleteBtn.style.display = 'none';
        
        document.getElementById('eventTitle').value = '';
        document.getElementById('eventDate').value = date ? date.toISOString().split('T')[0] : '';
        document.getElementById('eventTime').value = '';
        document.getElementById('eventCategory').value = 'work';
        document.getElementById('eventDescription').value = '';
        document.getElementById('eventReminder').checked = false;
    }
    
    modal.classList.add('active');
}

function closeEventModal() {
    document.getElementById('eventModal').classList.remove('active');
    state.editingEventId = null;
}

function saveEvent() {
    const title = document.getElementById('eventTitle').value.trim();
    const date = document.getElementById('eventDate').value;
    const time = document.getElementById('eventTime').value;
    const category = document.getElementById('eventCategory').value;
    const description = document.getElementById('eventDescription').value.trim();
    const reminder = document.getElementById('eventReminder').checked;
    
    if (!title || !date) {
        showNotification('Please fill in title and date', 'error');
        return;
    }
    
    const eventData = {
        id: state.editingEventId || generateId(),
        title,
        date,
        time,
        category,
        description,
        reminder,
        createdAt: new Date().toISOString()
    };
    
    if (state.editingEventId) {
        // Update existing event
        const index = state.events.findIndex(e => e.id === state.editingEventId);
        state.events[index] = eventData;
        showNotification('Event updated successfully', 'success');
    } else {
        // Add new event
        state.events.push(eventData);
        showNotification('Event added successfully', 'success');
    }
    
    saveToStorage();
    closeEventModal();
    renderCalendar();
    renderEventsList();
    updateDashboard();
}

function deleteEvent() {
    if (!confirm('Are you sure you want to delete this event?')) return;
    
    state.events = state.events.filter(e => e.id !== state.editingEventId);
    saveToStorage();
    closeEventModal();
    renderCalendar();
    renderEventsList();
    updateDashboard();
    showNotification('Event deleted', 'info');
}

function renderEventsList(searchQuery = '') {
    const eventsList = document.getElementById('eventsList');
    let filteredEvents = state.events;
    
    if (searchQuery) {
        filteredEvents = state.events.filter(e => 
            e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    
    // Sort by date
    filteredEvents.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (filteredEvents.length === 0) {
        eventsList.innerHTML = '<p class="no-events">No events found</p>';
        return;
    }
    
    eventsList.innerHTML = filteredEvents.map(event => {
        const eventDate = new Date(event.date);
        const dateStr = eventDate.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
        
        return `
            <div class="event-card ${event.category}" data-event-id="${event.id}">
                <div class="event-card-header">
                    <div class="event-card-title">${event.title}</div>
                    <div class="event-card-category">${event.category}</div>
                </div>
                <div class="event-card-datetime">📅 ${dateStr} ${event.time ? `⏰ ${event.time}` : ''}</div>
                ${event.description ? `<div class="event-card-description">${event.description}</div>` : ''}
                ${event.reminder ? '<div style="margin-top: 0.5rem; color: var(--primary-color);">🔔 Reminder set</div>' : ''}
            </div>
        `;
    }).join('');
    
    // Add click listeners
    document.querySelectorAll('.event-card').forEach(card => {
        card.addEventListener('click', () => {
            const eventId = card.dataset.eventId;
            const event = state.events.find(e => e.id === eventId);
            if (event) openEventModal(null, event);
        });
    });
}

function checkReminders() {
    const now = new Date();
    const nowStr = now.toDateString();
    const nowTime = now.getHours() * 60 + now.getMinutes();
    
    state.events.forEach(event => {
        if (!event.reminder || event.notified) return;
        
        const eventDate = new Date(event.date);
        const eventDateStr = eventDate.toDateString();
        
        if (nowStr === eventDateStr && event.time) {
            const [hours, minutes] = event.time.split(':').map(Number);
            const eventTime = hours * 60 + minutes;
            
            // Remind 15 minutes before
            if (nowTime === eventTime - 15) {
                showNotification(`Reminder: ${event.title} in 15 minutes`, 'info');
                event.notified = true;
                saveToStorage();
            }
        }
    });
}

// ==================== SETTINGS ====================
function initSettings() {
    const saveBtn = document.getElementById('saveSettingsBtn');
    const exportBtn = document.getElementById('exportDataBtn');
    const importInput = document.getElementById('importDataInput');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const resetBtn = document.getElementById('resetSettingsBtn');
    
    // Load settings into form
    loadSettingsForm();
    
    saveBtn.addEventListener('click', saveSettings);
    exportBtn.addEventListener('click', exportData);
    importInput.addEventListener('change', importData);
    clearAllBtn.addEventListener('click', clearAllData);
    resetBtn.addEventListener('click', resetSettings);
}

function loadSettingsForm() {
    document.getElementById('settingUserName').value = state.settings.userName;
    document.getElementById('settingProfilePhoto').value = state.settings.profilePhoto;
    document.getElementById('settingPrimaryColor').value = state.settings.primaryColor;
    document.getElementById('settingGlassIntensity').value = state.settings.glassIntensity;
    document.getElementById('settingBackground').value = state.settings.backgroundStyle;
    document.getElementById('settingShowTime').checked = state.settings.showTime;
    document.getElementById('settingShowWeather').checked = state.settings.showWeather;
    document.getElementById('settingEnableSound').checked = state.settings.enableSound;
    document.getElementById('settingShowWeekNumbers').checked = state.settings.showWeekNumbers;
    document.getElementById('settingCity').value = state.settings.city;
}

function saveSettings() {
    state.settings.userName = document.getElementById('settingUserName').value || 'Guest User';
    state.settings.profilePhoto = document.getElementById('settingProfilePhoto').value;
    state.settings.primaryColor = document.getElementById('settingPrimaryColor').value;
    state.settings.glassIntensity = parseInt(document.getElementById('settingGlassIntensity').value);
    state.settings.backgroundStyle = document.getElementById('settingBackground').value;
    state.settings.showTime = document.getElementById('settingShowTime').checked;
    state.settings.showWeather = document.getElementById('settingShowWeather').checked;
    state.settings.enableSound = document.getElementById('settingEnableSound').checked;
    state.settings.showWeekNumbers = document.getElementById('settingShowWeekNumbers').checked;
    state.settings.city = document.getElementById('settingCity').value || 'New York';
    
    applyThemeSettings();
    saveToStorage();
    updateDashboard();
    showNotification('Settings saved successfully', 'success');
}

function applyThemeSettings() {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', state.settings.primaryColor);
    
    const glassOpacity = state.settings.glassIntensity / 100;
    root.style.setProperty('--glass-intensity', glassOpacity);
    
    // Apply background style
    if (state.settings.backgroundStyle === 'particles') {
        document.getElementById('particleCanvas').style.display = 'block';
    } else {
        document.getElementById('particleCanvas').style.display = 'none';
    }
}

function exportData() {
    const data = {
        events: state.events,
        settings: state.settings,
        darkMode: state.darkMode,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `axiomcalend-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported successfully', 'success');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            if (data.events) state.events = data.events;
            if (data.settings) state.settings = data.settings;
            if (typeof data.darkMode === 'boolean') state.darkMode = data.darkMode;
            
            saveToStorage();
            applyThemeSettings();
            loadSettingsForm();
            updateDashboard();
            renderCalendar();
            renderEventsList();
            
            showNotification('Data imported successfully', 'success');
        } catch (error) {
            showNotification('Error importing data', 'error');
        }
    };
    reader.readAsText(file);
}

function clearAllData() {
    if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) return;
    
    state.events = [];
    saveToStorage();
    updateDashboard();
    renderCalendar();
    renderEventsList();
    
    showNotification('All data cleared', 'info');
}

function resetSettings() {
    if (!confirm('Reset all settings to default?')) return;
    
    state.settings = {
        userName: 'Guest User',
        profilePhoto: '',
        primaryColor: '#00d4ff',
        glassIntensity: 70,
        backgroundStyle: 'gradient',
        showTime: true,
        showWeather: true,
        enableSound: true,
        showWeekNumbers: true,
        city: 'New York'
    };
    
    saveToStorage();
    applyThemeSettings();
    loadSettingsForm();
    updateDashboard();
    
    showNotification('Settings reset to default', 'info');
}

// ==================== PARTICLES BACKGROUND ====================
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 212, 255, 0.5)';
            ctx.fill();
        });
        
        // Draw connections
        particles.forEach((p1, i) => {
            particles.slice(i + 1).forEach(p2 => {
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(0, 212, 255, ${1 - distance / 150})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ==================== NOTIFICATIONS ====================
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    container.appendChild(notification);
    
    // Play sound if enabled
    if (state.settings.enableSound) {
        playNotificationSound();
    }
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function playNotificationSound() {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

// ==================== STORAGE ====================
function saveToStorage() {
    localStorage.setItem('axiomcalend_events', JSON.stringify(state.events));
    localStorage.setItem('axiomcalend_settings', JSON.stringify(state.settings));
    localStorage.setItem('axiomcalend_darkMode', JSON.stringify(state.darkMode));
}

function loadFromStorage() {
    const events = localStorage.getItem('axiomcalend_events');
    const settings = localStorage.getItem('axiomcalend_settings');
    const darkMode = localStorage.getItem('axiomcalend_darkMode');
    
    if (events) state.events = JSON.parse(events);
    if (settings) state.settings = JSON.parse(settings);
    if (darkMode) state.darkMode = JSON.parse(darkMode);
    
    applyThemeSettings();
}

// ==================== UTILITIES ====================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
