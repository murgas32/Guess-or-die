// ---------------- SPIRAL MENU & MODAL LOGIC ----------------
let selectedPlayerCount = 2;

function getRulesHTML(lang) {
  if (lang === "en") {
    return `
      <h3>Objective</h3>
      <p>Travel through the 50 cursed tiles of the spiral board and be the first survivor to reach the GOAL (tile 50) or be the last one standing.</p>
      <h3>Survival & 3 Lives</h3>
      <p>Each player begins with <strong>3 lives</strong>. Answering incorrectly or letting the candle burn out costs 1 life and sends you back to the start (unless protected by a shield or anchor). Losing all 3 lives eliminates you and activates <strong>Spectator Mode</strong> to watch the remaining players.</p>
      <h3>Cursed Tiles</h3>
      <ul>
        <li><strong>Question (?)</strong>: Bilingual trivia across 4 categories with progressive difficulty.</li>
        <li><strong>Benefits (+)</strong>: Spectral Shield, Swift Step (+2), Protective Whisper (skips next question), Spectral Roll (extra die toss), 50/50 Wisdom and Safety Anchor (checkpoint).</li>
        <li><strong>Punishments (+)</strong>: Spectral Drag (-2), Fear Paralysis (skips turn), Time Pressure (halved time) and The Cursed Whisper.</li>
        <li><strong>LIMBO (†)</strong>: A rare, extreme life-or-death confrontation tile.</li>
      </ul>
      <h3>Category Nemeses</h3>
      <p>Each discipline is guarded by a horror entity with its own jumpscare: The Referee (Sports), The Chronicler (History), The Reckoner (Mathematics), and The Cartographer (Geography).</p>
    `;
  }
  return `
    <h3>Objetivo</h3>
    <p>Recorre las 50 casillas malditas del tablero en espiral y sé el primer superviviente en alcanzar la META (casilla 50) o ser el último en pie.</p>
    <h3>Supervivencia y 3 Vidas</h3>
    <p>Cada jugador cuenta con <strong>3 vidas</strong>. Responder incorrectamente o que se consuma la vela cuesta 1 vida y regresa al peón a la casilla de salida (salvo protección de escudos o anclas). Perder las 3 vidas elimina al jugador y activa el <strong>Modo Espectador</strong> para seguir presenciando la partida.</p>
    <h3>Casillas del Tablero</h3>
    <ul>
      <li><strong>Pregunta (?)</strong>: Preguntas bilingües en 4 categorías con dificultad progresiva según tu avance.</li>
      <li><strong>Beneficios (+)</strong>: Escudo Espectral, Paso Veloz (+2), Susurro Protector, Tirada Espectral (dado extra), Susurro 50/50 y Ancla Espectral (checkpoint de caída).</li>
      <li><strong>Castigos (+)</strong>: Retroceso (-2), Parálisis (pierde turno), Presión Temporal (tiempo a la mitad) y Maldición del Susurro.</li>
      <li><strong>LIMBO (†)</strong>: Casilla oculta de juicio mortal extremo.</li>
    </ul>
    <h3>Entidades por Categoría</h3>
    <p>Cada área está custodiada por un enemigo temático con su propio screamer: El Árbitro (Deportes), El Cronista (Historia), El Contador (Matemáticas) y El Cartógrafo (Geografía).</p>
  `;
}

function getCreditsHTML(lang) {
  return `
    <h3>Guess or Die</h3>
    <p><strong>Programa:</strong> Análisis y Desarrollo de Software (ADSO)<br><strong>Ficha:</strong> 3408345 | <strong>Centro:</strong> SENA</p>
    <h3>Equipo de Desarrollo</h3>
    <ul>
      <li><strong>Miguel Andrés Murgas García</strong></li>
      <li><strong>Joiman Enoc Rico Bueno</strong></li>
      <li><strong>Jesús Samuel Suarez Padilla</strong></li>
      <li><strong>Yoimer Jimenez Peinado</strong></li>
      <li><strong>Jesús José Castro Genez</strong></li>
      <li><strong>Jose Angel Soto Mejia</strong></li>
    </ul>
    <h3>Tecnología</h3>
    <p>Desarrollado en HTML5 semántico, CSS 3D nativo y JavaScript moderno (ES6+ Vanilla). Sin librerías externas.</p>
  `;
}

function updateRosterSummary() {
  const container = $("playRosterSummary");
  if (!container) return;
  const inputs = document.querySelectorAll(".player-name-input");
  container.innerHTML = "";
  inputs.forEach((inp, i) => {
    const val = inp.value.trim() || I18N[gameLang].defaultPlayer(i + 1);
    const chip = document.createElement("div");
    chip.className = "roster-chip";
    chip.innerHTML = `<span class="roster-chip-dot" style="background:${COLORS[i]};color:${COLORS[i]}"></span><span>${val}</span>`;
    container.appendChild(chip);
  });
}

function updateStatusBar() {
  const t = I18N[gameLang];
  if ($("statusPlayers")) $("statusPlayers").textContent = t.statusPlayers(selectedPlayerCount);
  if ($("statusTimer")) $("statusTimer").textContent = t.statusTimer(timerSeconds);
  if ($("statusLang")) $("statusLang").textContent = t.statusLang;
}

function openMenuModal(panelId) {
  const modal = $("menuModal");
  if (!modal) return;
  modal.querySelectorAll(".modal-panel").forEach((p) => (p.hidden = true));
  const target = $(panelId);
  if (target) {
    target.hidden = false;
    modal.hidden = false;
    if (panelId === "panelPlay") updateRosterSummary();
    if (panelId === "panelRules") $("rulesContent").innerHTML = getRulesHTML(gameLang);
    if (panelId === "panelCredits") $("creditsContent").innerHTML = getCreditsHTML(gameLang);
  }
}

function closeMenuModal() {
  const modal = $("menuModal");
  if (!modal) return;
  modal.hidden = true;
  modal.querySelectorAll(".modal-panel").forEach((p) => (p.hidden = true));
  updateStatusBar();
  updateRosterSummary();
}

function renderPlayerInputs(n) {
  const container = $("playerInputs");
  const existingValues = Array.from(container.querySelectorAll(".player-name-input")).map((inp) => inp.value.trim());
  container.innerHTML = "";

  for (let i = 0; i < n; i++) {
    const row = document.createElement("div");
    row.className = "player-row";

    const pawn = document.createElement("i");
    pawn.className = "player-row-pawn";
    pawn.style.background = COLORS[i];
    pawn.style.color = COLORS[i];

    const input = document.createElement("input");
    input.type = "text";
    input.className = "player-name-input";
    input.maxLength = 18;

    const defaultName = I18N[gameLang].defaultPlayer(i + 1);
    input.placeholder = defaultName;
    input.value = existingValues[i] || defaultName;

    row.appendChild(pawn);
    row.appendChild(input);
    container.appendChild(row);
  }
  updateRosterSummary();
}

function updateSetupTexts() {
  const t = I18N[gameLang];
  if ($("setupTag")) $("setupTag").textContent = t.tag;
  if ($("playSetupTag")) $("playSetupTag").textContent = t.tag;
  if ($("setupNote")) $("setupNote").textContent = selectedPlayerCount === 1 ? t.noteSolo : t.note;
  if ($("langLabel")) $("langLabel").textContent = t.langLabel;
  if ($("timerLabel")) $("timerLabel").textContent = t.timerLabel;
  if ($("timerOffBtn")) $("timerOffBtn").textContent = t.timerOff;
  if ($("playersLabel")) $("playersLabel").textContent = t.playersLabel;
  if ($("namesLabel")) $("namesLabel").textContent = t.namesLabel;
  if ($("startBtn")) $("startBtn").textContent = t.startBtn;
  if ($("setupWarn")) $("setupWarn").textContent = t.warning;

  // Spiral menu buttons
  if ($("lblMenuPlay")) $("lblMenuPlay").textContent = t.menuPlay;
  if ($("lblMenuPlayers")) $("lblMenuPlayers").textContent = t.menuPlayers;
  if ($("lblMenuTimer")) $("lblMenuTimer").textContent = t.menuTimer;
  if ($("lblMenuLang")) $("lblMenuLang").textContent = t.menuLang;
  if ($("lblMenuRules")) $("lblMenuRules").textContent = t.menuRules;
  if ($("lblMenuCredits")) $("lblMenuCredits").textContent = t.menuCredits;

  // Modal titles & subtitles
  if ($("playTitle")) $("playTitle").textContent = t.playModalTitle;
  if ($("playersTitle")) $("playersTitle").textContent = t.playersModalTitle;
  if ($("timerTitle")) $("timerTitle").textContent = t.timerModalTitle;
  if ($("timerSubtitle")) $("timerSubtitle").textContent = t.timerSubtitle;
  if ($("langTitle")) $("langTitle").textContent = t.langModalTitle;
  if ($("langSubtitle")) $("langSubtitle").textContent = t.langSubtitle;
  if ($("rulesTitle")) $("rulesTitle").textContent = t.rulesModalTitle;
  if ($("creditsTitle")) $("creditsTitle").textContent = t.creditsModalTitle;

  // Modal action buttons
  if ($("savePlayersBtn")) $("savePlayersBtn").textContent = t.btnSave;
  if ($("saveTimerBtn")) $("saveTimerBtn").textContent = t.btnSave;
  if ($("saveLangBtn")) $("saveLangBtn").textContent = t.btnSave;
  if ($("closeRulesBtn")) $("closeRulesBtn").textContent = t.btnUnderstood;
  if ($("closeCreditsBtn")) $("closeCreditsBtn").textContent = t.btnClose;

  updateStatusBar();
  updateRosterSummary();

  // Update existing inputs if they still hold default names
  const inputs = document.querySelectorAll(".player-name-input");
  inputs.forEach((inp, idx) => {
    const oldDefaultEs = I18N.es.defaultPlayer(idx + 1);
    const oldDefaultEn = I18N.en.defaultPlayer(idx + 1);
    if (!inp.value || inp.value === oldDefaultEs || inp.value === oldDefaultEn) {
      inp.value = t.defaultPlayer(idx + 1);
    }
    inp.placeholder = t.defaultPlayer(idx + 1);
  });
}

// Setup Event Listeners
document.querySelectorAll("#langGroup .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#langGroup .pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    gameLang = btn.dataset.lang;
    updateSetupTexts();
  });
});

document.querySelectorAll("#timerGroup .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#timerGroup .pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    timerSeconds = Number(btn.dataset.timer);
    updateStatusBar();
  });
});

document.querySelectorAll(".count-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".count-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedPlayerCount = Number(btn.dataset.n);
    renderPlayerInputs(selectedPlayerCount);
    updateStatusBar();
    if ($("setupNote")) {
      $("setupNote").textContent = selectedPlayerCount === 1
        ? I18N[gameLang].noteSolo
        : I18N[gameLang].note;
    }
  });
});

// God of War menu navigation
$("menuTilePlay").addEventListener("click", () => openMenuModal("panelPlay"));
$("menuTilePlayers").addEventListener("click", () => openMenuModal("panelPlayers"));
$("menuTileTimer").addEventListener("click", () => openMenuModal("panelTimer"));
$("menuTileLang").addEventListener("click", () => openMenuModal("panelLang"));
$("menuTileRules").addEventListener("click", () => openMenuModal("panelRules"));
$("menuTileCredits").addEventListener("click", () => openMenuModal("panelCredits"));

// Modal close buttons
$("modalCloseBtn").addEventListener("click", closeMenuModal);
$("modalBackdrop").addEventListener("click", closeMenuModal);
$("savePlayersBtn").addEventListener("click", closeMenuModal);
$("saveTimerBtn").addEventListener("click", closeMenuModal);
$("saveLangBtn").addEventListener("click", closeMenuModal);
$("closeRulesBtn").addEventListener("click", closeMenuModal);
$("closeCreditsBtn").addEventListener("click", closeMenuModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("menuModal") && !$("menuModal").hidden) {
    closeMenuModal();
  }
});

$("startBtn").addEventListener("click", () => {
  const inputs = document.querySelectorAll(".player-name-input");
  const names = [];
  inputs.forEach((inp, i) => {
    const val = inp.value.trim();
    names.push(val || I18N[gameLang].defaultPlayer(i + 1));
  });
  start(names);
});

$("again").addEventListener("click", () => location.reload());
$("menuBtn").addEventListener("click", () => {
  if (confirm(I18N[gameLang].confirmLeave)) location.reload();
});
$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  $("soundBtn").textContent = soundOn ? I18N[gameLang].soundOn : I18N[gameLang].soundOff;
  if (!soundOn) {
    stopMenuMusic();
    stopQuestionWhisper();
    stopQuestionAudio();
    stopBenefitAudio();
    stopPunishmentAudio();
  } else if ($("setup") && !$("setup").hidden) {
    if (menuAudio) {
      menuAudio.currentTime = 0;
      menuAudio.play().catch(() => {});
    }
  }
});
$("qualityBtn").addEventListener("click", () => setLite(!$("game").classList.contains("lite")));

// Initialize setup state
renderPlayerInputs(selectedPlayerCount);
updateSetupTexts();

// Rasterize SVG textures once for performance
function bakeTextures() {
  ["--wood", "--plaster"].forEach((name) => {
    const m = /url\("(.*)"\)/.exec(getComputedStyle(document.documentElement).getPropertyValue(name));
    if (!m) return;
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth || 512;
        c.height = img.naturalHeight || 512;
        c.getContext("2d").drawImage(img, 0, 0);
        c.toBlob((b) => b && document.documentElement.style.setProperty(name, `url("${URL.createObjectURL(b)}")`));
      } catch (e) { /* keep SVG */ }
    };
    img.src = m[1];
  });
}
bakeTextures();
initAudioSystem();
getSfxPool(SOUND_FILES.dice);
getSfxPool(SOUND_FILES.ficha);
