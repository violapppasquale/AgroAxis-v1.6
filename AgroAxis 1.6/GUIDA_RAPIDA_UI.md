# 🚜 AgroAxis - Guida Rapida Interfaccia

## 🎨 Nuova Interfaccia Moderna

L'interfaccia di AgroAxis è stata completamente ridisegnata per offrire un'esperienza ottimale su tablet e dispositivi touch, tipici dei sistemi di guida agricola.

---

## 🌗 Modalità Visibilità

### Dark Mode (Predefinita)
- Perfetta per uso interno o con illuminazione normale
- Colori scuri rilassanti per gli occhi
- Attiva di default

### ☀️ Sun Mode (Alta Visibilità)
- Ottimizzata per uso all'aperto sotto il sole
- Contrasto massimo (bianco/nero)
- Bordi più spessi e colori più scuri
- Attivabile da: **Impostazioni** → **Visibilità** → Toggle "Sun Mode"

**Come attivare Sun Mode:**
1. Clicca su **Impostazioni** nella sidebar
2. Trova la card "Visibilità"
3. Attiva il toggle "Sun Mode (Alta Visibilità)"
4. La modalità si salva automaticamente

---

## 🧭 Navigazione

### Sidebar Sinistra
La barra laterale contiene 7 sezioni principali:

1. **🏠 Home** - Dashboard generale con stato sistema, attività recenti, scorte
2. **📍 Mappa** - Interfaccia principale per pianificazione terreni e GPS
3. **📅 Attività** - Calendario operazioni agricole
4. **📦 Scorte** - Gestione inventario e rifornimenti
5. **📊 Business** - Analisi e report finanziari
6. **⭐ Axis AI** - Intelligenza artificiale (in sviluppo)
7. **⚙️ Impostazioni** - Configurazione sistema

**Navigazione Rapida:**
- Clicca sull'icona o nome per cambiare sezione
- La sezione attiva è evidenziata in verde
- Su schermi piccoli, la sidebar si riduce mostrando solo le icone

---

## 🏠 Tab Home - Dashboard

### Widget Sistema Operativo
Mostra lo stato in tempo reale di:
- GPS
- Rete
- NTRIP
- Mappa

### Widget Attività Recente
Visualizza le ultime 5 operazioni completate:
- Nome progetto
- Numero di piante/paletti
- Tempo trascorso

### Widget Scorte
Barre di progresso animate per:
- Carburante
- Semi
- Fertilizzante

### Widget Notifiche
Avvisi importanti su:
- Manutenzione programmata
- Aggiornamenti disponibili
- Problemi rilevati

### Widget Meteo
Condizioni meteo correnti (placeholder - da collegare a API meteo)

### Azioni Rapide
Bottoni per accesso veloce a:
- Apri Mappa
- Avvia GPS
- Schermo Intero

---

## 📍 Tab Mappa - Interfaccia Principale

### Layout Split-Screen
- **Sinistra**: Mappa Mapbox satellitare
- **Destra**: Pannello controlli (420px, collassabile)

### Pannello Controlli

#### 1. Modalità Operativa
Scegli tra:
- **🌱 Piantagione** - Genera griglia punti per piantumazione
- **🚧 Recinzione** - Genera punti perimetrali per recinzione

#### 2. Definizione Terreno
**Metodo 1: Clicca sulla Mappa**
- Bottone "Mappa: ATTIVA" verde → clicca sulla mappa per aggiungere vertici
- Minimo 3 punti per definire il poligono

**Metodo 2: Inserisci Coordinate**
- Formato: `longitudine,latitudine` (uno per riga)
- Esempio:
  ```
  16.58672,38.90550
  16.58902,38.90521
  16.58846,38.90394
  ```

#### 3. Parametri Piantagione
- **Distanza piante**: Spacing tra punti (metri)
- **Margine**: Distanza dal bordo (metri)
- **Orientamento**: Allinea al primo lato o Nord-Sud
- **Max punti**: Limite punti per performance

#### 4. Parametri Recinzione
- **Distanza paletti**: Spacing lungo il perimetro (metri)
- **Opzioni**: Includi angoli o solo equidistanti

#### 5. Nome Progetto
**IMPORTANTE**: Inserisci sempre un nome prima di calcolare
- Esempio: "Lotto Nord", "Campo A", "Vigneto Sud"
- Usato per salvare l'attività

#### 6. Azioni Principali
- **Calcola & Disegna** - Genera i punti e visualizza sulla mappa
- **Esporta CSV** - Scarica file con coordinate (lat, lng, planted)
- **Pulisci** - Reset completo

#### 7. GPS
- **Avvia GPS** - Connette dispositivo GPS seriale (Web Serial API)
- **Segui** - Centra mappa su posizione corrente
- Info: Mostra coordinate e precisione in tempo reale

#### 8. NTRIP (Correzione Differenziale)
Configurazione per RTK ad alta precisione:
- **Bridge WebSocket**: Server bridge locale (default: ws://localhost:8081)
- **Caster host**: Server NTRIP (es. rtk2go.com)
- **Porta**: Porta NTRIP (default: 2101)
- **Mountpoint**: ID stazione NTRIP
- **Username/Password**: Credenziali NTRIP
- **SSL**: Usa connessione sicura

**Workflow NTRIP:**
1. Avvia GPS seriale
2. Configura parametri NTRIP
3. Clicca "Connetti"
4. Dati RTK vengono inviati al modulo GPS automaticamente

#### 9. POI (Punti di Interesse)
Aggiungi marker per strutture importanti:
- **Nome**: Es. "Magazzino", "Laboratorio 1"
- **Tipo**: Scegli icona (🏭 🔬 🏢 💧 ⚡ 📌)
- **Posizionamento**: Clicca bottone → clicca sulla mappa
- **Eliminazione**: Clicca marker → bottone "Elimina" nel popup

#### 10. Legenda Mappa
Colori utilizzati:
- 🔵 **Blu**: Terreno (bordo)
- 🟢 **Verde**: Area utile (dopo margine)
- 🔵 **Azzurro**: Punti piantagione
- 🟢 **Verde**: GPS attivo
- 🔴 **Rosso**: Punti già piantati
- 🟣 **Viola**: POI

#### 11. Statistiche
Card riepilogative:
- **Superficie Terreno**: Area totale poligono
- **Superficie Utile**: Area dopo margine (o Perimetro per recinzione)
- **Punti Totali**: Numero punti generati
- **Stato Operazione**: Messaggi sistema

---

## 🎯 Alert di Prossimità

### Come Funziona
Quando sei in movimento con GPS attivo e ti avvicini a un punto di piantagione:

1. **Alert Appare** (distanza < 0.5m)
   - Grande icona 🎯 animata
   - "Punto Rilevato!"
   - Numero punto e distanza
   - Vibrazione + suono (se supportato)

2. **Due Opzioni:**
   - ✅ **Conferma Piantato** - Segna punto come completato (rosso)
   - ❌ **Ignora** - Chiudi avviso e continua

3. **Feedback Visivo**
   - Punto diventa rosso sulla mappa
   - Suono di conferma
   - Alert scompare

### Personalizzazione Soglia
Vai in **Impostazioni** → **GPS e Precisione** → "Soglia prossimità"
- Default: 0.5 metri
- Range: 0.1 - 5.0 metri

---

## 📊 Tab Business

### Grafici Disponibili
1. **Vendite Mensili** - Trend temporale con gradiente
2. **Prezzi di Mercato** - Barre comparative per prodotti

### Azioni
- **Esporta Report** - Scarica analisi in CSV/PDF
- **Selector Periodo** - Filtra 6 mesi / 1 anno

---

## ⚙️ Impostazioni

### Visibilità
- Toggle Sun Mode

### Generale
- Lingua (Italiano, English, Español)
- Fuso orario
- Unità di misura (Metrico/Imperiale)

### Notifiche
- Email notifications
- Push notifications
- Suoni feedback

### GPS e Precisione
- Soglia prossimità
- Auto-conferma

---

## 🎹 Scorciatoie Tastiera

- **Tab** - Naviga tra elementi
- **F11** - Schermo intero (browser)
- **Esc** - Chiudi alert/modal

---

## 📱 Responsive Design

### Desktop (>1200px)
- Sidebar 280px
- Pannello controlli 420px
- Grid 2-3 colonne

### Tablet (900-1200px)
- Sidebar 80px (solo icone)
- Pannello controlli 380px
- Grid 2 colonne

### Mobile (<600px)
- Sidebar 60px
- Stack verticale
- Single column

---

## 🐛 Risoluzione Problemi

### Mappa non si carica
1. Verifica connessione internet
2. Controlla token Mapbox in `config.js`
3. Ricarica pagina (F5)

### GPS non funziona
1. Usa browser Chrome/Edge (Web Serial API)
2. Connetti dispositivo USB prima di cliccare "Avvia GPS"
3. Accetta permesso porta seriale nel popup
4. Verifica che il dispositivo sia configurato correttamente

### NTRIP non connette
1. Verifica che il bridge sia in esecuzione: `node backend/ntrip-bridge.js`
2. Controlla credenziali NTRIP
3. Assicurati che GPS sia avviato prima di NTRIP

### Sun Mode non si attiva
1. Vai in Impostazioni
2. Trova card "Visibilità"
3. Toggle su ON
4. Ricarica pagina se necessario

---

## 💡 Tips & Best Practices

### Per Massima Precisione
1. Usa NTRIP con caster vicino (<50km)
2. Aspetta "fix" RTK prima di iniziare
3. Calibra antenna GPS in posizione stabile
4. Evita ostacoli (alberi, edifici)

### Per Performance Ottimali
1. Limita punti a 4000 per grandi terreni
2. Usa "Max punti" per adattare spacing automaticamente
3. Chiudi tab browser inutilizzate
4. Svuota cache se lento

### Per Uso All'Aperto
1. Attiva Sun Mode
2. Usa schermo intero (F11)
3. Aumenta luminosità display al massimo
4. Proteggi tablet da acqua/polvere

---

## 📞 Supporto

Per assistenza tecnica, consulta:
- **README.md** - Documentazione completa
- **CHANGELOG_UI.md** - Dettagli modifiche interfaccia
- **Note.txt** - Note sviluppatore

---

**Buon lavoro con AgroAxis! 🚜🌱**

