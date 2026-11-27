// ---- Sound Assets & System ----
const SOUND_FILES = {
  menu: "assets/sounds/song_menu.mp3",
  dice: "assets/sounds/dados.mp3",
  ficha: "assets/sounds/fichas.mp3",
  screamer: "assets/sounds/screamer.wav"
};

let audioCtx = null, soundOn = true;
let menuAudio = null;
let diceBuffer = null;
let fichaBuffer = null;
let screamerBuffer = null;
let buffersRequested = false;

function audio() {
  if (!audioCtx) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ } }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

const sfxPools = {};
function getSfxPool(src) {
  if (!sfxPools[src]) {
    sfxPools[src] = {
      next: 0,
      items: Array.from({ length: 4 }, () => {
        const a = new Audio(src);
        a.preload = "auto";
        return a;
      })
    };
  }
  return sfxPools[src];
}

function playFallback(src, volume) {
  const pool = getSfxPool(src);
  const a = pool.items[pool.next];
  pool.next = (pool.next + 1) % pool.items.length;
  a.volume = volume;
  a.currentTime = 0;
  a.play().catch(() => {});
}

let noiseBuffer = null;
function getNoiseBuffer(c) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, Math.floor(c.sampleRate * 0.35), c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.08));
    }
  }
  return noiseBuffer;
}

function loadSoundBuffers() {
  if (buffersRequested) return;
  const c = audio();
  if (!c) return;
  buffersRequested = true;
  getNoiseBuffer(c);
  Promise.all([
    fetch(SOUND_FILES.dice).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(decoded => { diceBuffer = decoded; }).catch(() => {}),
    fetch(SOUND_FILES.ficha).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(decoded => { fichaBuffer = decoded; }).catch(() => {}),
    fetch(SOUND_FILES.screamer).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(decoded => { screamerBuffer = decoded; }).catch(() => {})
  ]);
}

function initAudioSystem() {
  menuAudio = $("menuMusic") || new Audio(SOUND_FILES.menu);
  menuAudio.loop = true;
  menuAudio.volume = 0.825; // Incrementado un 50% (de 0.55 a 0.825)

  // Garantizar bucle continuo: cada que termine el sonido del menú, se repite
  menuAudio.addEventListener("ended", () => {
    if (soundOn && $("setup") && !$("setup").hidden) {
      menuAudio.currentTime = 0;
      menuAudio.play().catch(() => {});
    }
  });

  const startMenuPlayback = () => {
    loadSoundBuffers();
    if (soundOn && menuAudio && $("setup") && !$("setup").hidden && menuAudio.paused) {
      menuAudio.play().catch(() => {});
    }
  };

  // Intentar reproducción inmediata o en primera interacción (política autoplay del navegador)
  if (soundOn && $("setup") && !$("setup").hidden) {
    menuAudio.play().catch(() => {});
  }
  window.addEventListener("click", startMenuPlayback, { passive: true });
  window.addEventListener("keydown", startMenuPlayback, { passive: true });
  window.addEventListener("touchstart", startMenuPlayback, { passive: true });
}

function stopMenuMusic() {
  if (menuAudio) {
    menuAudio.pause();
    menuAudio.currentTime = 0;
  }
}

function playDiceSound() {
  if (!soundOn) return;
  const c = audio();
  if (c && diceBuffer) {
    try {
      const src = c.createBufferSource();
      const gain = c.createGain();
      gain.gain.value = 0.95;
      src.buffer = diceBuffer;
      src.connect(gain);
      gain.connect(c.destination);
      src.start(0);
      return;
    } catch (e) {}
  }
  playFallback(SOUND_FILES.dice, 0.95);
}

function playFichaSound() {
  if (!soundOn) return;
  const c = audio();
  if (c && fichaBuffer) {
    try {
      const src = c.createBufferSource();
      const gain = c.createGain();
      gain.gain.value = 0.85;
      src.buffer = fichaBuffer;
      src.connect(gain);
      gain.connect(c.destination);
      src.start(0);
      return;
    } catch (e) {}
  }
  playFallback(SOUND_FILES.ficha, 0.85);
}

// ---- Question Countdown Audios by Category ----
const QUESTION_AUDIO_CONFIG = {
  Sports: {
    src: "assets/sounds/question_sports.mp3",
    elemId: "qAudioSports",
    duration: 14.00
  },
  Geography: {
    src: "assets/sounds/question_geography.mp3",
    elemId: "qAudioGeography",
    duration: 19.96
  },
  History: {
    src: "assets/sounds/question_history.mp3",
    elemId: "qAudioHistory",
    duration: 20.07
  },
  Mathematics: {
    src: "assets/sounds/question_math.mp3",
    elemId: "qAudioMath",
    duration: 19.52
  }
};

let currentQuestionAudio = null;

function startQuestionAudio(category, effectiveSeconds) {
  if (!soundOn) return;
  stopQuestionAudio();

  const cfg = QUESTION_AUDIO_CONFIG[category] || QUESTION_AUDIO_CONFIG.History;
  const audio = $(cfg.elemId) || new Audio(cfg.src);
  audio.volume = 0.85;

  if (effectiveSeconds > 0) {
    // Adapta el audio a la duración exacta del temporizador (15s, 20s, 30s o presión temporal)
    const rate = cfg.duration / effectiveSeconds;
    const clampedRate = Math.max(0.15, Math.min(4.0, rate));
    audio.playbackRate = clampedRate;
    audio.defaultPlaybackRate = clampedRate;
    audio.loop = false;
    audio.currentTime = 0;
    audio.onplay = () => { audio.playbackRate = clampedRate; };
    // Si concluye ligeramente antes del tiempo de vela, se reinicia suavemente
    audio.onended = () => {
      if (currentQuestionAudio === audio) {
        audio.currentTime = 0;
        audio.playbackRate = clampedRate;
        audio.play().catch(() => {});
      }
    };
  } else {
    // Si lo pone en ilimitado (sin límite), el audio se repite infinitamente
    audio.playbackRate = 1.0;
    audio.defaultPlaybackRate = 1.0;
    audio.loop = true;
    audio.currentTime = 0;
    audio.onended = () => {
      if (currentQuestionAudio === audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    };
  }

  currentQuestionAudio = audio;
  audio.play().catch(() => {});
}

function stopQuestionAudio() {
  if (currentQuestionAudio) {
    currentQuestionAudio.pause();
    currentQuestionAudio.currentTime = 0;
    currentQuestionAudio.onended = null;
    currentQuestionAudio = null;
  }
}

// ---- Event & Question Atmosphere Audios ----
let currentBenefitAudio = null;
let currentPunishmentAudio = null;
let currentWhisperAudio = null;

function playBenefitAudio() {
  if (!soundOn) return;
  stopBenefitAudio();
  const a = $("audioBenefit") || new Audio("assets/sounds/benefit.mp3");
  a.currentTime = 0;
  a.volume = 0.85;
  a.play().catch(() => {});
  currentBenefitAudio = a;
}

function stopBenefitAudio() {
  if (currentBenefitAudio) {
    currentBenefitAudio.pause();
    currentBenefitAudio.currentTime = 0;
    currentBenefitAudio = null;
  }
}

function playPunishmentAudio() {
  if (!soundOn) return;
  stopPunishmentAudio();
  const a = $("audioPunishment") || new Audio("assets/sounds/punishment.mp3");
  a.currentTime = 0;
  a.volume = 0.85;
  a.play().catch(() => {});
  currentPunishmentAudio = a;
}

function stopPunishmentAudio() {
  if (currentPunishmentAudio) {
    currentPunishmentAudio.pause();
    currentPunishmentAudio.currentTime = 0;
    currentPunishmentAudio = null;
  }
}

function playQuestionWhisper() {
  if (!soundOn) return;
  stopQuestionWhisper();
  const a = $("audioWhisperQ") || new Audio("assets/sounds/whisper_question.mp3");
  a.currentTime = 0;
  a.volume = 0.95;
  a.play().catch(() => {});
  currentWhisperAudio = a;
}

function stopQuestionWhisper() {
  if (currentWhisperAudio) {
    currentWhisperAudio.pause();
    currentWhisperAudio.currentTime = 0;
    currentWhisperAudio.onended = null;
    currentWhisperAudio = null;
  }
  const el = $("audioWhisperQ");
  if (el) {
    el.pause();
    el.currentTime = 0;
    el.onended = null;
  }
}

function playScream() {
  if (!soundOn) return;

  // 1. Reproducción de cero latencia del buffer de audio decodificado
  const c = audio();
  let bufferPlayed = false;
  if (c && screamerBuffer) {
    try {
      const src = c.createBufferSource();
      const gain = c.createGain();
      src.buffer = screamerBuffer;
      gain.gain.setValueAtTime(1.0, c.currentTime);
      src.connect(gain);
      gain.connect(c.destination);
      src.start(0);
      bufferPlayed = true;
    } catch (e) {}
  }

  // 2. Elemento de audio precargado como respaldo inmediato
  if (!bufferPlayed) {
    try {
      const a = $("audioScreamer");
      if (a) {
        a.currentTime = 0;
        a.volume = 1.0;
        a.play().catch(() => {});
      } else {
        const soundFile = SCREAMER_SOUNDS.length
          ? SCREAMER_SOUNDS[Math.floor(Math.random() * SCREAMER_SOUNDS.length)]
          : "assets/sounds/screamer.wav";
        const audioObj = new Audio(soundFile);
        audioObj.volume = 1.0;
        audioObj.play().catch(() => {});
      }
    } catch (e) {}
  }

  // 3. Capa física de refuerzo sintético (sub-bass visceral que retumba en el pecho + distorsión abrasiva)
  if (c) {
    try {
      const t = c.currentTime;
      // Sub-bass thump súbito (golpe sordo)
      const subOsc = c.createOscillator();
      const subGain = c.createGain();
      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(130, t);
      subOsc.frequency.exponentialRampToValueAtTime(28, t + 0.45);
      subGain.gain.setValueAtTime(0.85, t);
      subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      subOsc.connect(subGain);
      subGain.connect(c.destination);
      subOsc.start(t);
      subOsc.stop(t + 0.75);

      // Desgarro ruidoso de choque transitorio
      
      const noise = c.createBufferSource();
      noise.buffer = getNoiseBuffer(c);
      const band = c.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.setValueAtTime(3400, t);
      band.Q.value = 2.8;
      const noiseGain = c.createGain();
      noiseGain.gain.setValueAtTime(0.65, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      noise.connect(band);
      band.connect(noiseGain);
      noiseGain.connect(c.destination);
      noise.start(t);
    } catch (e) {}
  }
}

