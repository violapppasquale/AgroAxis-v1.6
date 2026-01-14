# 🚜 AgroAxis - Nuove Funzionalità Implementate

## 📋 Indice
1. [Sistema Multi-Utente](#1-sistema-multi-utente-stile-netflix)
2. [Calendario Attività & Task](#2-calendario-attività--task)
3. [Gestione Magazzino/Scorte](#3-gestione-magazzinoscorete)
4. [Persistenza Dati](#persistenza-dati)
5. [Dati di Esempio](#dati-di-esempio)

---

## 1. Sistema Multi-Utente (Stile Netflix)

### 🎯 Funzionalità
All'avvio dell'applicazione, viene mostrata una schermata di selezione operatore in stile Netflix.

### 📌 Come Usare

#### **Primo Avvio**
1. All'apertura dell'app, vedrai la schermata "Chi sta lavorando oggi?"
2. Sono già presenti 2 utenti di esempio:
   - 👨‍🌾 Marco Bianchi
   - 👩‍🌾 Giulia Rossi
3. **Clicca su un utente** per entrare nella dashboard

#### **Aggiungere un Nuovo Operatore**
1. Clicca sul pulsante **"+ Aggiungi Operatore"**
2. Inserisci il nome dell'operatore (max 30 caratteri)
3. Scegli un avatar dalla griglia (12 avatar disponibili)
4. Clicca **"Crea Operatore"**

#### **Eliminare un Operatore**
1. Passa il mouse sopra la card dell'utente
2. Clicca sul pulsante **"×"** in alto a destra
3. Conferma l'eliminazione

### 💾 Persistenza
- Gli utenti sono salvati in `localStorage` con chiave: `agroAxisUsers`
- L'utente attivo è salvato in: `agroAxisActiveUser`
- Al riavvio, se c'è un utente attivo, la dashboard si apre direttamente
- Per tornare alla schermata di selezione, implementare un pulsante logout (opzionale)

---

## 2. Calendario Attività & Task

### 🎯 Funzionalità
Calendario dinamico che mostra il mese corrente reale con possibilità di aggiungere e gestire attività giornaliere.

### 📌 Come Usare

#### **Visualizzare il Calendario**
1. Vai alla sezione **"Attività"** dalla sidebar
2. Il calendario mostra il mese corrente
3. **Legenda visiva**:
   - 🔵 **Bordo blu** = Giorno corrente (oggi)
   - 🟢 **Pallino verde sotto** = Giorno con attività programmate

#### **Navigare tra i Mesi**
- Usa le **frecce ← →** per spostarti tra i mesi
- Il titolo mostra il mese e l'anno corrente

#### **Aggiungere un'Attività**
1. **Clicca su un giorno** del calendario
2. Si apre il modale "Attività del Giorno"
3. Clicca su **"Aggiungi Attività"**
4. Compila:
   - **Titolo** (obbligatorio, max 50 caratteri)
   - **Descrizione** (opzionale)
5. Clicca **"Salva Attività"**

#### **Visualizzare Attività di un Giorno**
1. Clicca su un giorno che ha il pallino verde
2. Vedrai tutte le attività programmate per quel giorno
3. Ogni task mostra:
   - Titolo in grassetto
   - Descrizione (se presente)
   - Pulsante **"×"** per eliminare

#### **Eliminare un'Attività**
1. Apri il giorno con le attività
2. Clicca sul pulsante **"×"** accanto al task
3. Conferma l'eliminazione

### 💾 Persistenza
- Tasks salvati in `localStorage` con chiave: `agroAxisTasks`
- Struttura: `{ id, date, title, description, createdAt, createdBy }`
- Le task sono associate alla data nel formato: `YYYY-MM-DD`

### 📊 Dati di Esempio
Alla prima esecuzione vengono create 3 task:
- **Oggi**: Controllo irrigazione
- **Domani**: Semina Campo B
- **Fra 7 giorni**: Manutenzione trattore

---

## 3. Gestione Magazzino/Scorte

### 🎯 Funzionalità
Sistema completo CRUD (Create, Read, Update, Delete) per gestire l'inventario di prodotti agricoli.

### 📌 Come Usare

#### **Visualizzare l'Inventario**
1. Vai alla sezione **"Scorte"** dalla sidebar
2. Vedrai una tabella con tutti i prodotti
3. Colonne mostrate:
   - **Articolo** (con emoji categoria)
   - **Categoria**
   - **Quantità** (in grassetto)
   - **Unità di Misura**
   - **Stato** (badge colorato)
   - **Azioni** (controlli quantità + modifica + elimina)

#### **Aggiungere un Prodotto**
1. Clicca sul pulsante **"+ Aggiungi Articolo"** in alto a destra
2. Compila il form:
   - **Nome Prodotto** (obbligatorio, max 50 caratteri)
   - **Categoria**: Carburante ⛽, Semi 🌾, Fertilizzanti 💧, Attrezzi 🔧, Altro 📦
   - **Unità di Misura**: kg, Litri, Pezzi, Sacchi, m³
   - **Quantità**: numero decimale (min 0)
3. Clicca **"Salva"**

#### **Modificare la Quantità (Quick Actions)**
Ogni prodotto ha controlli rapidi per regolare la quantità:
- **Pulsanti "-"**: Rimuovi 1 o 10 unità
- **Pulsanti "+"**: Aggiungi 1 o 10 unità
- La quantità non può scendere sotto 0

#### **Modificare un Prodotto**
1. Clicca sul pulsante **"✏️ Modifica"**
2. Il modale si apre con i dati pre-compilati
3. Modifica i campi desiderati
4. Clicca **"Salva"**

#### **Eliminare un Prodotto**
1. Clicca sul pulsante **"🗑️ Elimina"**
2. Conferma l'eliminazione

### 📊 Stati Automatici
Il sistema calcola automaticamente lo stato basandosi sulla quantità:
- 🟢 **Buono**: Quantità > 50
- 🟡 **Basso**: Quantità > 0 e ≤ 50
- 🔴 **Esaurito**: Quantità = 0

### 💾 Persistenza
- Inventario salvato in `localStorage` con chiave: `agroAxisInventory`
- Struttura: `{ id, name, category, unit, quantity, createdAt, updatedAt }`

### 📊 Dati di Esempio
Alla prima esecuzione vengono creati 5 prodotti:
- Carburante Diesel: 450 litri (Buono)
- Semi Grano: 35 kg (Basso)
- Fertilizzante NPK: 800 kg (Buono)
- Semi Mais: 12 sacchi (Basso)
- Olio Motore: 25 litri (Basso)

---

## Persistenza Dati

### 🗄️ LocalStorage Keys

Tutte le funzionalità utilizzano `localStorage` per la persistenza lato client:

| Feature | Storage Key | Descrizione |
|---------|------------|-------------|
| **Utenti** | `agroAxisUsers` | Array di utenti con id, name, avatar |
| **Utente Attivo** | `agroAxisActiveUser` | Oggetto dell'utente correntemente loggato |
| **Tasks** | `agroAxisTasks` | Array di attività con date associate |
| **Inventario** | `agroAxisInventory` | Array di prodotti in magazzino |
| **Inizializzazione** | `agroAxisInitialized` | Flag per dati di esempio (boolean) |

### 🔄 Reset Dati

Per resettare TUTTI i dati e ricominciare da zero:

```javascript
// Apri la Console del Browser (F12) e digita:
localStorage.clear();
location.reload();
```

Per resettare solo UNA funzionalità:

```javascript
// Resetta utenti
localStorage.removeItem('agroAxisUsers');
localStorage.removeItem('agroAxisActiveUser');

// Resetta tasks
localStorage.removeItem('agroAxisTasks');

// Resetta inventario
localStorage.removeItem('agroAxisInventory');

// Poi ricarica
location.reload();
```

---

## Dati di Esempio

### ✅ Inizializzazione Automatica

Al **primo avvio** dell'applicazione:
1. Il sistema rileva che non ci sono dati
2. Crea automaticamente:
   - 2 utenti operatori di esempio
   - 3 task di esempio (oggi, domani, settimana prossima)
   - 5 prodotti di esempio in magazzino
3. Salva un flag `agroAxisInitialized = true`

### 🔁 Forzare Re-Inizializzazione

Se vuoi **ricreare i dati di esempio**:

```javascript
// Console del browser:
localStorage.removeItem('agroAxisInitialized');
location.reload();
```

---

## 🎨 Design e Temi

### Compatibilità con Sun Mode
Tutte le nuove funzionalità sono completamente compatibili con il **Sun Mode** (tema ad alto contrasto):
- I modali si adattano automaticamente
- I colori rispettano le variabili CSS del tema attivo
- L'overlay utenti è pienamente visibile in entrambi i temi

### Responsive Design
- ✅ Ottimizzato per desktop, tablet e mobile
- ✅ Modali scrollabili per contenuti lunghi
- ✅ Grid responsive per utenti e avatar

---

## 🔒 Note Tecniche

### NON Modificato
Come richiesto, la seguente logica **NON è stata toccata**:
- ✅ Funzioni GPS (`connectToGPS`, `parseNMEA`, `applyPosition`)
- ✅ Logica NTRIP (`connectNTRIP`, `disconnectNTRIP`, WebSocket)
- ✅ Gestione Canvas e Mappa Mapbox
- ✅ Sistema POI (Punti di Interesse)
- ✅ Calcolo piantagione e recinzione
- ✅ Export CSV

### Modularità
Tutto il codice delle nuove funzionalità è stato aggiunto:
- **All'inizio di `app.js`** (prima del codice esistente)
- Con commenti chiari di separazione
- Usando prefissi consistenti per variabili e funzioni
- Zero conflitti con codice esistente

### Naming Conventions
- **Funzioni**: camelCase (es. `initUserSystem()`)
- **Costanti**: UPPER_SNAKE_CASE (es. `USERS_STORAGE_KEY`)
- **Variabili globali**: camelCase (es. `activeUser`)

---

## 🚀 Testing

### Test Rapido delle Funzionalità

#### 1️⃣ **Sistema Multi-Utente**
1. Apri l'app → Vedi schermata selezione
2. Clicca su "Marco Bianchi" → Entra in dashboard
3. Ricarica → Dashboard si apre automaticamente
4. Console: `localStorage.removeItem('agroAxisActiveUser'); location.reload();` → Torna a selezione

#### 2️⃣ **Calendario & Task**
1. Vai su "Attività"
2. Verifica che oggi abbia un pallino verde (task demo)
3. Clicca su oggi → Vedi "Controllo irrigazione"
4. Aggiungi nuova task → Verifica apparizione
5. Cambia mese con frecce → Verifica navigazione

#### 3️⃣ **Magazzino**
1. Vai su "Scorte"
2. Vedi 5 prodotti di esempio
3. Usa pulsanti +/- su "Semi Grano" → Quantità cambia
4. Clicca "Modifica" su un prodotto → Cambia nome → Salva
5. Aggiungi nuovo prodotto → Verifica inserimento
6. Elimina un prodotto → Verifica rimozione

---

## 📞 Supporto

Per problemi o domande sulle nuove funzionalità:
1. Verifica la console browser per errori (F12)
2. Controlla che `localStorage` sia abilitato
3. Prova a resettare i dati come indicato sopra
4. Verifica compatibilità browser (Chrome, Edge, Firefox moderni)

---

**Versione**: 1.6.0  
**Data Implementazione**: Dicembre 2024  
**Autore**: Senior Full Stack Developer  
**Compatibilità**: Chrome 90+, Firefox 88+, Edge 90+, Safari 14+

