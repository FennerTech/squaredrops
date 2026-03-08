// --- Übersetzungs-Wörterbuch ---
const i18n = {
    de: {
        currentTime: "Aktuelle Uhrzeit",
        elapsedTime: "Vergangene Zeit",
        score: "Punkte (Gesamt)",
        clickHint: "(Klicken für Zeit-Boost!)",
        cookieText: "SquareDrops speichert deine Startzeit lokal im Browser, um deinen Fortschritt zu sichern.",
        cookieBtn: "Verstanden",
        labels: ["Sekunden", "Minuten", "Stunden", "Tage", "Wochen", "Jahre"],
        daysFormat: "Tage",
        statsTitle: "Statistik",
        statActiveOrange: "Aktive Spiele-Würfel:",
        statActiveGray: "Aktive Zeit-Würfel:",
        statActiveTotal: "Aktive Würfel (gesamt):",
        statNextMin: "Minuten-Behälter:",
        statNextHour: "Stunden-Behälter:",
        statNextDay: "Tage-Behälter:",
        statNextWeek: "Wochen-Behälter:",
        statNextYear: "Jahre-Behälter:",
        statBoosts: "Zeit-Boosts:", 
        statLevel: "Aktuelles Level:",
        levelP1: "Level [LVL]",
        levelP2: " (Noch [REQ])",
        visitorText: "Spieler seit dem", 
        btnReset: "Zurücksetzen",
        btnGuide: "Anleitung",
        btnYoutube: "YouTube",
        btnImprint: "Impressum",
        modalResetText: "Spiel wirklich zurücksetzen?",
        modalYes: "JA",
        modalNo: "NEIN",
        modalGuideTitle: "Anleitung",
        modalClose: "Schließen",
        modalGuideText: "Willkommen bei SquareDrops! Dieses Idle-Game veranschaulicht das Verstreichen der Zeit.\n\nGraue Würfel repräsentieren die aktuelle, reale Uhrzeit.\nOrangene Würfel stehen für deine persönliche Spieldauer (vergangene Zeit seit deinem ersten Besuch).\n\nJedes Glas hat ein festes Fassungsvermögen (z.B. 60 Sekunden). Ist ein Glas voll, entleert es sich und ein Würfel fällt in das nächstgrößere Glas (Minuten, Stunden etc.).\n\nDu erhältst Punkte für jede vergangene Sekunde. Sammle Punkte, um im Level aufzusteigen, und klicke auf deine Gesamtpunktzahl, um einen kleinen Zeit-Boost auszulösen.\n\nLehne dich zurück und genieße den Lauf der Zeit!",
        impVisSince: "Besucher seit (Datum):",
        impVisOnline: "Aktuell online:",
        impVisToday: "Besucher heute:",
        impVisYest: "Besucher gestern:",
        impVisTotal: "Besucher gesamt:"
    },
    en: {
        currentTime: "Current Time",
        elapsedTime: "Elapsed Time",
        score: "Score (Total)",
        clickHint: "(Click for Time-Boost!)",
        cookieText: "SquareDrops saves your start time locally in the browser to secure your progress.",
        cookieBtn: "Got it",
        labels: ["Seconds", "Minutes", "Hours", "Days", "Weeks", "Years"],
        daysFormat: "Days",
        statsTitle: "Statistics", 
        statActiveOrange: "Active Game Cubes:",
        statActiveGray: "Active Time Cubes:",
        statActiveTotal: "Active Cubes (Total):",
        statNextMin: "Minute Container:",
        statNextHour: "Hour Container:",
        statNextDay: "Day Container:",
        statNextWeek: "Week Container:",
        statNextYear: "Year Container:",
        statBoosts: "Time Boosts:", 
        statLevel: "Current Level:",
        levelP1: "Level [LVL]",
        levelP2: " ([REQ] left)",
        visitorText: "Players since", 
        btnReset: "Reset",
        btnGuide: "Guide",
        btnYoutube: "YouTube",
        btnImprint: "Imprint",
        modalResetText: "Really reset the game?",
        modalYes: "YES",
        modalNo: "NO",
        modalGuideTitle: "Guide",
        modalClose: "Close",
        modalGuideText: "Welcome to SquareDrops! This idle game visualizes the passage of time.\n\nGray cubes represent the current real-world time.\nOrange cubes represent your personal playtime (elapsed time since your first visit).\n\nEach container has a specific capacity (e.g., 60 seconds). When full, it empties and drops one cube into the next larger container (minutes, hours, etc.).\n\nEarn points for every passing second. Collect points to level up, and click your total score to trigger a small time boost.\n\nSit back and enjoy the flow of time!",
        impVisSince: "Visitors since (Date):",
        impVisOnline: "Currently online:",
        impVisToday: "Visitors today:",
        impVisYest: "Visitors yesterday:",
        impVisTotal: "Total visitors:"
    }
};

let currentLang = localStorage.getItem('squareDrops_lang') || 'de';
let startTimeGlobal = null;

let boostClicks = parseInt(localStorage.getItem('squareDrops_boosts')) || 0;
let currentLevelGlobal = 0; 

let orangeCubes = [[], [], [], [], [], []];
let grayCubes = [[], [], [], [], [], []];

document.addEventListener("DOMContentLoaded", () => {
    initLanguageToggle();
    initStorageAndBanner();
    initModalEvents();
    if (localStorage.getItem('squareDrops_visited')) {
        startTimeGlobal = parseInt(localStorage.getItem('squareDrops_startTime'));
        initGame();
        updateUI(); 
        setInterval(updateUI, 1000); 
    }
});

function formatNumber(num) {
    return num.toLocaleString(currentLang === 'de' ? 'de-DE' : 'en-US');
}

function initLanguageToggle() {
    const btn = document.getElementById('lang-toggle');
    btn.innerText = currentLang === 'de' ? 'EN' : 'DE';
    
    btn.addEventListener('click', () => {
        currentLang = currentLang === 'de' ? 'en' : 'de';
        btn.innerText = currentLang === 'de' ? 'EN' : 'DE';
        localStorage.setItem('squareDrops_lang', currentLang); 
        applyLanguage();
        updateUI(); 
    });
    applyLanguage(); 
}

function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[currentLang][key]) {
            el.innerText = i18n[currentLang][key];
        }
    });
}

function getLevelInfo(totalScore) {
    const level = Math.floor(Math.sqrt(totalScore / 100)) + 1;
    const nextLevelPoints = Math.pow(level, 2) * 100;
    const remaining = nextLevelPoints - totalScore;
    return { level, remaining };
}

function triggerFireworks() {
    if (typeof confetti !== 'function') return;
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#FFA500', '#4A90E2', '#FFFF99']
        });
        confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#FFA500', '#4A90E2', '#FFFF99']
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

function initModalEvents() {
    // Modal: Zurücksetzen
    const btnReset = document.getElementById('btn-reset');
    const resetModal = document.getElementById('reset-modal');
    const btnYes = document.getElementById('btn-modal-yes');
    const btnNo = document.getElementById('btn-modal-no');

    btnReset.addEventListener('click', () => {
        resetModal.classList.remove('hidden');
    });

    btnNo.addEventListener('click', () => {
        resetModal.classList.add('hidden');
    });

    btnYes.addEventListener('click', () => {
        localStorage.removeItem('squareDrops_visited');
        localStorage.removeItem('squareDrops_startTime');
        localStorage.removeItem('squareDrops_boosts'); 
        location.reload();
    });

    // Modal: Anleitung
    const btnGuide = document.getElementById('btn-guide');
    const guideModal = document.getElementById('guide-modal');
    const btnGuideClose = document.getElementById('btn-guide-close');

    btnGuide.addEventListener('click', () => {
        guideModal.classList.remove('hidden');
    });

    btnGuideClose.addEventListener('click', () => {
        guideModal.classList.add('hidden');
    });

    // YouTube Button Logik
    const btnYoutube = document.getElementById('btn-youtube');
    btnYoutube.addEventListener('click', () => {
        window.open('http://www.youtube.com/@Datenschrauber', '_blank');
    });

    // Modal Impressum
    const btnImprint = document.getElementById('btn-imprint');
    const imprintModal = document.getElementById('imprint-modal');
    const btnImprintClose = document.getElementById('btn-imprint-close');

    btnImprint.addEventListener('click', () => {
        imprintModal.classList.remove('hidden');
    });

    btnImprintClose.addEventListener('click', () => {
        imprintModal.classList.add('hidden');
    });
}

function updateUI() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('de-DE');
    document.getElementById('current-time').innerText = timeString;

    if (startTimeGlobal) {
        const elapsedSecs = Math.floor((now.getTime() - startTimeGlobal) / 1000);
        
        // Punkte berechnen und direkt in einer Konstante speichern
        const formattedScore = formatNumber(elapsedSecs);
        document.getElementById('score').innerText = formattedScore;

        // NEU: Tab-Titel dynamisch anpassen
        if (!document.hidden) {
            // Im aktiven Fenster: Stets aktuell
            document.title = formattedScore + " Drops";
        } else if (elapsedSecs % 15 === 0) {
            // Im Hintergrund: Ressourcenschonend nur alle 15 Sekunden
            document.title = formattedScore + " Drops";
        }

        const d = Math.floor(elapsedSecs / 86400);
        const h = Math.floor((elapsedSecs % 86400) / 3600);
        const m = Math.floor((elapsedSecs % 3600) / 60);
        const s = elapsedSecs % 60;

        const pad = num => num.toString().padStart(2, '0');
        let elapsedStr = `${pad(h)}:${pad(m)}:${pad(s)}`;
        
        if (d > 0) {
            elapsedStr = `${formatNumber(d)} ${i18n[currentLang].daysFormat}, ` + elapsedStr;
        }
        document.getElementById('elapsed-time').innerText = elapsedStr;

        const totalOrange = orangeCubes.reduce((sum, arr) => sum + arr.length, 0);
        const totalGray = grayCubes.reduce((sum, arr) => sum + arr.length, 0);
        
        document.getElementById('stat-orange').innerText = formatNumber(totalOrange);
        document.getElementById('stat-gray').innerText = formatNumber(totalGray);
        document.getElementById('stat-total').innerText = formatNumber(totalOrange + totalGray);

        const nextMin = 60 - (elapsedSecs % 60);
        const nextHour = 3600 - (elapsedSecs % 3600);
        const nextDay = 86400 - (elapsedSecs % 86400);
        const nextWeek = 604800 - (elapsedSecs % 604800);
        const nextYear = 31449600 - (elapsedSecs % 31449600); 

        document.getElementById('stat-next-min').innerText = formatNumber(nextMin) + "s";
        document.getElementById('stat-next-hour').innerText = formatNumber(nextHour) + "s";
        document.getElementById('stat-next-day').innerText = formatNumber(nextDay) + "s";
        document.getElementById('stat-next-week').innerText = formatNumber(nextWeek) + "s";
        document.getElementById('stat-next-year').innerText = formatNumber(nextYear) + "s";

        document.getElementById('stat-boosts').innerText = formatNumber(boostClicks);

        const levelData = getLevelInfo(elapsedSecs);
        
        if (currentLevelGlobal === 0) {
            currentLevelGlobal = levelData.level; 
        } else if (levelData.level > currentLevelGlobal) {
            if (!document.hidden) {
                triggerFireworks();
            }
            currentLevelGlobal = levelData.level;
        }

        const p1 = i18n[currentLang].levelP1.replace('[LVL]', formatNumber(levelData.level));
        const p2 = i18n[currentLang].levelP2.replace('[REQ]', formatNumber(levelData.remaining));
        
        document.getElementById('stat-level-num').innerText = p1;
        document.getElementById('stat-level-req').innerText = p2;
    }
}

function initStorageAndBanner() {
    const banner = document.getElementById('cookie-banner');
    const acceptBtn = document.getElementById('accept-cookies');
    
    if (!localStorage.getItem('squareDrops_visited')) {
        banner.classList.remove('hidden');
        
        acceptBtn.addEventListener('click', () => {
            banner.classList.add('hidden');
            localStorage.setItem('squareDrops_visited', 'true');
            
            const startTime = new Date().getTime();
            localStorage.setItem('squareDrops_startTime', startTime);
            
            location.reload(); 
        });
    }
}

function initGame() {
    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          Bodies = Matter.Bodies,
          Composite = Matter.Composite,
          Events = Matter.Events;

    const engine = Engine.create();
    engine.positionIterations = 8;
    engine.velocityIterations = 6;
    
    const render = Render.create({
        element: document.getElementById('game-container'),
        engine: engine,
        options: {
            width: window.innerWidth,
            height: window.innerHeight,
            wireframes: false, 
            background: 'transparent' 
        }
    });

    let glassBodies = [];
    const limits = [60, 60, 24, 7, 52, Infinity]; 
    
    const glassCount = 6;
    let glassWidth; 
    let visualGlassHeight; 
    let physicalWallHeight; 
    const wallThickness = 20; 
    const bottomMargin = 40;
    const squareSize = 20;

    function createGlasses() {
        if (glassBodies.length > 0) {
            Composite.remove(engine.world, glassBodies);
            glassBodies = [];
        }

        const segmentWidth = window.innerWidth / glassCount;
        glassWidth = segmentWidth * 0.8; 
        
        visualGlassHeight = window.innerHeight / 3;
        physicalWallHeight = window.innerHeight * 1.5; 

        for (let i = 0; i < glassCount; i++) {
            const centerX = segmentWidth * i + segmentWidth / 2;
            const bottomY = window.innerHeight - bottomMargin;

            const bottom = Bodies.rectangle(centerX, bottomY + wallThickness/2, glassWidth + wallThickness*2, wallThickness, { 
                isStatic: true, 
                render: { visible: false } 
            });
            
            const leftWall = Bodies.rectangle(centerX - glassWidth / 2 - wallThickness / 2, bottomY - physicalWallHeight / 2, wallThickness, physicalWallHeight, { 
                isStatic: true, 
                render: { visible: false }
            });
            
            const rightWall = Bodies.rectangle(centerX + glassWidth / 2 + wallThickness / 2, bottomY - physicalWallHeight / 2, wallThickness, physicalWallHeight, { 
                isStatic: true, 
                render: { visible: false } 
            });

            glassBodies.push(bottom, leftWall, rightWall);
        }
        
        Composite.add(engine.world, glassBodies);
        const safetyFloor = Bodies.rectangle(window.innerWidth / 2, window.innerHeight + 100, window.innerWidth * 2, 50, { isStatic: true });
        Composite.add(engine.world, safetyFloor);
    }

    createGlasses();
    Render.run(render);
    
    const runner = Runner.create();
    Runner.run(runner, engine);

    Events.on(render, 'afterRender', function() {
        const context = render.context;
        const segmentWidth = window.innerWidth / glassCount;
        const labelY = window.innerHeight - visualGlassHeight - bottomMargin - 15;
        const currentLabels = i18n[currentLang].labels;

        for (let i = 0; i < glassCount; i++) {
            const centerX = segmentWidth * i + segmentWidth / 2;
            const bottomY = window.innerHeight - bottomMargin;
            
            context.font = "16px 'Segoe UI', Arial";
            context.fillStyle = "#888888"; 
            context.textAlign = "center";
            context.fillText(currentLabels[i], centerX, labelY);

            const leftX = centerX - glassWidth / 2;
            const rightX = centerX + glassWidth / 2;
            const topY = bottomY - visualGlassHeight;

            context.fillStyle = 'rgba(255, 255, 255, 0.08)';
            context.fillRect(leftX, topY, glassWidth, visualGlassHeight);

            context.beginPath();
            context.moveTo(leftX, topY);
            context.lineTo(leftX, bottomY);
            context.lineTo(rightX, bottomY);
            context.lineTo(rightX, topY);
            context.strokeStyle = 'rgba(74, 144, 226, 0.3)';
            context.lineWidth = 2;
            context.stroke();
        }
    });

    function spawnCube(glassIndex, type, startY = -50) {
        if (type === 'gray' && glassIndex === 5) return;

        const segmentWidth = window.innerWidth / glassCount;
        const targetGlassCenterX = segmentWidth * glassIndex + segmentWidth / 2;
        
        const safetyMargin = squareSize / 2 + 5; 
        const maxOffset = Math.max(0, (glassWidth / 2) - safetyMargin);
        const randomXOffset = (Math.random() - 0.5) * 2 * maxOffset;
        
        const spawnX = targetGlassCenterX + randomXOffset;
        const randomAngle = (Math.random() - 0.5) * 0.1; 
        
        const color = type === 'orange' ? '#FFA500' : '#777777';

        const newSquare = Bodies.rectangle(spawnX, startY, squareSize, squareSize, {
            angle: randomAngle,
            render: { fillStyle: color },
            restitution: 0.15,
            friction: 0.8,
            density: 0.05
        });
        
        Composite.add(engine.world, newSquare);
        
        const targetArray = type === 'orange' ? orangeCubes : grayCubes;
        targetArray[glassIndex].push(newSquare);

        if (targetArray[glassIndex].length >= limits[glassIndex]) {
            Composite.remove(engine.world, targetArray[glassIndex]);
            targetArray[glassIndex] = [];
            
            if (glassIndex < glassCount - 1) {
                spawnCube(glassIndex + 1, type, window.innerHeight - visualGlassHeight - bottomMargin - 50); 
            }
        }
    }

    function spawnStaticCube(glassIndex, type, indexInGlass) {
        if (type === 'gray' && glassIndex === 5) return;

        const segmentWidth = window.innerWidth / glassCount;
        const targetGlassCenterX = segmentWidth * glassIndex + segmentWidth / 2;
        const bottomY = window.innerHeight - bottomMargin;

        const maxCols = Math.max(1, Math.floor(glassWidth / squareSize) - 1);
        const safeWidth = maxCols * squareSize;
        const startX = targetGlassCenterX - safeWidth / 2 + squareSize / 2;

        const row = Math.floor(indexInGlass / maxCols);
        const col = indexInGlass % maxCols;

        const offsetX = (Math.random() - 0.5) * 2;
        const offsetY = (Math.random() - 0.5) * 2;

        const spawnX = startX + col * squareSize + offsetX;
        const spawnY = bottomY - squareSize / 2 - row * squareSize + offsetY;
        const randomAngle = (Math.random() - 0.5) * 0.1;

        const color = type === 'orange' ? '#FFA500' : '#777777';

        const newSquare = Bodies.rectangle(spawnX, spawnY, squareSize, squareSize, {
            angle: randomAngle,
            render: { fillStyle: color },
            restitution: 0.1,  
            friction: 0.9,     
            density: 0.05
        });

        Composite.add(engine.world, newSquare);
        const targetArray = type === 'orange' ? orangeCubes : grayCubes;
        targetArray[glassIndex].push(newSquare);
    }

    const scoreBox = document.getElementById('score-box');
    scoreBox.addEventListener('click', (e) => {
        if (!startTimeGlobal) return;

        const boostAmount = 10;
        startTimeGlobal -= boostAmount * 1000;
        localStorage.setItem('squareDrops_startTime', startTimeGlobal);

        boostClicks++;
        localStorage.setItem('squareDrops_boosts', boostClicks);

        const floatEl = document.createElement('div');
        floatEl.className = 'floating-text';
        floatEl.innerText = '+' + boostAmount;
        floatEl.style.left = e.clientX + 'px';
        floatEl.style.top = (e.clientY - 20) + 'px';
        document.body.appendChild(floatEl);

        setTimeout(() => { floatEl.remove(); }, 800);

        const spawnHeight = window.innerHeight - visualGlassHeight - bottomMargin - 50;
        for (let i = 0; i < boostAmount; i++) {
            setTimeout(() => {
                spawnCube(0, 'orange', spawnHeight - (Math.random() * 50));
            }, i * 20); 
        }

        updateUI(); 
    });

    function populateInitialCubes() {
        const now = new Date();
        const elapsedSecs = Math.floor((now.getTime() - startTimeGlobal) / 1000);
        
        const oSecs = elapsedSecs % 60;
        const oMins = Math.floor(elapsedSecs / 60) % 60;
        const oHours = Math.floor(elapsedSecs / 3600) % 24;
        const oDays = Math.floor(elapsedSecs / 86400) % 7;
        const oWeeks = Math.floor(elapsedSecs / 604800) % 52;
        const oYears = Math.floor(elapsedSecs / 31449600);
        const initialOrange = [oSecs, oMins, oHours, oDays, oWeeks, oYears];

        const gSecs = now.getSeconds();
        const gMins = now.getMinutes();
        const gHours = now.getHours();
        
        let gDays = now.getDay() - 1; 
        if (gDays < 0) gDays = 6;
        
        const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
        d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
        const gWeeks = Math.ceil((((d - yearStart) / 86400000) + 1)/7);
        const initialGray = [gSecs, gMins, gHours, gDays, gWeeks, 0];

        for (let i = 0; i < glassCount; i++) {
            let totalInGlass = 0;
            
            for (let j = 0; j < initialOrange[i]; j++) {
                spawnStaticCube(i, 'orange', totalInGlass);
                totalInGlass++;
            }
            for (let k = 0; k < initialGray[i]; k++) {
                spawnStaticCube(i, 'gray', totalInGlass);
                totalInGlass++;
            }
        }
    }

    populateInitialCubes();

    setInterval(() => {
        const spawnHeight = window.innerHeight - visualGlassHeight - bottomMargin - 50;
        spawnCube(0, 'orange', spawnHeight);
        spawnCube(0, 'gray', spawnHeight);
    }, 1000);

    window.addEventListener('resize', () => {
        render.canvas.width = window.innerWidth;
        render.canvas.height = window.innerHeight;
        createGlasses();
    });
}
