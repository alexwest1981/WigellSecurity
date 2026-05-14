/**
 * WIGELL SECURITY - LARMSYSTEM V3.0
 * Ett robust system byggt med fokus på säkerhet, tillgänglighet och persistence.
 */

// --- GLOBAL STATE ---
// Hämta sparad status från localStorage för att klara strömavbrott
let alarmActive = localStorage.getItem('alarmActive') === 'true';
let loginAttempts = parseInt(localStorage.getItem('loginAttempts')) || 0;
let pinBuffer = "";
let lockoutInterval;
let isProcessing = false; // Hindrar inmatning under feedback-animationer
const CORRECT_PIN = "1234"; 

// --- INITIALISERING ---
document.addEventListener('DOMContentLoaded', () => {
    updateStatusUI();
    loadEventLog();
    setupEventListeners();
    
    // Återställ timer om vi har en aktiv spärr i minnet
    const savedLockout = localStorage.getItem('lockoutUntil');
    if (savedLockout && Date.now() < savedLockout) {
        disableInterface(true);
        startLockoutTimer(parseInt(savedLockout));
        updateAttemptDots();
    } else if (loginAttempts >= 3) {
        // Om tiden gått ut men vi inte nollställt försöken än
        resetAttempts();
    }
});

// --- HÄNDELSELYSSNARE ---
// Kopplar alla funktioner via JS för att hålla HTML ren
function setupEventListeners() {
    // Sifferpanel 0-9
    document.querySelectorAll('.num').forEach(btn => {
        btn.addEventListener('click', () => handleInput(btn.innerText));
    });

    // Kontrollknappar
    document.getElementById('btn-reset').addEventListener('click', clearPin);
    document.getElementById('btn-enter').addEventListener('click', validatePin);

    // Panikknappar för snabbaktivering av larm
    document.getElementById('btn-fire').addEventListener('click', () => triggerAlarm("BRANDLARM"));
    document.getElementById('btn-burglary').addEventListener('click', () => triggerAlarm("INBROTTSLARM"));
    document.getElementById('btn-combined').addEventListener('click', () => triggerAlarm("FULLT LARM (Brand + Inbrott)"));
}

// --- PIN-HANTERING ---
function handleInput(char) {
    // Blockera inmatning om systemet är låst eller bearbetar feedback
    if (loginAttempts >= 3 || isProcessing) return; 
    
    if (pinBuffer.length < 4) {
        pinBuffer += char;
        updatePinDisplay();
    }
}

function updatePinDisplay() {
    const display = document.getElementById('pin-display');
    // Visar stjärnor för inmatade siffror, fyller ut resten med streck
    display.innerText = "*".repeat(pinBuffer.length).padEnd(4, '-');
}

function validatePin() {
    if (isProcessing || loginAttempts >= 3) return;
    
    const errorDisplay = document.getElementById('error-message');
    const display = document.getElementById('pin-display');
    isProcessing = true; // Lås inmatning under feedback
    
    if (pinBuffer === CORRECT_PIN) {
        display.innerText = "OK";
        toggleAlarm();
        resetAttempts();
        errorDisplay.innerText = "";
        
        setTimeout(() => {
            isProcessing = false;
            clearPin();
        }, 1200);
    } else {
        loginAttempts++;
        localStorage.setItem('loginAttempts', loginAttempts);
        updateAttemptDots();
        display.innerText = "FEL";
        
        // WCAG: Textmeddelande och fokusflytt för tillgänglighet
        errorDisplay.innerText = `Fel PIN-kod. Försök ${loginAttempts} av 3.`;
        errorDisplay.focus(); 
        
        if (loginAttempts >= 3) {
            lockSystem();
        }
        
        setTimeout(() => {
            if (loginAttempts < 3) isProcessing = false;
            clearPin();
        }, 1200);
    }
}

// --- SÄKERHETSSPÄRR & TIMER ---
function lockSystem() {
    const errorDisplay = document.getElementById('error-message');
    errorDisplay.innerText = "MAX ANTAL FÖRSÖK: Systemet är tillfälligt låst.";
    
    // Spara sluttid i localStorage (30 sekunder)
    const lockUntil = Date.now() + 30000; 
    localStorage.setItem('lockoutUntil', lockUntil);
    
    disableInterface(true);
    startLockoutTimer(lockUntil);
    logEvent("SÄKERHETSSPÄRR: Numpad inaktiverad efter tre felaktiga försök.");
}

function startLockoutTimer(endTime) {
    const timerDisplay = document.getElementById('lockout-timer');
    
    clearInterval(lockoutInterval);
    lockoutInterval = setInterval(() => {
        const timeLeft = Math.round((endTime - Date.now()) / 1000);
        
        if (timeLeft <= 0) {
            clearInterval(lockoutInterval);
            timerDisplay.innerText = "";
            resetAttempts();
            disableInterface(false);
            isProcessing = false;
            logEvent("SÄKERHETSSPÄRR: Tiden har löpt ut, systemet är åter öppet.");
        } else {
            // Visar återstående tid i realtid
            timerDisplay.innerText = `Nya försök möjliga om: ${timeLeft}s`;
        }
    }, 1000);
}

function disableInterface(shouldDisable) {
    document.querySelectorAll('.num, #btn-enter, #btn-reset').forEach(btn => {
        btn.disabled = shouldDisable;
        btn.style.opacity = shouldDisable ? "0.3" : "1";
        btn.style.cursor = shouldDisable ? "not-allowed" : "pointer";
    });
}

function resetAttempts() {
    loginAttempts = 0;
    localStorage.setItem('loginAttempts', 0);
    localStorage.removeItem('lockoutUntil');
    document.querySelectorAll('.dot').forEach(dot => dot.classList.remove('fail'));
}

function updateAttemptDots() {
    for (let i = 1; i <= loginAttempts; i++) {
        const dot = document.getElementById(`dot-${i}`);
        if (dot) dot.classList.add('fail');
    }
}

function clearPin() {
    pinBuffer = "";
    updatePinDisplay();
}

// --- SYSTEMFUNKTIONER ---
function toggleAlarm() {
    alarmActive = !alarmActive;
    localStorage.setItem('alarmActive', alarmActive);
    
    const action = alarmActive ? "AKTIVERAT" : "DEAKTIVERAT";
    logEvent(`Systemet ${action} via kontrollpanel.`);
    updateStatusUI();
}

function triggerAlarm(type) {
    alarmActive = true;
    localStorage.setItem('alarmActive', true);
    updateStatusUI();
    logEvent(`LARM UTLÖST: ${type}`);
}

function updateStatusUI() {
    const indicator = document.getElementById('status-indicator');
    if (alarmActive) {
        indicator.innerText = "AKTIVERAT";
        indicator.className = "active";
    } else {
        indicator.innerText = "Inaktiverat";
        indicator.className = "deactivated";
    }
}

// --- LOGGHANTERING ---
function logEvent(eventText) {
    const timestamp = new Date().toLocaleString('sv-SE');
    const logEntry = { time: timestamp, event: eventText };
    
    const log = JSON.parse(localStorage.getItem('alarmLog')) || [];
    log.unshift(logEntry); 
    
    // Vi sparar de 20 senaste händelserna för att inte fylla minnet
    localStorage.setItem('alarmLog', JSON.stringify(log.slice(0, 20)));
    renderLog();
}

function renderLog() {
    const logList = document.getElementById('log-list');
    const log = JSON.parse(localStorage.getItem('alarmLog')) || [];
    
    logList.innerHTML = log.map(entry => 
        `<li><strong>[${entry.time}]</strong> ${entry.event}</li>`
    ).join('');
}

function loadEventLog() {
    renderLog();
}