/* ================================================================================
   AGROAXIS - NEW FEATURES: MULTI-USER, CALENDAR & INVENTORY
   ================================================================================ */

// ===== STORAGE KEYS =====
const USERS_STORAGE_KEY = 'agroAxisUsers';
const ACTIVE_USER_KEY = 'agroAxisActiveUser';
const TASKS_STORAGE_KEY = 'agroAxisTasks';
const INVENTORY_STORAGE_KEY = 'agroAxisInventory';

// ===== GLOBAL STATE =====
let activeUser = null;
let currentCalendarDate = new Date();
let selectedTaskDate = null;

// ===== 1. MULTI-USER SYSTEM =====

/**
 * Inizializza il sistema multi-utente all'avvio
 */
function initUserSystem() {
  // Controlla se c'è un utente attivo salvato
  const savedUser = localStorage.getItem(ACTIVE_USER_KEY);
  
  if (savedUser) {
    activeUser = JSON.parse(savedUser);
    hideUserOverlay();
    updateUserDisplay();
  } else {
    showUserOverlay();
  }
}

/**
 * Mostra l'overlay di selezione utente
 */
function showUserOverlay() {
  const overlay = document.getElementById('userSelectionOverlay');
  if (overlay) {
    overlay.style.display = 'flex';
    renderUsers();
  }
}

/**
 * Nasconde l'overlay di selezione utente
 */
function hideUserOverlay() {
  const overlay = document.getElementById('userSelectionOverlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

/**
 * Renderizza la lista di utenti nell'overlay
 */
function renderUsers() {
  const container = document.getElementById('usersGrid');
  if (!container) return;
  
  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  
  let html = '';
  
  // Mostra gli utenti esistenti
  users.forEach(user => {
    html += `
      <div class="user-card" onclick="selectUser('${user.id}')">
        <button class="user-delete-btn" onclick="event.stopPropagation(); deleteUser('${user.id}')" title="Elimina utente">×</button>
        <div class="user-avatar">${user.avatar}</div>
        <div class="user-name">${escapeHtml(user.name)}</div>
        <div class="user-role">Operatore</div>
      </div>
    `;
  });
  
  // Pulsante per aggiungere nuovo utente
  html += `
    <div class="user-card add-user" onclick="openAddUserModal()">
      <svg class="add-user-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="16"/>
        <line x1="8" y1="12" x2="16" y2="12"/>
      </svg>
      <div class="add-user-text">Aggiungi Operatore</div>
    </div>
  `;
  
  container.innerHTML = html;
}

/**
 * Seleziona un utente e carica la dashboard
 */
function selectUser(userId) {
  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  const user = users.find(u => u.id === userId);
  
  if (user) {
    activeUser = user;
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
    hideUserOverlay();
    updateUserDisplay();
  }
}

/**
 * Aggiorna il display dell'utente attivo nella UI
 */
function updateUserDisplay() {
  // Puoi aggiungere qui logica per mostrare il nome utente nella sidebar
  // Per ora è trasparente
}

/**
 * Apre il modale per aggiungere un nuovo utente
 */
function openAddUserModal() {
  const modal = document.getElementById('addUserModal');
  if (!modal) return;
  
  modal.classList.add('active');
  document.getElementById('newUserName').value = '';
  
  // Genera avatar picker
  const avatars = ['👨‍🌾', '👩‍🌾', '👨‍💼', '👩‍💼', '👨', '👩', '🧑‍🌾', '👷', '👷‍♀️', '🧑‍💻', '👨‍🔧', '👩‍🔧'];
  const picker = document.getElementById('avatarPicker');
  
  let html = '';
  avatars.forEach((avatar, index) => {
    html += `<div class="avatar-option ${index === 0 ? 'selected' : ''}" data-avatar="${avatar}" onclick="selectAvatar(this)">${avatar}</div>`;
  });
  
  picker.innerHTML = html;
  
  // Focus sul campo nome
  setTimeout(() => document.getElementById('newUserName').focus(), 100);
}

/**
 * Chiude il modale aggiungi utente
 */
function closeAddUserModal() {
  const modal = document.getElementById('addUserModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Seleziona un avatar
 */
function selectAvatar(element) {
  document.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
  element.classList.add('selected');
}

/**
 * Salva un nuovo utente
 */
function saveNewUser() {
  const name = document.getElementById('newUserName').value.trim();
  const selectedAvatarEl = document.querySelector('.avatar-option.selected');
  
  if (!name) {
    alert('Inserisci un nome per l\'operatore');
    return;
  }
  
  const avatar = selectedAvatarEl ? selectedAvatarEl.dataset.avatar : '👨‍🌾';
  
  const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  
  const newUser = {
    id: Date.now().toString(),
    name: name,
    avatar: avatar,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  
  closeAddUserModal();
  renderUsers();
}

/**
 * Elimina un utente
 */
function deleteUser(userId) {
  if (!confirm('Sei sicuro di voler eliminare questo operatore?')) return;
  
  let users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
  users = users.filter(u => u.id !== userId);
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  
  renderUsers();
}

/**
 * Logout - torna alla schermata selezione utente
 */
function logoutUser() {
  if (confirm('Vuoi uscire e tornare alla selezione utente?')) {
    activeUser = null;
    localStorage.removeItem(ACTIVE_USER_KEY);
    showUserOverlay();
  }
}

// ===== 2. CALENDAR & TASKS SYSTEM =====

/**
 * Inizializza il calendario
 */
function initCalendar() {
  renderCalendar();
}

/**
 * Renderizza il calendario per il mese corrente
 */
function renderCalendar() {
  const monthYear = document.getElementById('calendarMonthYear');
  const datesContainer = document.getElementById('calendarDates');
  
  if (!monthYear || !datesContainer) return;
  
  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();
  
  // Imposta il titolo
  const monthNames = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 
                      'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  monthYear.textContent = `${monthNames[month]} ${year}`;
  
  // Calcola il primo giorno del mese e il numero di giorni
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  
  // Calcola lo starting offset (lunedì = 0)
  let startOffset = firstDay.getDay() - 1;
  if (startOffset < 0) startOffset = 6; // Domenica diventa 6
  
  // Ottieni tasks per evidenziare i giorni
  const tasks = JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) || '[]');
  const today = new Date();
  
  let html = '';
  
  // Aggiungi celle vuote per l'offset
  for (let i = 0; i < startOffset; i++) {
    html += '<div class="date empty"></div>';
  }
  
  // Aggiungi i giorni del mese
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const hasTasks = tasks.some(t => t.date === dateStr);
    const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
    
    const classes = ['date'];
    if (hasTasks) classes.push('has-tasks');
    if (isToday) classes.push('today');
    
    html += `<div class="${classes.join(' ')}" onclick="openDayTasks('${dateStr}')">${day}</div>`;
  }
  
  datesContainer.innerHTML = html;
}

/**
 * Cambia mese nel calendario
 */
function changeMonth(delta) {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + delta);
  renderCalendar();
}

/**
 * Apre il modale per visualizzare/aggiungere task per un giorno
 */
function openDayTasks(dateStr) {
  selectedTaskDate = dateStr;
  
  const modal = document.getElementById('viewTasksModal');
  if (!modal) return;
  
  // Formatta la data per il titolo
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayName = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'][date.getDay()];
  const monthName = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'][month - 1];
  
  document.getElementById('viewTasksTitle').textContent = `${dayName}, ${day} ${monthName} ${year}`;
  
  // Carica tasks per questo giorno
  renderDayTasks(dateStr);
  
  modal.classList.add('active');
}

/**
 * Chiude il modale visualizzazione tasks
 */
function closeViewTasksModal() {
  const modal = document.getElementById('viewTasksModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Renderizza i task per un giorno specifico
 */
function renderDayTasks(dateStr) {
  const container = document.getElementById('tasksList');
  if (!container) return;
  
  const tasks = JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) || '[]');
  const dayTasks = tasks.filter(t => t.date === dateStr);
  
  if (dayTasks.length === 0) {
    container.innerHTML = '<div class="tasks-empty"><p>Nessuna attività programmata</p></div>';
    return;
  }
  
  let html = '';
  dayTasks.forEach(task => {
    html += `
      <div class="task-item">
        <div class="task-content">
          <div class="task-title">${escapeHtml(task.title)}</div>
          ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
        </div>
        <button class="task-delete" onclick="deleteTask('${task.id}')" title="Elimina">×</button>
      </div>
    `;
  });
  
  container.innerHTML = html;
}

/**
 * Apre il modale per aggiungere un task
 */
function openAddTaskFromView() {
  closeViewTasksModal();
  openTaskModal(selectedTaskDate);
}

/**
 * Apre il modale aggiungi task
 */
function openTaskModal(dateStr) {
  const modal = document.getElementById('addTaskModal');
  if (!modal) return;
  
  selectedTaskDate = dateStr;
  
  // Formatta la data
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayName = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'][date.getDay()];
  const monthName = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'][month - 1];
  
  document.getElementById('taskDate').value = `${dayName} ${day} ${monthName} ${year}`;
  document.getElementById('taskTitle').value = '';
  document.getElementById('taskDescription').value = '';
  
  modal.classList.add('active');
  
  setTimeout(() => document.getElementById('taskTitle').focus(), 100);
}

/**
 * Chiude il modale aggiungi task
 */
function closeTaskModal() {
  const modal = document.getElementById('addTaskModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Salva un nuovo task
 */
function saveTask() {
  const title = document.getElementById('taskTitle').value.trim();
  const description = document.getElementById('taskDescription').value.trim();
  
  if (!title) {
    alert('Inserisci un titolo per l\'attività');
    return;
  }
  
  const tasks = JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) || '[]');
  
  const newTask = {
    id: Date.now().toString(),
    date: selectedTaskDate,
    title: title,
    description: description,
    createdAt: new Date().toISOString(),
    createdBy: activeUser ? activeUser.name : 'Anonimo'
  };
  
  tasks.push(newTask);
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  
  closeTaskModal();
  renderCalendar();
  openDayTasks(selectedTaskDate);
}

/**
 * Elimina un task
 */
function deleteTask(taskId) {
  if (!confirm('Eliminare questa attività?')) return;
  
  let tasks = JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) || '[]');
  tasks = tasks.filter(t => t.id !== taskId);
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  
  renderDayTasks(selectedTaskDate);
  renderCalendar();
}

// ===== 3. INVENTORY MANAGEMENT SYSTEM =====

/**
 * Inizializza il sistema inventario
 */
function initInventory() {
  renderInventoryTable();
}

/**
 * Renderizza la tabella inventario
 */
function renderInventoryTable() {
  const tbody = document.getElementById('inventoryTableBody');
  const emptyState = document.getElementById('inventoryEmpty');
  
  if (!tbody) return;
  
  const inventory = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '[]');
  
  if (inventory.length === 0) {
    tbody.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  
  if (emptyState) emptyState.style.display = 'none';
  
  const categoryIcons = {
    carburante: '⛽',
    semi: '🌾',
    fertilizzanti: '💧',
    attrezzi: '🔧',
    altro: '📦'
  };
  
  let html = '';
  
  inventory.forEach(item => {
    // Calcola stato in base alla quantità
    let statusClass = 'status-ok';
    let statusText = 'Buono';
    
    if (item.quantity <= 0) {
      statusClass = 'status-error';
      statusText = 'Esaurito';
    } else if (item.quantity < 50) {
      statusClass = 'status-warn';
      statusText = 'Basso';
    }
    
    html += `
      <tr>
        <td>
          <div class="table-cell-main">
            <strong>${categoryIcons[item.category] || '📦'} ${escapeHtml(item.name)}</strong>
          </div>
        </td>
        <td>${escapeHtml(item.category.charAt(0).toUpperCase() + item.category.slice(1))}</td>
        <td><strong>${item.quantity}</strong></td>
        <td>${escapeHtml(item.unit)}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>
          <div class="inventory-actions">
            <div class="qty-control">
              <button class="qty-btn" onclick="adjustQuantity('${item.id}', -10)" title="Rimuovi 10">−</button>
              <button class="qty-btn" onclick="adjustQuantity('${item.id}', -1)" title="Rimuovi 1">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn" onclick="adjustQuantity('${item.id}', 1)" title="Aggiungi 1">+</button>
              <button class="qty-btn" onclick="adjustQuantity('${item.id}', 10)" title="Aggiungi 10">+</button>
            </div>
            <button class="btn-icon-sm" onclick="editInventoryItem('${item.id}')" title="Modifica">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"/>
                <path d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.43741 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z"/>
              </svg>
            </button>
            <button class="btn-icon-sm" onclick="deleteInventoryItem('${item.id}')" title="Elimina">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6V20C19 21 18 22 17 22H7C6 22 5 21 5 20V6M8 6V4C8 3 9 2 10 2H14C15 2 16 3 16 4V6"/>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  });
  
  tbody.innerHTML = html;
}

/**
 * Apre il modale per aggiungere un prodotto
 */
function openInventoryModal() {
  const modal = document.getElementById('inventoryModal');
  if (!modal) return;
  
  document.getElementById('inventoryModalTitle').textContent = 'Aggiungi Prodotto';
  document.getElementById('editInventoryId').value = '';
  document.getElementById('inventoryName').value = '';
  document.getElementById('inventoryCategory').value = 'carburante';
  document.getElementById('inventoryUnit').value = 'kg';
  document.getElementById('inventoryQuantity').value = '0';
  
  modal.classList.add('active');
  
  setTimeout(() => document.getElementById('inventoryName').focus(), 100);
}

/**
 * Chiude il modale inventario
 */
function closeInventoryModal() {
  const modal = document.getElementById('inventoryModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Modifica un prodotto esistente
 */
function editInventoryItem(itemId) {
  const inventory = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '[]');
  const item = inventory.find(i => i.id === itemId);
  
  if (!item) return;
  
  const modal = document.getElementById('inventoryModal');
  if (!modal) return;
  
  document.getElementById('inventoryModalTitle').textContent = 'Modifica Prodotto';
  document.getElementById('editInventoryId').value = item.id;
  document.getElementById('inventoryName').value = item.name;
  document.getElementById('inventoryCategory').value = item.category;
  document.getElementById('inventoryUnit').value = item.unit;
  document.getElementById('inventoryQuantity').value = item.quantity;
  
  modal.classList.add('active');
  
  setTimeout(() => document.getElementById('inventoryName').focus(), 100);
}

/**
 * Salva un prodotto (nuovo o modificato)
 */
function saveInventoryItem() {
  const editId = document.getElementById('editInventoryId').value;
  const name = document.getElementById('inventoryName').value.trim();
  const category = document.getElementById('inventoryCategory').value;
  const unit = document.getElementById('inventoryUnit').value;
  const quantity = parseFloat(document.getElementById('inventoryQuantity').value) || 0;
  
  if (!name) {
    alert('Inserisci il nome del prodotto');
    return;
  }
  
  let inventory = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '[]');
  
  if (editId) {
    // Modifica esistente
    const index = inventory.findIndex(i => i.id === editId);
    if (index >= 0) {
      inventory[index] = {
        ...inventory[index],
        name: name,
        category: category,
        unit: unit,
        quantity: quantity,
        updatedAt: new Date().toISOString()
      };
    }
  } else {
    // Nuovo prodotto
    const newItem = {
      id: Date.now().toString(),
      name: name,
      category: category,
      unit: unit,
      quantity: quantity,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    inventory.push(newItem);
  }
  
  localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
  
  closeInventoryModal();
  renderInventoryTable();
}

/**
 * Elimina un prodotto
 */
function deleteInventoryItem(itemId) {
  if (!confirm('Eliminare questo prodotto dal magazzino?')) return;
  
  let inventory = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '[]');
  inventory = inventory.filter(i => i.id !== itemId);
  localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
  
  renderInventoryTable();
}

/**
 * Regola la quantità di un prodotto
 */
function adjustQuantity(itemId, delta) {
  let inventory = JSON.parse(localStorage.getItem(INVENTORY_STORAGE_KEY) || '[]');
  const item = inventory.find(i => i.id === itemId);
  
  if (!item) return;
  
  item.quantity = Math.max(0, item.quantity + delta);
  item.updatedAt = new Date().toISOString();
  
  localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
  
  renderInventoryTable();
}

// ===== DEMO DATA INITIALIZATION =====

/**
 * Crea dati di esempio per la prima esecuzione
 */
function initDemoData() {
  // Controlla se è la prima esecuzione
  const hasInitialized = localStorage.getItem('agroAxisInitialized');
  
  if (hasInitialized) return; // Già inizializzato
  
  // Crea utenti di esempio
  const demoUsers = [
    {
      id: '1',
      name: 'Marco Bianchi',
      avatar: '👨‍🌾',
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      name: 'Giulia Rossi',
      avatar: '👩‍🌾',
      createdAt: new Date().toISOString()
    }
  ];
  
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(demoUsers));
  
  // Crea alcuni task di esempio
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  
  const demoTasks = [
    {
      id: '1',
      date: today.toISOString().split('T')[0],
      title: 'Controllo irrigazione',
      description: 'Verificare sistema irrigazione campo A',
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema'
    },
    {
      id: '2',
      date: tomorrow.toISOString().split('T')[0],
      title: 'Semina Campo B',
      description: 'Iniziare semina nel campo B settore nord',
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema'
    },
    {
      id: '3',
      date: nextWeek.toISOString().split('T')[0],
      title: 'Manutenzione trattore',
      description: 'Controllo programmato motore e cambio olio',
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema'
    }
  ];
  
  localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(demoTasks));
  
  // Crea inventario di esempio
  const demoInventory = [
    {
      id: '1',
      name: 'Carburante Diesel',
      category: 'carburante',
      unit: 'litri',
      quantity: 450,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '2',
      name: 'Semi Grano',
      category: 'semi',
      unit: 'kg',
      quantity: 35,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '3',
      name: 'Fertilizzante NPK',
      category: 'fertilizzanti',
      unit: 'kg',
      quantity: 800,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '4',
      name: 'Semi Mais',
      category: 'semi',
      unit: 'sacchi',
      quantity: 12,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: '5',
      name: 'Olio Motore',
      category: 'carburante',
      unit: 'litri',
      quantity: 25,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
  
  localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(demoInventory));
  
  // Segna come inizializzato
  localStorage.setItem('agroAxisInitialized', 'true');
  
  console.log('✅ Dati di esempio inizializzati con successo!');
}

// ===== INITIALIZATION =====

/**
 * Inizializza tutte le nuove funzionalità
 */
function initNewFeatures() {
  // Inizializza dati demo solo alla prima esecuzione
  initDemoData();
  
  // Inizializza i sistemi
  initUserSystem();
  initCalendar();
  initInventory();
}

// Avvia le nuove funzionalità quando il DOM è pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNewFeatures);
} else {
  initNewFeatures();
}

/* ================================================================================
   END OF NEW FEATURES - ORIGINAL APP.JS CODE BELOW
   ================================================================================ */

// Beep via WebAudio: il contesto parte al click "Avvia GPS"
let audioCtx = null;
function beep(ms = 1000, freq = 880) {
  try {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.value = 0.05;
    o.start();
    setTimeout(() => { o.stop(); }, ms);
  } catch (e) {}
}

let map, mapReady = false;
let clickListener = null;
let vertexMarkers = [];
let pointSourceId = 'points-source';
let fieldSourceId = 'field-source';
let workSourceId = 'work-source';
let userAccuracySourceId = 'user-accuracy';
let currentPath = [];
let addFromMap = true;

// Ogni punto: { lat, lng, planted: false, key: "lat,lng" }
let lastPoints = [];
const promptedKeys = new Set();
let pendingPointKey = null;

// Proximity Alert: soglia configurabile (metri)
const PROXIMITY_THRESHOLD = 0.5; // metri

// Debounce per evitare sfarfallamento della notifica
let proximityCheckTimeout = null;
let lastProximityCheck = null;
let currentProximityPoint = null;
const PROXIMITY_DEBOUNCE_MS = 500; // ms di debounce

let mode = 'planting';

// ======= POI (Punti di Interesse) =======
let poiMarkers = []; // Array di { marker, data }
let poiPlacementMode = false; // Modalità posizionamento POI attiva
let poiClickListener = null;

// Chiave localStorage per attività e POI
const ACTIVITIES_STORAGE_KEY = 'agroAxisActivities';
const POI_STORAGE_KEY = 'agroAxisPOI';

// GPS (browser + serial)
let gpsManager = null;
let watchId = null;
let followPos = false;
let userMarker = null;

// === NTRIP / Serial writer ===
let wsNtrip = null;        // WebSocket verso il bridge
let lastGgaAt = 0;         // throttle GGA

// Utilità
const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 }).format(n);
const pointKey = (lat, lng) => `${lat.toFixed(6)},${lng.toFixed(6)}`;
const emptyPolygonFeature = () => ({ type: 'FeatureCollection', features: [] });

function mergePlantedState(newArr, oldArr) {
  const oldMap = new Map(oldArr.map(p => [pointKey(p.lat, p.lng), p.planted === true]));
  newArr.forEach(p => {
    const k = pointKey(p.lat, p.lng);
    p.key = k;
    p.planted = oldMap.get(k) || false;
  });
}

// ======= FULLSCREEN =======
function goFullscreen(){
  const el = document.documentElement;
  if (!document.fullscreenElement && el.requestFullscreen) {
    el.requestFullscreen().catch(()=>{});
  }
}
function tryFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement && el.requestFullscreen) {
    el.requestFullscreen().catch(()=>{});
  }
}
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(tryFullscreen, 300);
  const onceGo = () => { tryFullscreen(); document.removeEventListener('click', onceGo); document.removeEventListener('touchstart', onceGo); };
  document.addEventListener('click', onceGo, { once: true });
  document.addEventListener('touchstart', onceGo, { once: true });
});

// ======= UI Notifica di Prossimità =======
function showProximityAlert(pointKey, distance) {
  pendingPointKey = pointKey;
  currentProximityPoint = pointKey;
  
  const pointIndex = lastPoints.findIndex(p => p.key === pointKey);
  const pointNumber = pointIndex >= 0 ? pointIndex + 1 : '?';
  
  $('proximityText').textContent = `Punto ${pointNumber} - Distanza: ${fmt(distance)} m`;
  $('proximityAlert').style.display = 'block';
  
  // Vibrazione e suono
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  beep(200, 880);
}

function hideProximityAlert() {
  pendingPointKey = null;
  currentProximityPoint = null;
  $('proximityAlert').style.display = 'none';
}

// Funzioni legacy per compatibilità
function showConfirm(text, key) {
  showProximityAlert(key, 0);
}
function hideConfirm() {
  hideProximityAlert();
}

// ======= Inizializza mappa =======
function initMap() {
  mapboxgl.accessToken = (typeof CONFIG !== 'undefined' && CONFIG.MAPBOX_TOKEN) ? CONFIG.MAPBOX_TOKEN : '';
  map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/satellite-streets-v12',
    center: [16.588, 38.905], // [lng, lat]
    zoom: 16,
    pitch: 0
  });
  map.addControl(new mapboxgl.NavigationControl());

  map.on('load', () => {
    mapReady = true;
    map.addSource(fieldSourceId, { type: 'geojson', data: emptyPolygonFeature() });
    map.addLayer({
      id: 'field-fill',
      type: 'fill',
      source: fieldSourceId,
      paint: { 'fill-color': '#2b3756', 'fill-opacity': 0.25 }
    });
    map.addLayer({
      id: 'field-line',
      type: 'line',
      source: fieldSourceId,
      paint: { 'line-color': '#3d5afe', 'line-width': 2, 'line-opacity': 0.9 }
    });

    map.addSource(workSourceId, { type: 'geojson', data: emptyPolygonFeature() });
    map.addLayer({
      id: 'work-fill',
      type: 'fill',
      source: workSourceId,
      paint: { 'fill-color': '#365a20', 'fill-opacity': 0.25 }
    });
    map.addLayer({
      id: 'work-line',
      type: 'line',
      source: workSourceId,
      paint: { 'line-color': '#7cd67a', 'line-width': 2, 'line-opacity': 0.9 }
    });

    map.addSource(pointSourceId, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });
    map.addLayer({
      id: 'points-layer',
      type: 'circle',
      source: pointSourceId,
      paint: {
        'circle-radius': [
          'interpolate', ['linear'], ['zoom'],
          14, 3,
          20, 6
        ],
        'circle-color': ['case', ['==', ['get', 'planted'], 1], '#ff6b6b', '#9cc3ff'],
        'circle-stroke-color': '#0b1020',
        'circle-stroke-width': 1
      }
    });

    map.addSource(userAccuracySourceId, { type: 'geojson', data: emptyPolygonFeature() });
    map.addLayer({
      id: 'user-accuracy-fill',
      type: 'fill',
      source: userAccuracySourceId,
      paint: { 'fill-color': '#56d364', 'fill-opacity': 0.1 }
    });
    map.addLayer({
      id: 'user-accuracy-line',
      type: 'line',
      source: userAccuracySourceId,
      paint: { 'line-color': '#56d364', 'line-width': 1, 'line-opacity': 0.4 }
    });

    enableMapClick(true);
    bindUI();
    updateModeUI();

    document.getElementById('maps-warning').style.display = 'none';
  });

  map.on('error', () => {
    document.getElementById('maps-warning').style.display = 'block';
  });
}

function bindUI() {
  $('mode').addEventListener('change', () => { mode = $('mode').value; updateModeUI(); });

  $('btnAddFromMap').addEventListener('click', () => {
    addFromMap = !addFromMap;
    $('btnAddFromMap').innerHTML = addFromMap ? 'Aggiunta da mappa: <b>ATTIVA</b>' : 'Aggiunta da mappa: <b>SPENTA</b>';
    enableMapClick(addFromMap);
  });

  $('btnClear').addEventListener('click', () => {
    clearAll(); setStatus('Pulito. Inserisci nuovi vertici o clicca sulla mappa.');
  });

  $('btnCompute').addEventListener('click', () => {
    // Validazione nome progetto
    const projectName = $('project-name').value.trim();
    if (!projectName) {
      alert('Inserisci un nome per il progetto prima di calcolare.');
      $('project-name').focus();
      return;
    }
    
    parseTextareaIntoPath();
    if (currentPath.length < 3) { setError('Inserisci almeno 3 vertici.'); return; }
    
    // Esegui il calcolo
    if (mode === 'planting') computeAndRenderPlanting(projectName);
    else computeAndRenderFence(projectName);
  });

  $('btnExport').addEventListener('click', () => {
    if (!lastPoints.length) { setError('Nessun punto da esportare. Esegui il calcolo.'); return; }
    exportCSV(lastPoints, mode === 'planting' ? 'punti_piantagione.csv' : 'punti_recinzione.csv');
  });

  $('coords').addEventListener('input', () => {
    parseTextareaIntoPath();
    renderVertices();
  });

  // GPS
  $('btnGPS').addEventListener('click', toggleGPS);
  $('btnFollow').addEventListener('click', () => {
    followPos = !followPos;
    $('btnFollow').textContent = followPos ? 'Segui posizione (ON)' : 'Segui posizione';
  });

  // Notifica di prossimità - nuovi pulsanti
  $('btnProximityConfirm').addEventListener('click', () => {
    if (!pendingPointKey) { hideProximityAlert(); return; }
    const idx = lastPoints.findIndex(p => p.key === pendingPointKey);
    if (idx >= 0) {
      lastPoints[idx].planted = true;
      updatePointSourceFromLastPoints();
      beep(100, 600); // Suono di conferma
    }
    hideProximityAlert();
    // Rimuovi dalla lista dei punti già richiesti per permettere di riprovare se necessario
    promptedKeys.delete(pendingPointKey);
  });
  $('btnProximityCancel').addEventListener('click', () => {
    hideProximityAlert();
    // Rimuovi dalla lista per permettere di riprovare quando si riavvicina
    if (pendingPointKey) {
      promptedKeys.delete(pendingPointKey);
    }
  });

  // Barra conferma legacy (mantenuta per compatibilità)
  $('btnConfirmYes').addEventListener('click', () => {
    if (!pendingPointKey) { hideConfirm(); return; }
    const idx = lastPoints.findIndex(p => p.key === pendingPointKey);
    if (idx >= 0) {
      lastPoints[idx].planted = true;
      updatePointSourceFromLastPoints();
    }
    hideConfirm();
  });
  $('btnConfirmNo').addEventListener('click', hideConfirm);

  // NTRIP buttons
  $('btnNtrip').addEventListener('click', connectNTRIP);
  $('btnNtripDis').addEventListener('click', disconnectNTRIP);
  
  // POI (Punti di Interesse)
  $('btnAddPOI').addEventListener('click', togglePOIPlacementMode);
  
  // Carica POI salvati
  loadPOIFromStorage();
}

function updateModeUI() {
  const planting = mode === 'planting';
  $('plantingParams').classList.toggle('hidden', !planting);
  $('fenceParams').classList.toggle('hidden', planting);

  $('legendWork').style.visibility = planting ? 'visible' : 'hidden';
  $('metricTitle').textContent = planting ? 'Superficie Utile' : 'Perimetro Terreno';
  $('metricTag').textContent   = planting ? 'm²' : 'metri';
  $('metricValue').textContent = '—';
  $('pointCount').textContent = '—';
  setStatus('Modalità: ' + (planting ? 'Piantagione' : 'Recinzione') + '.');
}

function enableMapClick(on) {
  if (!map) return;
  if (clickListener) { map.off('click', clickListener); clickListener = null; }
  if (on) {
    clickListener = (ev) => {
      const { lng, lat } = ev.lngLat;
      currentPath.push({ lat, lng });
      appendToTextarea(lng, lat);
      renderVertices();
    };
    map.on('click', clickListener);
  }
}

function appendToTextarea(lng, lat) {
  const t = $('coords');
  const line = `${lng.toFixed(6)},${lat.toFixed(6)}`;
  t.value = (t.value.trim() ? (t.value.trim() + '\n') : '') + line;
}

function parseTextareaIntoPath() {
  const lines = $('coords').value.split('\n').map(x => x.trim()).filter(Boolean);
  const pts = [];
  for (const line of lines) {
    const parts = line.split(/[,;\s]+/).map(Number);
    if (parts.length >= 2 && isFinite(parts[0]) && isFinite(parts[1])) {
      pts.push({ lat: parts[1], lng: parts[0] });
    }
  }
  currentPath = pts;
}

function clearAll() {
  $('coords').value = '';
  currentPath = [];
  lastPoints = [];
  promptedKeys.clear();
  hideProximityAlert();
  if (proximityCheckTimeout) {
    clearTimeout(proximityCheckTimeout);
    proximityCheckTimeout = null;
  }
  clearMarkers();
  clearPointOverlay();
  setGeoJSON(fieldSourceId, emptyPolygonFeature());
  setGeoJSON(workSourceId, emptyPolygonFeature());
  $('areaTot').textContent = '—';
  $('metricValue').textContent = '—';
  $('pointCount').textContent = '—';
}

function clearMarkers() {
  vertexMarkers.forEach(m => m.remove());
  vertexMarkers = [];
}
function clearPointOverlay() {
  setGeoJSON(pointSourceId, { type: 'FeatureCollection', features: [] });
}

function renderVertices() {
  clearMarkers();
  const poly = pathToPolygonFeature(currentPath);
  setGeoJSON(fieldSourceId, poly || emptyPolygonFeature());
  currentPath.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'vertex-marker';
    el.textContent = String(i + 1);
    el.style.width = '20px';
    el.style.height = '20px';
    el.style.borderRadius = '10px';
    el.style.background = '#9cc3ff';
    el.style.color = '#0b1020';
    el.style.fontSize = '12px';
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    el.style.border = '1px solid #0b1020';
    el.style.pointerEvents = 'none';
    const m = new mapboxgl.Marker(el).setLngLat([p.lng, p.lat]).addTo(map);
    vertexMarkers.push(m);
  });
  if (currentPath.length) {
    const bounds = currentPath.reduce((b, p) => b.extend([p.lng, p.lat]), new mapboxgl.LngLatBounds([currentPath[0].lng, currentPath[0].lat], [currentPath[0].lng, currentPath[0].lat]));
    map.fitBounds(bounds, { padding: 30, maxZoom: 19 });
  }
}

function setStatus(msg) { $('status').textContent = msg; $('status').className = 'tag'; }
function setWarn(msg) { $('status').textContent = msg; $('status').className = 'tag warn'; }
function setError(msg) { $('status').textContent = msg; $('status').className = 'tag err'; }

function setGeoJSON(id, data) {
  if (!map || !mapReady) return;
  const src = map.getSource(id);
  if (src) src.setData(data);
}

function updatePointSourceFromLastPoints() {
  setGeoJSON(pointSourceId, {
    type: 'FeatureCollection',
    features: lastPoints.map(p => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
      properties: { planted: p.planted ? 1 : 0 }
    }))
  });
}

function pathToPolygonFeature(path) {
  if (!path || path.length < 3) return null;
  const ring = path.map(p => [p.lng, p.lat]);
  const first = ring[0], last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push([first[0], first[1]]);
  return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] }, properties: {} };
}

function toTurfPolygon(path) {
  const ring = path.map(p => [p.lng, p.lat]);
  const first = ring[0], last = ring[ring.length - 1];
  if (!first || !last) return null;
  if (first[0] !== last[0] || first[1] !== last[1]) ring.push([first[0], first[1]]);
  return turf.polygon([ring]);
}

// ======= ACTIVITY LOG (localStorage) =======
/**
 * Salva una nuova attività nel localStorage
 * @param {string} nome - Nome del progetto
 * @param {number} punti - Numero di punti calcolati
 * @param {string} tipo - Tipo di calcolo (piantagione/recinzione)
 */
function saveActivity(nome, punti, tipo) {
  try {
    const activities = JSON.parse(localStorage.getItem(ACTIVITIES_STORAGE_KEY) || '[]');
    const newActivity = {
      id: Date.now(),
      data: new Date().toISOString(),
      nome: nome,
      dettagli: `${punti} ${tipo === 'planting' ? 'piante' : 'paletti'}`,
      tipo: tipo
    };
    // Aggiungi in cima (unshift)
    activities.unshift(newActivity);
    // Mantieni max 50 attività per non appesantire localStorage
    if (activities.length > 50) activities.length = 50;
    localStorage.setItem(ACTIVITIES_STORAGE_KEY, JSON.stringify(activities));
  } catch (e) {
    console.error('Errore salvataggio attività:', e);
  }
}

/**
 * Carica e renderizza le attività recenti nella Home
 * Mostra max 5 elementi
 */
function renderRecentActivities() {
  const container = $('recent-activities-list');
  const emptyMsg = $('activities-empty');
  const badge = $('activities-badge');
  
  if (!container) return;
  
  try {
    const activities = JSON.parse(localStorage.getItem(ACTIVITIES_STORAGE_KEY) || '[]');
    
    if (activities.length === 0) {
      container.innerHTML = '';
      if (emptyMsg) emptyMsg.style.display = 'block';
      if (badge) badge.textContent = '—';
      return;
    }
    
    if (emptyMsg) emptyMsg.style.display = 'none';
    
    // Mostra max 5 attività
    const recentActivities = activities.slice(0, 5);
    
    // Aggiorna badge
    if (badge) {
      const today = new Date().toDateString();
      const todayCount = activities.filter(a => new Date(a.data).toDateString() === today).length;
      badge.textContent = todayCount > 0 ? `Oggi: ${todayCount}` : 'Recenti';
    }
    
    // Genera HTML
    container.innerHTML = recentActivities.map(activity => {
      const date = new Date(activity.data);
      const timeAgo = getTimeAgo(date);
      const dotColor = activity.tipo === 'planting' ? '#7c9cff' : '#ffb454';
      
      return `
        <div class="activity-item">
          <div class="activity-dot" style="background:${dotColor}"></div>
          <div>
            <div class="activity-title">${escapeHtml(activity.nome)}</div>
            <div class="activity-time">${activity.dettagli} • ${timeAgo}</div>
          </div>
        </div>
      `;
    }).join('');
    
  } catch (e) {
    console.error('Errore caricamento attività:', e);
    container.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'block';
  }
}

/**
 * Calcola tempo trascorso in formato leggibile
 */
function getTimeAgo(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Adesso';
  if (diffMins < 60) return `${diffMins} min fa`;
  if (diffHours < 24) return `${diffHours} ore fa`;
  if (diffDays === 1) return 'Ieri';
  if (diffDays < 7) return `${diffDays} giorni fa`;
  return date.toLocaleDateString('it-IT');
}

/**
 * Escape HTML per prevenire XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ======= POI (Punti di Interesse) =======
/**
 * Attiva/disattiva la modalità posizionamento POI
 */
function togglePOIPlacementMode() {
  const btn = $('btnAddPOI');
  const info = $('poiInfo');
  const poiName = $('poi-name').value.trim();
  
  if (!poiPlacementMode) {
    // Attiva modalità posizionamento
    if (!poiName) {
      alert('Inserisci un nome per il punto di interesse.');
      $('poi-name').focus();
      return;
    }
    
    poiPlacementMode = true;
    btn.classList.add('active');
    btn.textContent = 'Clicca sulla Mappa...';
    info.textContent = '👆 Clicca sulla mappa per posizionare il POI';
    
    // Disattiva temporaneamente il click per i vertici
    if (addFromMap) {
      enableMapClick(false);
    }
    
    // Aggiungi listener per POI
    poiClickListener = (ev) => {
      const { lng, lat } = ev.lngLat;
      addPOIMarker(lng, lat, poiName, $('poi-type').value);
      
      // Disattiva modalità dopo il posizionamento
      deactivatePOIMode();
    };
    map.on('click', poiClickListener);
    
    // Cambia cursore
    map.getCanvas().style.cursor = 'crosshair';
    
  } else {
    // Disattiva modalità
    deactivatePOIMode();
  }
}

/**
 * Disattiva la modalità posizionamento POI
 */
function deactivatePOIMode() {
  const btn = $('btnAddPOI');
  const info = $('poiInfo');
  
  poiPlacementMode = false;
  btn.classList.remove('active');
  btn.textContent = 'Posiziona Punto sulla Mappa';
  info.textContent = 'POI posizionato! Puoi aggiungerne altri.';
  
  // Rimuovi listener POI
  if (poiClickListener) {
    map.off('click', poiClickListener);
    poiClickListener = null;
  }
  
  // Ripristina cursore
  map.getCanvas().style.cursor = '';
  
  // Riattiva click per vertici se era attivo
  if (addFromMap) {
    enableMapClick(true);
  }
  
  // Pulisci input nome
  $('poi-name').value = '';
}

/**
 * Aggiunge un marker POI sulla mappa
 */
function addPOIMarker(lng, lat, name, type) {
  // Crea elemento marker personalizzato
  const el = document.createElement('div');
  el.className = 'poi-marker';
  el.style.width = '32px';
  el.style.height = '32px';
  el.style.borderRadius = '50%';
  el.style.background = '#a855f7';
  el.style.border = '3px solid #ffffff';
  el.style.boxShadow = '0 2px 8px rgba(168, 85, 247, 0.5)';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.fontSize = '16px';
  el.style.cursor = 'pointer';
  
  // Icona in base al tipo
  const icons = {
    warehouse: '🏭',
    lab: '🔬',
    office: '🏢',
    water: '💧',
    power: '⚡',
    other: '📌'
  };
  el.textContent = icons[type] || '📌';
  
  // Crea popup
  const typeLabels = {
    warehouse: 'Magazzino',
    lab: 'Laboratorio',
    office: 'Ufficio',
    water: 'Punto Acqua',
    power: 'Punto Elettrico',
    other: 'Altro'
  };
  
  const poiId = Date.now();
  const popupHTML = `
    <div class="poi-popup-content">
      <div class="poi-popup-title">${escapeHtml(name)}</div>
      <div class="poi-popup-type">${icons[type]} ${typeLabels[type]}</div>
      <button class="poi-popup-delete" onclick="deletePOI(${poiId})">🗑️ Elimina</button>
    </div>
  `;
  
  const popup = new mapboxgl.Popup({
    offset: 20,
    className: 'poi-popup'
  }).setHTML(popupHTML);
  
  // Crea marker
  const marker = new mapboxgl.Marker(el)
    .setLngLat([lng, lat])
    .setPopup(popup)
    .addTo(map);
  
  // Salva riferimento
  const poiData = {
    id: poiId,
    lng: lng,
    lat: lat,
    name: name,
    type: type
  };
  
  poiMarkers.push({ marker, data: poiData });
  
  // Salva nel localStorage
  savePOIToStorage();
  
  // Feedback
  beep(100, 600);
}

/**
 * Elimina un POI
 */
function deletePOI(poiId) {
  const index = poiMarkers.findIndex(p => p.data.id === poiId);
  if (index >= 0) {
    poiMarkers[index].marker.remove();
    poiMarkers.splice(index, 1);
    savePOIToStorage();
  }
}

// Rendi deletePOI accessibile globalmente per il popup
window.deletePOI = deletePOI;

/**
 * Salva i POI nel localStorage
 */
function savePOIToStorage() {
  try {
    const poiData = poiMarkers.map(p => p.data);
    localStorage.setItem(POI_STORAGE_KEY, JSON.stringify(poiData));
  } catch (e) {
    console.error('Errore salvataggio POI:', e);
  }
}

/**
 * Carica i POI dal localStorage
 */
function loadPOIFromStorage() {
  try {
    const savedPOI = JSON.parse(localStorage.getItem(POI_STORAGE_KEY) || '[]');
    savedPOI.forEach(poi => {
      addPOIMarkerFromStorage(poi);
    });
  } catch (e) {
    console.error('Errore caricamento POI:', e);
  }
}

/**
 * Aggiunge un marker POI dal localStorage (senza salvare di nuovo)
 */
function addPOIMarkerFromStorage(poi) {
  const el = document.createElement('div');
  el.className = 'poi-marker';
  el.style.width = '32px';
  el.style.height = '32px';
  el.style.borderRadius = '50%';
  el.style.background = '#a855f7';
  el.style.border = '3px solid #ffffff';
  el.style.boxShadow = '0 2px 8px rgba(168, 85, 247, 0.5)';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.fontSize = '16px';
  el.style.cursor = 'pointer';
  
  const icons = {
    warehouse: '🏭',
    lab: '🔬',
    office: '🏢',
    water: '💧',
    power: '⚡',
    other: '📌'
  };
  el.textContent = icons[poi.type] || '📌';
  
  const typeLabels = {
    warehouse: 'Magazzino',
    lab: 'Laboratorio',
    office: 'Ufficio',
    water: 'Punto Acqua',
    power: 'Punto Elettrico',
    other: 'Altro'
  };
  
  const popupHTML = `
    <div class="poi-popup-content">
      <div class="poi-popup-title">${escapeHtml(poi.name)}</div>
      <div class="poi-popup-type">${icons[poi.type]} ${typeLabels[poi.type]}</div>
      <button class="poi-popup-delete" onclick="deletePOI(${poi.id})">🗑️ Elimina</button>
    </div>
  `;
  
  const popup = new mapboxgl.Popup({
    offset: 20,
    className: 'poi-popup'
  }).setHTML(popupHTML);
  
  const marker = new mapboxgl.Marker(el)
    .setLngLat([poi.lng, poi.lat])
    .setPopup(popup)
    .addTo(map);
  
  poiMarkers.push({ marker, data: poi });
}

// ---------- PIANTAGIONE ----------
function computeAndRenderPlanting(projectName) {
  try {
    const spacing = Math.max(0.1, Number($('spacing').value));
    const margin = Math.max(0, Number($('margin').value));
    const orientation = $('orientation').value;
    const maxPoints = Math.max(100, Number($('maxPoints').value));

    const poly = toTurfPolygon(currentPath);
    if (!poly) { setError('Poligono non valido.'); return; }

    const areaTot_m2 = turf.area(poly);
    $('areaTot').textContent = `${fmt(areaTot_m2)} m² (${fmt(areaTot_m2/10000)} ha)`;

    let work = margin > 0 ? turf.buffer(poly, -margin, { units: 'meters', steps: 16 }) : poly;
    if (!work || (work.geometry.type !== 'Polygon' && work.geometry.type !== 'MultiPolygon')) {
      setWarn('Margine troppo grande: area utile nulla. Riduci il margine.');
      setGeoJSON(workSourceId, emptyPolygonFeature());
      $('metricValue').textContent = '0';
      $('pointCount').textContent = '0';
      clearPointOverlay();
      return;
    }

    if (work.geometry.type === 'MultiPolygon') {
      let biggest = null, maxA = 0;
      turf.flatten(work).features.forEach(f => {
        const a = turf.area(f);
        if (a > maxA) { maxA = a; biggest = f; }
      });
      work = biggest || turf.polygon([]);
    }

    const areaWork_m2 = turf.area(work);
    $('metricValue').textContent = `${fmt(areaWork_m2)} m²`;

    const centroid = turf.centroid(work);
    let thetaDeg = 0;
    if (orientation === 'edge' && currentPath.length >= 2) {
      const p1 = currentPath[0], p2 = currentPath[1];
      thetaDeg = turf.bearing([p1.lng, p1.lat], [p2.lng, p2.lat]);
    } else {
      thetaDeg = 0;
    }

    const workRot = turf.transformRotate(work, -thetaDeg, { pivot: centroid });

    const bbox = turf.bbox(workRot);
    let grid = turf.pointGrid(bbox, spacing, { units: 'meters' });

    const bboxWidth = turf.distance([bbox[0], bbox[1]], [bbox[2], bbox[1]], {units:'meters'});
    const bboxHeight = turf.distance([bbox[0], bbox[1]], [bbox[0], bbox[3]], {units:'meters'});
    const bboxAreaApprox = bboxWidth * bboxHeight;
    const ballpark = bboxAreaApprox / (spacing*spacing);
    if (ballpark > maxPoints * 2) {
      const factor = Math.sqrt(ballpark / (maxPoints * 1.2));
      const newSpacing = spacing * factor;
      grid = turf.pointGrid(bbox, newSpacing, { units: 'meters' });
      setWarn(`Molti punti: spacing adattato ≈ ${fmt(newSpacing)} m per performance.`);
    } else {
      setStatus('Griglia generata.');
    }

    const inside = turf.pointsWithinPolygon(grid, workRot);
    const ptsBack = turf.transformRotate(inside, thetaDeg, { pivot: centroid });

    renderPolygons(poly, work);
    renderPoints(ptsBack);

    $('pointCount').textContent = fmt(ptsBack.features.length);
    setStatus(`Piantagione completata: ${ptsBack.features.length} punti.`);
    
    // Salva attività nel log
    if (projectName) {
      saveActivity(projectName, ptsBack.features.length, 'planting');
    }
  } catch (e) {
    console.error(e);
    setError('Errore nel calcolo (piantagione). Controlla i dati inseriti.');
  }
}

// ---------- RECINZIONE ----------
function computeAndRenderFence(projectName) {
  try {
    const spacing = Math.max(0.1, Number($('fenceSpacing').value));
    const includeCorners = $('fenceIncludeCorners').value === 'yes';

    const poly = toTurfPolygon(currentPath);
    if (!poly) { setError('Poligono non valido.'); return; }

    const areaTot_m2 = turf.area(poly);
    $('areaTot').textContent = `${fmt(areaTot_m2)} m² (${fmt(areaTot_m2/10000)} ha)`;

    const polyLine = turf.polygonToLine(poly);
    const perim_m = turf.length(polyLine, { units: 'kilometers' }) * 1000;
    $('metricValue').textContent = `${fmt(perim_m)} m`;

    const ring = poly.geometry.coordinates[0];
    let coords = [];
    for (let i = 0; i < ring.length - 1; i++) {
      const A = ring[i], B = ring[i+1];
      const seg = turf.lineString([A, B]);
      const segLen_m = turf.length(seg, { units: 'kilometers' }) * 1000;

      if (i === 0 && includeCorners) coords.push(A);

      for (let d = spacing; d < segLen_m - 1e-6; d += spacing) {
        const p = turf.along(seg, d / 1000, { units: 'kilometers' });
        coords.push(p.geometry.coordinates);
      }

      if (includeCorners && i < ring.length - 2) coords.push(B);
    }

    const pts = turf.featureCollection(coords.map(([lng, lat]) => turf.point([lng, lat])));

    renderPolygons(poly, null);
    renderPoints(pts);

    $('pointCount').textContent = fmt(pts.features.length);
    setStatus(`Recinzione completata: ${pts.features.length} paletti generati.`);
    
    // Salva attività nel log
    if (projectName) {
      saveActivity(projectName, pts.features.length, 'fence');
    }
  } catch (e) {
    console.error(e);
    setError('Errore nel calcolo (recinzione). Controlla i dati inseriti.');
  }
}

function renderPolygons(poly, work) {
  if (!mapReady) return;
  setGeoJSON(fieldSourceId, poly);

  if (work) {
    if (work.geometry.type === 'Polygon') {
      setGeoJSON(workSourceId, work);
    } else if (work.geometry.type === 'MultiPolygon') {
      const biggest = turf.flatten(work).features[0] || emptyPolygonFeature();
      setGeoJSON(workSourceId, biggest);
    }
  } else {
    setGeoJSON(workSourceId, emptyPolygonFeature());
  }

  const bbox = turf.bbox(poly);
  map.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding: 30, maxZoom: 19 });
}

function renderPoints(fcPoints) {
  const fresh = [];
  for (const f of fcPoints.features) {
    const [lng, lat] = f.geometry.coordinates;
    fresh.push({ lat, lng, planted: false, key: pointKey(lat, lng) });
  }
  mergePlantedState(fresh, lastPoints);
  lastPoints = fresh;
  updatePointSourceFromLastPoints();
  promptedKeys.clear();
  hideConfirm();
  $('pointCount').textContent = fmt(lastPoints.length);
}

function exportCSV(points, filename) {
  const header = 'lat,lng,planted\n';
  const rows = points.map(p => `${p.lat},${p.lng},${p.planted ? 1 : 0}`).join('\n');
  const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'punti.csv';
  a.click();
  URL.revokeObjectURL(url);
}

// ---------- GPS: Browser o Serial ----------
function getGpsManager() {
  if (!gpsManager) {
    gpsManager = new GpsManager();
    gpsManager.addEventListener('started', () => {
      $('btnGPS').textContent = 'Ferma GPS';
      $('gpsStatus').textContent = 'GPS: seriale';
      $('btnFollow').disabled = false;
    });
    gpsManager.addEventListener('stopped', () => {
      $('gpsStatus').textContent = 'GPS: inattivo';
      $('btnGPS').textContent = 'Avvia GPS';
      $('btnFollow').disabled = true;
    });
    gpsManager.addEventListener('status', (ev) => { $('gpsStatus').textContent = ev.detail; });
    gpsManager.addEventListener('error', (ev) => {
      setError('GPS errore: ' + (ev.detail || ''));
      stopAllGPS();
    });
    gpsManager.addEventListener('position', (ev) => {
      const { latlng, accuracy, alt, source } = ev.detail || {};
      if (!latlng) return;
      $('gpsStatus').textContent = source === 'ubx' ? 'GPS: seriale (UBX)' : 'GPS: seriale';
      applyPosition(latlng, accuracy, alt);
    });
  }
  return gpsManager;
}

function toggleGPS() {
  const mgr = getGpsManager();
  if (watchId != null || mgr.isRunning()) {
    stopAllGPS();
    return;
  }
  try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
  if (!mgr.supportsSerial()) {
    setError('Web Serial non disponibile. Apri via https:// o http://localhost con Chrome/Edge.');
    return;
  }
  mgr.startSerial().catch(err => {
    if (err && err.name === 'NotFoundError') {
      setWarn('Nessuna porta selezionata. GPS non avviato.');
    } else {
      setError('Errore porta seriale: ' + (err?.message || String(err)));
    }
  });
}

function stopAllGPS(){
  if (watchId != null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
  if (gpsManager) gpsManager.stopSerial();

  followPos = false;
  $('btnFollow').disabled = true;
  $('btnFollow').textContent = 'Segui posizione';
  $('btnGPS').textContent = 'Avvia GPS';
  $('gpsStatus').textContent = 'GPS: inattivo';
  $('gpsInfo').textContent = '—';
  if (userMarker) { userMarker.remove(); userMarker = null; }
  setGeoJSON(userAccuracySourceId, emptyPolygonFeature());
  hideProximityAlert();
  if (proximityCheckTimeout) {
    clearTimeout(proximityCheckTimeout);
    proximityCheckTimeout = null;
  }
}

// ===== Geolocalizzazione browser (se vuoi provarla manualmente) =====
function startBrowserGPS(){
  if (!('geolocation' in navigator)) {
    setError('Geolocalizzazione non supportata dal browser.');
    return;
  }
  $('btnGPS').textContent = 'Ferma GPS';
  $('gpsStatus').textContent = 'GPS: browser';
  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;
      applyPosition({ lat: latitude, lng: longitude }, accuracy || 10);
    },
    (err) => {
      setError('GPS errore: ' + err.message + (location.protocol !== 'https:' ? ' (usa HTTPS per sbloccare la geolocalizzazione)' : ''));
      stopAllGPS();
    },
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 }
  );
  $('btnFollow').disabled = false;
}

// ======== NTRIP: GGA builder e invio al bridge ========
function toNmeaDM(value, isLat) {
  const sign = value >= 0 ? 1 : -1;
  const v = Math.abs(value);
  const deg = Math.floor(v);
  const min = (v - deg) * 60;
  const dd = isLat ? String(deg).padStart(2, '0') : String(deg).padStart(3, '0');
  return { dm: `${dd}${min.toFixed(4).padStart(7,'0')}`, hemi: isLat ? (sign>=0?'N':'S') : (sign>=0?'E':'W') };
}
function nmeaChecksum(sentenceNoDollar) {
  let c = 0; for (let i=0; i<sentenceNoDollar.length; i++) c ^= sentenceNoDollar.charCodeAt(i);
  return c.toString(16).toUpperCase().padStart(2, '0');
}
function buildGGA(lat, lon, alt=0) {
  const t = new Date();
  const hh = String(t.getUTCHours()).padStart(2,'0');
  const mm = String(t.getUTCMinutes()).padStart(2,'0');
  const ss = String(t.getUTCSeconds()).padStart(2,'0');
  const time = `${hh}${mm}${ss}`;
  const la = toNmeaDM(lat, true);
  const lo = toNmeaDM(lon, false);
  const fixQ = 1;      // qualità generica
  const sats = 12;
  const hdop = 1.0;
  const geoid = 0.0;
  const core = `GPGGA,${time},${la.dm},${la.hemi},${lo.dm},${lo.hemi},${fixQ},${sats},${hdop.toFixed(1)},${alt.toFixed(1)},M,${geoid.toFixed(1)},M,,`;
  const cs = nmeaChecksum(core);
  return `$${core}*${cs}`;
}
function sendGGAtoBridge(lat, lng, alt=0) {
  if (!wsNtrip || wsNtrip.readyState !== 1) return;
  const now = Date.now();
  if (now - lastGgaAt < 5000) return; // max 1/5s
  lastGgaAt = now;
  const gga = buildGGA(lat, lng, alt);
  try { wsNtrip.send(JSON.stringify({ type: 'gga', sentence: gga })); } catch(_){}
}

// Applica aggiornamento posizione
function applyPosition(latlng, accuracy, alt = 0){
  if (!userMarker) {
    const el = document.createElement('div');
    el.style.width = '12px';
    el.style.height = '12px';
    el.style.borderRadius = '6px';
    el.style.background = '#56d364';
    el.style.border = '2px solid #0b1020';
    userMarker = new mapboxgl.Marker(el).setLngLat([latlng.lng, latlng.lat]).addTo(map);
  } else {
    userMarker.setLngLat([latlng.lng, latlng.lat]);
  }

  const acc = Math.max(accuracy || 10, 0.5);
  const accPoly = turf.circle([latlng.lng, latlng.lat], acc, { steps: 32, units: 'meters' });
  setGeoJSON(userAccuracySourceId, accPoly);

  // Invio GGA al caster (via bridge) usando alt se disponibile
  const safeAlt = (alt != null && isFinite(alt)) ? alt : 0;
  sendGGAtoBridge(latlng.lat, latlng.lng, safeAlt);

  $('gpsInfo').textContent = `Lat: ${latlng.lat.toFixed(6)}  Lng: ${latlng.lng.toFixed(6)}  ±${Math.round(accuracy || 10)} m`;
  if (followPos) map.easeTo({ center: [latlng.lng, latlng.lat], duration: 500 });

  checkProximity(latlng, accuracy);
}

function checkProximity(latlng, accuracy = 0) {
  if (!lastPoints.length) {
    hideProximityAlert();
    return;
  }

  // Debounce: cancella il timeout precedente
  if (proximityCheckTimeout) {
    clearTimeout(proximityCheckTimeout);
    proximityCheckTimeout = null;
  }

  // Calcola la distanza dal punto più vicino non piantato
  const here = turf.point([latlng.lng, latlng.lat]);
  let nearest = null;
  let nearestDist = Infinity;
  
  for (const p of lastPoints) {
    if (p.planted) continue;
    const d = turf.distance(here, turf.point([p.lng, p.lat]), { units: 'meters' });
    if (d < nearestDist) {
      nearestDist = d;
      nearest = p;
    }
  }

  // Se non c'è un punto vicino o è troppo lontano, nascondi la notifica
  if (!nearest || nearestDist > PROXIMITY_THRESHOLD) {
    // Debounce: aspetta prima di nascondere per evitare sfarfallamento
    proximityCheckTimeout = setTimeout(() => {
      // Verifica di nuovo la distanza prima di nascondere
      const hereNow = turf.point([latlng.lng, latlng.lat]);
      let stillNear = false;
      for (const p of lastPoints) {
        if (p.planted || p.key !== currentProximityPoint) continue;
        const d = turf.distance(hereNow, turf.point([p.lng, p.lat]), { units: 'meters' });
        if (d <= PROXIMITY_THRESHOLD) {
          stillNear = true;
          break;
        }
      }
      if (!stillNear && currentProximityPoint) {
        hideProximityAlert();
        promptedKeys.delete(currentProximityPoint);
      }
      proximityCheckTimeout = null;
    }, PROXIMITY_DEBOUNCE_MS);
    return;
  }

  // Se siamo già dentro la soglia e abbiamo già mostrato la notifica per questo punto, non fare nulla
  if (currentProximityPoint === nearest.key) {
    return; // Notifica già visibile per questo punto
  }

  // Se abbiamo già richiesto conferma per questo punto, non mostrare di nuovo
  if (promptedKeys.has(nearest.key)) {
    return;
  }

  // Debounce: aspetta prima di mostrare per evitare sfarfallamento
  proximityCheckTimeout = setTimeout(() => {
    // Verifica di nuovo che siamo ancora vicini
    const hereNow = turf.point([latlng.lng, latlng.lat]);
    const dNow = turf.distance(hereNow, turf.point([nearest.lng, nearest.lat]), { units: 'meters' });
    
    if (dNow <= PROXIMITY_THRESHOLD && !nearest.planted && !promptedKeys.has(nearest.key)) {
      promptedKeys.add(nearest.key);
      showProximityAlert(nearest.key, dNow);
    }
    proximityCheckTimeout = null;
  }, PROXIMITY_DEBOUNCE_MS);
}

// ======== NTRIP: connessione al bridge e inoltro RTCM → seriale ========
function connectNTRIP() {
  const mgr = getGpsManager();
  const bridgeURL = $('ntripBridge').value.trim() || 'ws://localhost:8081';  
  const host = $('ntripHost').value.trim();
  const port = Number($('ntripPort').value) || 2101;
  const mount = $('ntripMount').value.trim();
  const user = $('ntripUser').value;
  const pass = $('ntripPass').value;
  const ssl  = $('ntripSSL').value === 'yes';

  if (!host || !mount) { $('ntripInfo').textContent = 'Compila host e mountpoint.'; return; }
  if (!mgr.hasSerialWriter()) { $('ntripInfo').textContent = 'Avvia prima il GPS seriale (porta) per ricevere RTCM.'; return; }

  wsNtrip = new WebSocket(bridgeURL);
  wsNtrip.binaryType = 'arraybuffer';

  wsNtrip.onopen = () => {
    $('ntripInfo').textContent = 'Bridge connesso: contatto il caster…';
    $('btnNtrip').disabled = true; $('btnNtripDis').disabled = false;
    wsNtrip.send(JSON.stringify({ type:'connect', host, port, mountpoint:mount, user, password:pass, ssl }));
  };
  wsNtrip.onmessage = (ev) => {
    if (ev.data instanceof ArrayBuffer) {
      // Bytes RTCM → modulo GNSS
      const bytes = new Uint8Array(ev.data);
      if (mgr.hasSerialWriter()) mgr.sendBytes(bytes).catch(()=>{});
    } else {
      try {
        const obj = JSON.parse(ev.data);
        if (obj.type === 'status') $('ntripInfo').textContent = `NTRIP: ${obj.message}`;
        if (obj.type === 'error')  $('ntripInfo').textContent = `NTRIP ERRORE: ${obj.message}`;
      } catch(_){}
    }
  };
  wsNtrip.onclose = (event) => {
    console.log('NTRIP WebSocket closed:', event.code, event.reason);
    $('ntripInfo').textContent = `NTRIP disconnesso${event.code !== 1000 ? ' (codice: ' + event.code + ')' : ''}`;
    $('btnNtrip').disabled = false; $('btnNtripDis').disabled = true;
  };
  wsNtrip.onerror = (err) => { 
    console.error('NTRIP WebSocket error:', err);
    $('ntripInfo').textContent = 'Errore WebSocket bridge. Verifica che il server sia in esecuzione.';
  };
}

function disconnectNTRIP() {
  if (wsNtrip && wsNtrip.readyState <= 1) {
    try { wsNtrip.send(JSON.stringify({ type:'disconnect' })); } catch(_){}
    try { wsNtrip.close(); } catch(_){}
  }
  wsNtrip = null;
  $('btnNtrip').disabled = false; $('btnNtripDis').disabled = true;
}

document.addEventListener('DOMContentLoaded', initMap);
