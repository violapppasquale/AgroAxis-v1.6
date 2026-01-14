# 📱 Sidebar a Scomparsa - Guida Utente

## 🎯 Panoramica

La sidebar è stata trasformata in un **menu a scomparsa** che può essere aperto e chiuso con un semplice click, permettendo di utilizzare l'intera applicazione a **schermo intero** senza distrazioni.

---

## 🔘 Pulsante Toggle

### Posizione
Il pulsante di apertura/chiusura si trova in **alto a sinistra** dello schermo:

- **Icona quando chiuso**: ☰ (hamburger menu - 3 linee)
- **Icona quando aperto**: ✕ (croce)
- **Dimensioni**: 48×48 px (44×44 px su mobile)

### Comportamento
Il pulsante si muove automaticamente:
- **Sidebar chiusa**: Pulsante in alto a sinistra (20px dal bordo)
- **Sidebar aperta**: Pulsante si sposta a destra (300px) per rimanere visibile

---

## 🎮 Come Usare

### Aprire il Menu
1. **Click sul pulsante ☰** (hamburger)
2. La sidebar scorre da sinistra verso destra
3. Un overlay scuro copre il contenuto principale

### Chiudere il Menu
Hai **3 modi** per chiudere:
1. **Click sul pulsante ✕** (nell'angolo del pulsante)
2. **Click sull'overlay scuro** (area fuori dalla sidebar)
3. **Navigazione automatica su mobile** (click su una voce menu)

---

## 📐 Comportamento Responsive

### 🖥️ **Desktop (> 1024px)**
- **Default**: Sidebar **APERTA** al primo avvio
- Il contenuto principale si adatta (margine 280px a sinistra)
- Puoi chiuderla per lavorare a schermo intero

### 📱 **Tablet (900px - 1024px)**
- **Default**: Sidebar **CHIUSA** al primo avvio
- Quando aperta, overlay copre il contenuto
- Il contenuto principale non si sposta

### 📱 **Mobile (< 900px)**
- **Default**: Sidebar **CHIUSA** sempre
- Apertura in modalità overlay full
- Si chiude automaticamente dopo la navigazione
- Pulsante toggle si sposta nell'angolo destro quando aperta

---

## 💾 Persistenza

### Stato Salvato
Lo stato della sidebar (aperta/chiusa) viene **salvato automaticamente** in `localStorage`:

```javascript
localStorage.getItem('sidebarOpen') 
// 'true' o 'false'
```

### Al Riavvio
- **Desktop**: Si apre nello stato salvato (default: aperta)
- **Mobile**: Sempre chiusa (per ottimizzare spazio)

---

## 🎨 Effetti Visivi

### Animazioni
- **Transizione**: 250ms ease (fluida e naturale)
- **Overlay**: Fade in/out con blur
- **Pulsante**: Hover scale 1.05, cambio colore verde

### Ombre
- **Sidebar**: Box-shadow xl per profondità
- **Pulsante**: Shadow md, aumenta a lg on hover
- **Overlay**: Backdrop blur 4px per effetto professionale

### Colori
#### Dark Mode (default)
- **Pulsante**: Sfondo carta, bordo grigio
- **Hover**: Verde primario (#4CAF50)
- **Overlay**: Nero 50% con blur

#### Sun Mode (alto contrasto)
- **Pulsante**: Bianco con bordo verde
- **Hover**: Verde primario con shadow più marcato
- **Overlay**: Nero 50% con blur

---

## ⌨️ Scorciatoie Keyboard (Opzionale)

Se vuoi aggiungere supporto tastiera, puoi implementare:

```javascript
// Esempio: Premi 'M' per toggle menu
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' && !e.ctrlKey && !e.altKey) {
    toggleSidebar();
  }
});

// ESC per chiudere
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeSidebar();
  }
});
```

---

## 🔧 Funzioni JavaScript

### Funzioni Principali

```javascript
// Apri/Chiudi toggle
toggleSidebar()

// Apri forzato
openSidebar()

// Chiudi forzato
closeSidebar()

// Inizializzazione (automatica al load)
initSidebar()
```

### Logica di Navigazione

```javascript
// Navigazione con auto-chiusura su mobile
handleNavClick('home')
handleNavClick('overview')
handleNavClick('attivita')
// etc...
```

---

## 📊 Vantaggi

### ✅ User Experience
- **Più spazio** per il contenuto principale
- **Fullscreen reale** per operazioni di campo
- **Flessibilità** desktop vs mobile
- **Intuitivo** - comportamento standard UI/UX

### ✅ Performance
- **Lightweight** - nessuna libreria esterna
- **CSS puro** per animazioni (GPU-accelerated)
- **localStorage** per persistenza immediata
- **Nessun lag** nelle transizioni

### ✅ Accessibilità
- **Overlay scuro** - chiarisce focus visivo
- **Pulsante grande** - facile da cliccare (48×48)
- **Contrasto alto** in Sun Mode
- **Touch-friendly** su tablet/mobile

---

## 🎯 Use Cases

### 1️⃣ **Lavoro sul Campo (Mobile)**
```
Scenario: Operatore in campo con tablet
✓ Sidebar chiusa di default
✓ Pulsante grande e visibile
✓ Navigazione rapida quando serve
✓ Massimo spazio per mappa GPS
```

### 2️⃣ **Ufficio (Desktop)**
```
Scenario: Pianificazione indoor
✓ Sidebar aperta per navigazione frequente
✓ Chiudibile per focus su dati/grafici
✓ Stato salvato per prossima sessione
```

### 3️⃣ **Presentazione (Fullscreen)**
```
Scenario: Demo o training
✓ Chiudi sidebar per schermo pulito
✓ F11 per fullscreen browser
✓ Focus totale sul contenuto
```

---

## 🔍 Debug & Testing

### Testare Stati

```javascript
// Console browser (F12)

// Forza apertura
document.body.classList.add('sidebar-open');

// Forza chiusura
document.body.classList.remove('sidebar-open');

// Controlla stato
console.log(document.body.classList.contains('sidebar-open'));

// Reset localStorage
localStorage.removeItem('sidebarOpen');
location.reload();
```

### Testare Responsive

```javascript
// Chrome DevTools
// F12 → Toggle device toolbar (Ctrl+Shift+M)
// Testa varie dimensioni:
// - iPhone 12 (390px)
// - iPad (768px)
// - Desktop (1920px)
```

---

## 🎨 Personalizzazione

### Cambiare Velocità Animazione

```css
/* In style.css */
.sidebar,
.sidebar-toggle,
.sidebar-overlay {
  transition: all 0.3s ease; /* Cambia 0.3s a piacere */
}
```

### Cambiare Larghezza Sidebar

```css
.sidebar {
  width: 280px; /* Cambia valore */
}

.sidebar-open .main {
  margin-left: 280px; /* Deve combaciare */
}
```

### Cambiare Colore Overlay

```css
.sidebar-overlay {
  background: rgba(0, 0, 0, 0.5); /* Opacità 0-1 */
  backdrop-filter: blur(4px); /* Blur 0-10px */
}
```

---

## ⚠️ Note Tecniche

### Compatibilità
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ iOS Safari 14+
- ✅ Android Chrome 90+

### Limitazioni
- Backdrop-filter potrebbe non funzionare su browser molto vecchi
- Su iOS < 14, l'overlay avrà colore solido senza blur

### Performance
- Animazioni CSS usano GPU (transform, opacity)
- Nessun reflow/repaint pesante
- LocalStorage sincrono (< 1ms)

---

## 📱 Integrazione con Existing Features

### Compatibile con:
✅ Sistema Multi-Utente
✅ Calendario Tasks
✅ Gestione Inventario
✅ Mappa Mapbox
✅ GPS Manager
✅ NTRIP
✅ POI (Punti di Interesse)
✅ Sun Mode / Dark Mode

### Zero Conflitti
La sidebar a scomparsa **non interferisce** con:
- GPS tracking
- WebSocket NTRIP
- Canvas rendering
- Modali esistenti
- Overlay utenti

---

## 🚀 Tips & Tricks

### Per Operatori
1. **Mobile**: Tieni sidebar chiusa, apri solo per navigare
2. **Desktop**: Lascia aperta durante pianificazione
3. **Campo**: Chiudi per massimizzare visibilità mappa

### Per Sviluppatori
1. Usa `handleNavClick()` per nuove voci menu
2. Aggiungi classi `.sidebar-open` per styling condizionale
3. Test su mobile reale, non solo emulatore

---

## 📞 Supporto

### Problemi Comuni

**Q: La sidebar non si apre**
```javascript
A: Controlla console per errori JS
   Verifica che initSidebar() sia chiamato
```

**Q: Overlay non copre tutta la pagina**
```css
A: Assicurati che body/html abbiano height: 100%
```

**Q: Animazione scattosa**
```css
A: Usa will-change: transform su .sidebar
   Riduci complessità del DOM
```

---

**Versione**: 1.6.1  
**Feature**: Collapsible Sidebar  
**Data**: Dicembre 2024  
**Testato**: ✅ Desktop, Tablet, Mobile

