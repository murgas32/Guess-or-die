function playEyeDrone() {
  if (!soundOn) return;
  const c = audio();
  if (!c) return;
  try {
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(45, t);
    osc.frequency.exponentialRampToValueAtTime(32, t + 5.5);

    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(120, t);
    filter.frequency.exponentialRampToValueAtTime(260, t + 2.4);
    filter.frequency.exponentialRampToValueAtTime(80, t + 6.0);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 2.0);
    gain.gain.setValueAtTime(0.25, t + 4.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 6.2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 6.3);
  } catch (e) {}
}

function playTypeSound() {
  if (!soundOn) return;
  const c = audio();
  if (!c) return;
  try {
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420 + Math.random() * 80, t);
    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  } catch (e) {}
}

function animateEyeSequence() {
  return new Promise((resolve) => {
    const stage = $("winEyeStage");
    const lidTop = $("winLidTop");
    const lidBottom = $("winLidBottom");
    const blink = $("winEyeBlink");
    const pupil = $("winPupil");

    const tOpen = 2400;   // 2.4s para abrirse lentamente
    const tHold = 2200;   // 2.2s mirando fijamente al jugador
    const tClose = 1800;  // 1.8s para volver a cerrarse
    const startTime = performance.now();

    function setEyeProgress(progress, elapsed) {
      // progress: 0 (cerrado) a 1 (completamente abierto)
      const clamped = Math.max(0, Math.min(1, progress));
      const openPct = (clamped * 49).toFixed(2);
      const topPct = (-clamped * 110).toFixed(2);
      const botPct = (clamped * 110).toFixed(2);
      const blinkOp = (1 - clamped).toFixed(3);

      if (stage) stage.style.setProperty("--eye-open", `${openPct}%`);
      if (lidTop) lidTop.style.setProperty("--lid-top-y", `${topPct}%`);
      if (lidBottom) lidBottom.style.setProperty("--lid-bottom-y", `${botPct}%`);
      if (blink) blink.style.setProperty("--blink-opacity", blinkOp);

      if (pupil) {
        // Mirada fija al frente, con un sutil micro-latido de presencia viva
        const breath = 1 + Math.sin(elapsed / 320) * 0.02 * clamped;
        pupil.style.transform = `translateX(0) scale(${breath.toFixed(4)})`;
      }
    }

    function easeInOutCubic(x) {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    function frame(now) {
      const elapsed = now - startTime;

      if (elapsed < tOpen) {
        const p = easeInOutCubic(elapsed / tOpen);
        setEyeProgress(p, elapsed);
        requestAnimationFrame(frame);
      } else if (elapsed < tOpen + tHold) {
        setEyeProgress(1, elapsed);
        requestAnimationFrame(frame);
      } else if (elapsed < tOpen + tHold + tClose) {
        const closeElapsed = elapsed - (tOpen + tHold);
        const p = 1 - easeInOutCubic(closeElapsed / tClose);
        setEyeProgress(Math.max(0, p), elapsed);
        requestAnimationFrame(frame);
      } else {
        setEyeProgress(0, elapsed);
        resolve();
      }
    }

    setEyeProgress(0, 0);
    requestAnimationFrame(frame);
  });
}

async function typewrite(element, text, speed = 40) {
  element.textContent = "";
  element.classList.add("typing");
  for (let i = 0; i < text.length; i++) {
    element.textContent += text[i];
    if (i % 2 === 0) playTypeSound();
    await sleep(speed);
  }
  element.classList.remove("typing");
}

async function playWinCinematic(winner, explanation) {
  const t = I18N[gameLang];
  const winTitleText = gameLang === "en" 
    ? `${winner.name} escaped the darkness` 
    : `${winner.name} escapó de la oscuridad`;

  const endScreen = $("end");
  const eyeOverlay = $("eyeOverlay");
  const endContent = $("endContent");
  const titleEl = $("endTitle");
  const textEl = $("endText");
  const againBtn = $("again");

  // 1. Pantalla en negro total
  endScreen.style.background = "#000000";
  titleEl.textContent = "";
  textEl.textContent = "";
  againBtn.style.opacity = "0";
  againBtn.style.pointerEvents = "none";
  againBtn.textContent = t.playAgain;

  endContent.hidden = true;
  eyeOverlay.hidden = false;
  eyeOverlay.style.opacity = "1";
  endScreen.hidden = false;

  // Pausa en negro antes de abrir el ojo
  await sleep(650);

  // 2. El ojo se abre lentamente, mirando al frente, y luego vuelve a cerrarse
  playEyeDrone();
  playQuestionWhisper();
  await animateEyeSequence();
  stopQuestionWhisper();

  // Pausa en negro tras cerrarse el ojo
  await sleep(500);
  eyeOverlay.style.transition = "opacity 0.6s ease";
  eyeOverlay.style.opacity = "0";
  await sleep(600);
  eyeOverlay.hidden = true;

  // 3. Aparece el texto escribiéndose
  endContent.hidden = false;
  await sleep(350);

  // Escribir: "$jugador escapó de la oscuridad"
  await typewrite(titleEl, winTitleText, 45);
  await sleep(400);

  // Escribir la breve explicación de por qué
  await typewrite(textEl, explanation, 35);
  await sleep(600);

  // Botón "Jugar de nuevo" aparece suavemente
  againBtn.style.transition = "opacity 0.8s ease";
  againBtn.style.opacity = "1";
  againBtn.style.pointerEvents = "auto";
  againBtn.focus();
}

function finish(winner) {
  const solo = players.length === 1;
  const t = I18N[gameLang];
  const explanation = solo ? t.soloWinText : t.multiWinText;
  playWinCinematic(winner, explanation);
}

function finishAllDead() {
  const solo = players.length === 1;
  const t = I18N[gameLang];
  $("eyeOverlay").hidden = true;
  $("endContent").hidden = false;
  $("endTitle").textContent = solo ? t.soloGameOverTitle : t.gameOverAllDeadTitle;
  $("endText").textContent = solo ? t.soloGameOverText : t.gameOverAllDeadText;
  $("again").textContent = t.playAgain;
  $("again").style.opacity = "1";
  $("again").style.pointerEvents = "auto";
  $("end").hidden = false;
  $("again").focus();
}

function finishLastSurvivor(winner) {
  const t = I18N[gameLang];
  const explanation = t.lastSurvivorText;
  playWinCinematic(winner, explanation);
}

