const EFFECTS = {
  B: [
    // BEN-01: Shield of Grammar / Escudo Espectral
    { id: "B1", run: async (p) => { p.shield = true; } },
    // BEN-02: Swift Step / Paso Veloz (+2 casillas)
    { id: "B2", run: async (p) => { await move(p, 2); } },
    // BEN-03: Skip Quest / Susurro Protector (salta la proxima pregunta)
    { id: "B3", run: async (p) => { p.skipQ = true; } },
    // BEN-04: Double Dice Roll / Tirada Espectral (lanzamiento extra inmediato)
    { id: "B4", run: async (p) => {
        log(I18N[gameLang].extraRollLog(p.name));
        await sleep(400);
        const v = await askRoll(p, I18N[gameLang].extraRollPrompt);
        log(I18N[gameLang].rolled(p.name, v));
        await move(p, v);
        if (p.progress < BOARD_SIZE - 1) await land(p, p.progress);
      }
    },
    // BEN-05: Wisdom Whisper / Susurro de Sabiduria (50/50 en la siguiente pregunta)
    { id: "B5", run: async (p) => { p.fiftyFifty = true; } },
    // BEN-06: Safety Anchor / Ancla Espectral (punto de anclaje de seguridad)
    { id: "B6", run: async (p) => { p.anchor = p.progress; } },
  ],
  P: [
    // CAS-01: Retroceso Espectral (-2 casillas)
    { id: "P1", run: async (p) => {
        for (let i = 0; i < 2 && p.progress > 0; i++) {
          p.progress--;
          playFichaSound();
          renderTokens(p.id);
          await sleep(260);
        }
      }
    },
    // CAS-02: Paralisis del Miedo (pierde el siguiente turno)
    { id: "P2", run: async (p) => { p.skipTurn = true; } },
    // CAS-03: Time Pressure / Presion Temporal (mitad de tiempo en la siguiente pregunta)
    { id: "P3", run: async (p) => { p.timePressure = true; } },
    // CAS-05: The Cursed Whisper / Maldicion del Susurro (anula escudos y cuesta el turno)
    { id: "P5", run: async (p) => { p.cursedWhisper = true; } },
  ],
};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const words = (text) => esc(text).split(" ").map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(" ");

// Atmosphere effects (particles and lighting)
function setFx(type) {
  const game = $("game"), front = $("front"), layer = $("fxLayer");
  game.classList.remove("scene-Q", "scene-B", "scene-P", "scene-limbo");
  game.classList.add("scene-" + type);
  front.classList.remove("fx-Q", "fx-B", "fx-P", "fx-limbo", "win", "fail");
  front.classList.add("fx-" + type);
  layer.innerHTML = "";
  if (type === "limbo") {
    for (let i = 0; i < 18; i++) {
      const e = document.createElement("i");
      e.className = "ember limbo-ember";
      e.style.cssText = `left:${5 + Math.random() * 90}%;--d:${(Math.random() * 2).toFixed(2)}s;--t:${(3 + Math.random() * 2.5).toFixed(2)}s;--s:${(3 + Math.random() * 5).toFixed(1)}px`;
      layer.appendChild(e);
    }
    return;
  }
  if (type !== "B") return;
  for (let i = 0; i < 14; i++) {
    const e = document.createElement("i");
    e.className = "ember";
    e.style.cssText = `left:${5 + Math.random() * 90}%;--d:${(Math.random() * 3).toFixed(2)}s;--t:${(4 + Math.random() * 3).toFixed(2)}s;--s:${(3 + Math.random() * 4).toFixed(1)}px`;
    layer.appendChild(e);
  }
}

// Instant screamer: articulated category character lunges forward and grabs the player's shoulders.
async function triggerScreamer(category) {
  if (typeof playCharacterScreamer === "function") {
    await playCharacterScreamer(category);
    return;
  }
  const overlay = $("screamerOverlay");
  overlay.hidden = false;
  playScream();
  await sleep(950);
  overlay.hidden = true;
}

// Simple modal scene for benefits, whispers, or regular punishments
async function showBannerScene(icon, title, text, fxType = "B") {
  const front = $("front"), card = $("frontCard"), body = $("frontBody"), btn = $("frontBtn");
  const timerWrap = $("frontTimerWrap");

  timerWrap.hidden = true;
  body.innerHTML = "";
  btn.hidden = false;
  btn.textContent = I18N[gameLang].btnContinue;
  setFx(fxType);
  card.className = `front-card t-${fxType} fx-${fxType}`;

  $("frontIcon").classList.remove("limbo-bust");
  $("frontIcon").textContent = icon;
  $("frontTitle").textContent = title;
  $("frontText").innerHTML = words(text);

  if (fxType === "B") {
    playBenefitAudio();
  } else if (fxType === "P") {
    playPunishmentAudio();
  }

  const waitContinue = () => new Promise((res) => btn.addEventListener("click", res, { once: true }));
  const open = () => {
    front.hidden = false;
    void front.offsetWidth;
    $("game").classList.add("to-front");
    front.classList.add("show");
  };
  const close = async () => {
    stopBenefitAudio();
    stopPunishmentAudio();
    front.classList.remove("show", "win", "fail");
    card.classList.remove("hit");
    $("game").classList.remove("to-front");
    await sleep(600);
    $("game").classList.remove("scene-Q", "scene-B", "scene-P", "scene-limbo");
    front.hidden = true;
    body.innerHTML = "";
  };

  open();
  btn.focus({ preventScroll: true });
  await waitContinue();
  await close();
}

// Options in random order (so the right answer is not always B or C), relabelled A-D,
// in the chosen language (options_es holds the Spanish text).
