const LABELS = ["A", "B", "C", "D"];
const stripLabel = (t) => (t || "").replace(/^[A-D]\)\s*/, "").trim();

function buildChoices(q) {
  const es = (gameLang === "es") && Array.isArray(q.options_es);
  const baseOptions = (es && q.options_es.length === 4) ? q.options_es : q.options;
  const items = q.options.map((o, i) => ({
    text: stripLabel(baseOptions[i] || o),
    correct: o.trim()[0] === q.correct_letter,
  }));
  shuffle(items);
  return items.map((it, i) => ({
    letter: LABELS[i],
    text: `${LABELS[i]}) ${it.text}`,
    correct: it.correct
  }));
}

// Handles trivia encounters: standard questions or life-or-death LIMBO
async function askQuestion(p, isLimbo = false) {
  const front = $("front"), card = $("frontCard"), body = $("frontBody"), btn = $("frontBtn");
  const timerWrap = $("frontTimerWrap"), timerBar = $("timerBar"), timerText = $("timerText");

  body.innerHTML = "";
  btn.hidden = true;

  const q = isLimbo ? getLimboQuestion() : getNextQuestion(p);
  if (!q) {
    await showBannerScene("!", I18N[gameLang].noQuestionsTitle, I18N[gameLang].noQuestionsText, "Q");
    return;
  }

  setFx(isLimbo ? "limbo" : "Q");
  card.className = `front-card ${isLimbo ? "t-L fx-limbo" : "t-Q fx-Q"}`;

  // Check CAS-05: The Cursed Whisper
  let isCursed = false;
  if (p.cursedWhisper) {
    p.cursedWhisper = false;
    isCursed = true;
    p.shield = false; // The curse pierces all shields
    log(I18N[gameLang].cursedLog(p.name));
  }

  let timerInterval = null;
  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerWrap.hidden = true;
    timerWrap.classList.remove("urgent");
    stopQuestionWhisper();
    stopQuestionAudio();
  };

  const open = () => {
    front.hidden = false;
    void front.offsetWidth;
    $("game").classList.add("to-front");
    front.classList.add("show");
    playQuestionWhisper();
  };

  const close = async () => {
    stopTimer();
    stopQuestionWhisper();
    stopQuestionAudio();
    front.classList.remove("show", "win", "fail");
    card.classList.remove("hit");
    $("game").classList.remove("to-front");
    await sleep(600);
    $("game").classList.remove("scene-Q", "scene-B", "scene-P", "scene-limbo");
    front.hidden = true;
    body.innerHTML = "";
  };

  if (isLimbo) {
    if (typeof renderQuestionEnemy === "function") {
      renderQuestionEnemy(q.category, true);
    } else {
      $("frontIcon").innerHTML = '<span class="limbo-icon">&#x2620;</span>';
    }
    $("frontTitle").innerHTML = `<span class="limbo-title">${I18N[gameLang].limboTitle}</span><span class="limbo-subtitle">${p.name} &mdash; ${I18N[gameLang].limboSubtitle}</span>`;
  } else {
    const catName = (CATEGORY_NAMES[gameLang] && CATEGORY_NAMES[gameLang][q.category]) || q.category;
    if (typeof renderQuestionEnemy === "function") {
      renderQuestionEnemy(q.category, false);
    } else {
      $("frontIcon").textContent = "?";
    }
    $("frontTitle").textContent = `${p.name} \u2014 ${catName.toUpperCase()}`;
  }

  const isEs = (gameLang === "es");
  const primaryText = isEs ? q.question_es : q.question_en;
  const secondaryText = isEs ? q.question_en : q.question_es;
  const n = primaryText.split(" ").length;

  const choices = buildChoices(q);
  const correctChoice = choices.find((c) => c.correct) || choices[0];
  const correctLetter = correctChoice.letter;
  const answerText = correctChoice.text;
  const answerPrimary = answerText;

  const introWarning = isLimbo ? `<div class="limbo-warning">${I18N[gameLang].limboWarning}</div>` : "";

  $("frontText").innerHTML =
    introWarning +
    `<span class="q-en notranslate" translate="no">${words(primaryText)}</span>` +
    `<button type="button" class="translate-btn" id="translateBtn">${I18N[gameLang].translateBtnShow}</button>` +
    `<span class="q-es-box" id="qEsBox" hidden></span>`;

  const tBtn = $("translateBtn"), esBox = $("qEsBox");
  tBtn.addEventListener("click", () => {
    const show = esBox.hidden;
    esBox.hidden = !show;
    esBox.textContent = show ? secondaryText : "";
    tBtn.textContent = show ? I18N[gameLang].translateBtnHide : I18N[gameLang].translateBtnShow;
  });

  const opts = document.createElement("div");
  opts.className = "q-options";
  const feedback = document.createElement("p");
  feedback.className = "q-feedback";

  body.appendChild(opts);
  body.appendChild(feedback);
  open();

  await new Promise((resolveQuestion) => {
    let resolved = false;

    // Handle answer selection
    const handleSelect = async (b) => {
      if (resolved) return;
      resolved = true;
      stopTimer();

      opts.querySelectorAll(".q-opt-btn").forEach((x) => (x.disabled = true));
      const correctBtn = opts.querySelector(`[data-letter="${correctLetter}"]`);

      if (b && b.dataset.letter === correctLetter) {
        // CORRECT ANSWER
        b.classList.add("correct");
        if (isCursed) {
          p.skipTurn = true;
          log(I18N[gameLang].cursedVictimLog(p.name));
        }
        feedback.textContent = isLimbo ? I18N[gameLang].limboEscaped : I18N[gameLang].correctFeedback;
        feedback.className = "q-feedback correct";
        front.classList.add("win");
        log(isLimbo ? I18N[gameLang].limboEscapedLog(p.name) : I18N[gameLang].answeredCorrectLog(p.name));
        await sleep(isLimbo ? 1100 : 850);
        await close();
        resolveQuestion();
      } else {
        // WRONG ANSWER
        if (b) b.classList.add("wrong");
        if (correctBtn) correctBtn.classList.add("correct");

        if (isCursed) {
          p.skipTurn = true;
          log(I18N[gameLang].cursedVictimLog(p.name));
        }

        if (p.shield && !isCursed) {
          // Protected by Spectral Shield
          p.shield = false;
          feedback.textContent = isLimbo
            ? I18N[gameLang].limboShieldSaved(answerPrimary)
            : I18N[gameLang].wrongFeedbackShield(answerPrimary);
          feedback.className = "q-feedback correct";
          log(isLimbo ? I18N[gameLang].limboShieldLog(p.name) : I18N[gameLang].failedSaltLog(p.name));
          await sleep(1800);
          await close();
          resolveQuestion();
        } else if (isLimbo) {
          // LIMBO LIFE OR DEATH: INSTANT DEATH
          p.failures = 3;
          p.alive = false;
          feedback.textContent = I18N[gameLang].limboDied(answerPrimary);
          feedback.className = "q-feedback wrong";
          front.classList.add("fail");
          card.classList.add("hit");
          log(I18N[gameLang].limboDiedLog(p.name));
          renderTokens(p.id);
          renderOrder(p.id);

          await triggerScreamer(q.category);
          await close();
          resolveQuestion();
        } else {
          // Standard question failure: add strike, reset to start or anchor
          p.failures++;
          if (p.anchor && p.anchor > 0) {
            const savedAnchor = p.anchor;
            p.anchor = 0;
            p.progress = savedAnchor;
            renderTokens(p.id);
            log(I18N[gameLang].anchorSaved(savedAnchor));
          } else {
            p.progress = 0;
            renderTokens(p.id);
          }

          if (p.failures >= 3) {
            p.alive = false;
            feedback.textContent = I18N[gameLang].thirdFailureDeath(answerPrimary);
            log(I18N[gameLang].playerDiedLog(p.name));
          } else {
            const livesLeft = 3 - p.failures;
            feedback.textContent = I18N[gameLang].wrongFeedbackLives(answerPrimary, livesLeft);
            log(I18N[gameLang].failedLogLives(p.name, p.failures));
          }
          feedback.className = "q-feedback wrong";
          front.classList.add("fail");
          card.classList.add("hit");
          renderOrder(p.id);

          await triggerScreamer(q.category);
          await close();
          resolveQuestion();
        }
      }
    };

    // Handle time expiration
    const handleTimeout = async () => {
      if (resolved) return;
      resolved = true;
      stopTimer();

      opts.querySelectorAll(".q-opt-btn").forEach((x) => (x.disabled = true));
      const correctBtn = opts.querySelector(`[data-letter="${correctLetter}"]`);
      if (correctBtn) correctBtn.classList.add("correct");

      if (isCursed) {
        p.skipTurn = true;
        log(I18N[gameLang].cursedVictimLog(p.name));
      }

      if (p.shield && !isCursed) {
        p.shield = false;
        feedback.textContent = isLimbo
          ? I18N[gameLang].limboShieldSaved(answerPrimary)
          : I18N[gameLang].timeExpiredFeedbackShield(answerPrimary);
        feedback.className = "q-feedback correct";
        log(isLimbo ? I18N[gameLang].limboShieldLog(p.name) : I18N[gameLang].failedSaltLog(p.name));
        await sleep(1800);
        await close();
        resolveQuestion();
      } else if (isLimbo) {
        // LIMBO TIMEOUT: INSTANT DEATH
        p.failures = 3;
        p.alive = false;
        feedback.textContent = I18N[gameLang].limboTimeoutDied(answerPrimary);
        feedback.className = "q-feedback wrong";
        front.classList.add("fail");
        card.classList.add("hit");
        log(I18N[gameLang].limboDiedLog(p.name));
        renderTokens(p.id);
        renderOrder(p.id);

        await triggerScreamer(q.category);
        await close();
        resolveQuestion();
      } else {
        p.failures++;
        if (p.anchor && p.anchor > 0) {
          const savedAnchor = p.anchor;
          p.anchor = 0;
          p.progress = savedAnchor;
          renderTokens(p.id);
          log(I18N[gameLang].anchorSaved(savedAnchor));
        } else {
          p.progress = 0;
          renderTokens(p.id);
        }

        if (p.failures >= 3) {
          p.alive = false;
          feedback.textContent = I18N[gameLang].timeExpiredDeath(answerPrimary);
          log(I18N[gameLang].playerDiedLog(p.name));
        } else {
          const livesLeft = 3 - p.failures;
          feedback.textContent = I18N[gameLang].timeExpiredFeedbackLives(answerPrimary, livesLeft);
          log(I18N[gameLang].failedLogLives(p.name, p.failures));
        }
        feedback.className = "q-feedback wrong";
        front.classList.add("fail");
        card.classList.add("hit");
        renderOrder(p.id);

        await triggerScreamer(q.category);
        await close();
        resolveQuestion();
      }
    };

    // Calculate effective timer (Check CAS-03: Time Pressure)
    let effectiveSeconds = timerSeconds;
    let isPressured = false;
    if (p.timePressure) {
      p.timePressure = false;
      isPressured = true;
      effectiveSeconds = Math.max(5, Math.floor(timerSeconds > 0 ? timerSeconds / 2 : 10));
      log(I18N[gameLang].timePressureLog(p.name));
    }

    // Countdown: it starts once the options are visible (no need to wait for whispers to end)
    let timerStarted = false;
    const beginCountdown = () => {
      if (timerStarted || resolved || effectiveSeconds <= 0) return;
      timerStarted = true;
      startQuestionAudio(q.category, effectiveSeconds);
      const totalMs = effectiveSeconds * 1000;
      const startAt = performance.now();
      timerInterval = setInterval(() => {
        const remainingMs = Math.max(0, totalMs - (performance.now() - startAt));
        timerBar.style.width = `${(remainingMs / totalMs) * 100}%`;
        const label = `${Math.ceil(remainingMs / 1000)}s`;
        if (timerText.textContent !== label) timerText.textContent = label;
        if (remainingMs <= 5000 || isPressured) timerWrap.classList.add("urgent");
        if (remainingMs <= 0) handleTimeout();
      }, 100);
    };

    const startUnlimited = () => {
      if (timerStarted || resolved) return;
      timerStarted = true;
      startQuestionAudio(q.category, 0);
    };

    let countdownTriggered = false;
    const triggerCountdown = () => {
      if (countdownTriggered || resolved) return;
      countdownTriggered = true;
      if (effectiveSeconds > 0) {
        beginCountdown();
      } else {
        startUnlimited();
      }
    };

    if (effectiveSeconds > 0) {
      timerWrap.hidden = false;
      timerWrap.classList.toggle("urgent", isPressured || effectiveSeconds <= 5);
      timerBar.style.width = "100%";
      timerText.textContent = `${effectiveSeconds}s`;
    }

    // Build answer buttons
    choices.forEach((choice, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "q-opt-btn notranslate";
      b.setAttribute("translate", "no");
      b.textContent = choice.text;
      b.dataset.letter = choice.letter;
      b.style.animationDelay = `${(0.35 + n * 0.05 + idx * 0.12).toFixed(2)}s`;
      b.addEventListener("click", () => handleSelect(b));
      opts.appendChild(b);
    });

    const optionsDurationMs = Math.round((0.35 + n * 0.05 + 3 * 0.12 + 0.6) * 1000);
    if (opts.lastElementChild) {
      opts.lastElementChild.addEventListener("animationend", triggerCountdown, { once: true });
    }
    setTimeout(triggerCountdown, optionsDurationMs + 300);

    // Check BEN-05: Wisdom Whisper (50/50 effect banishing 2 incorrect options)
    if (p.fiftyFifty) {
      p.fiftyFifty = false;
      const wrongButtons = Array.from(opts.querySelectorAll(".q-opt-btn")).filter(
        (b) => b.dataset.letter !== correctLetter
      );
      wrongButtons.sort(() => Math.random() - 0.5);
      wrongButtons.slice(0, 2).forEach((b) => {
        b.disabled = true;
        b.classList.add("banished-option");
      });
      log(I18N[gameLang].fiftyFiftyLog(p.name));
    }
  });
}

// Landing scene: camera tilts up, encounter resolves, camera tilts back down.
async function land(p, index) {
  if (index >= BOARD_SIZE - 1) return finish(p);
  const type = currentLayout[index];
  if (type === "S" || type === "M") return;

  if (type === "L") {
    // Dedicated LIMBO tile!
    log(I18N[gameLang].limboLandLog(p.name));
    await askQuestion(p, true);
    return;
  }

  if (type === "Q") {
    if (p.skipQ) {
      p.skipQ = false;
      await showBannerScene("\u2026", I18N[gameLang].whispersFadeTitle, I18N[gameLang].whispersFadeText, "Q");
      return;
    }
    await askQuestion(p, false);
    return;
  }

  if (type === "P") {
    // Regular punishments (filtered for solo mode if needed)
    const pool = EFFECTS.P.filter((e) => !(e.multiOnly && players.length === 1));
    const effect = pick(pool);
    const info = I18N[gameLang].effects[effect.id];
    log(`${p.name}: ${info.title}.`);
    await showBannerScene("\u2020", info.title, info.text, "P");
    if (effect) await effect.run(p);
    return;
  }

  if (type === "B") {
    const effect = pick(EFFECTS.B);
    const info = I18N[gameLang].effects[effect.id];
    log(`${p.name}: ${info.title}.`);
    await showBannerScene("+", info.title, info.text, "B");
    if (effect) await effect.run(p);
    return;
  }
}

async function play() {
  order = players.length > 1 ? await rollOff(players) : players.slice();
  if (players.length > 1) log(I18N[gameLang].firstGoes(order[0].name));
  let turn = 0;
  while (true) {
    // Check if any players are alive
    const alive = players.filter((pl) => pl.alive);
    if (alive.length === 0) {
      return finishAllDead();
    }
    if (players.length > 1 && alive.length === 1) {
      return finishLastSurvivor(alive[0]);
    }

    const p = order[turn % order.length];
    if (!p.alive) {
      // Dead spectator: skip their turn immediately
      turn++;
      continue;
    }

    renderOrder(p.id);
    if (p.skipTurn) {
      p.skipTurn = false;
      say(I18N[gameLang].heldInPlace(p.name));
      log(I18N[gameLang].losesTurn(p.name));
      await sleep(1800);
      turn++;
      continue;
    }

    const v = await askRoll(p, I18N[gameLang].rollPrompt);
    log(I18N[gameLang].rolled(p.name, v));
    await move(p, v);
    if (p.alive && p.progress >= BOARD_SIZE - 1) return finish(p);

    await land(p, p.progress);
    if (p.alive && p.progress >= BOARD_SIZE - 1) return finish(p);

    // Re-check alive counts after encounter
    const aliveAfter = players.filter((pl) => pl.alive);
    if (aliveAfter.length === 0) {
      return finishAllDead();
    }
    if (players.length > 1 && aliveAfter.length === 1) {
      return finishLastSurvivor(aliveAfter[0]);
    }

    turn++;
  }
}

