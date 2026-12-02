const IMAGE_ASSETS = [
  "assets/wall-brick.jpg", "assets/wall-eye.png", "assets/win-entity.png",
  "assets/eye-sclera.png", "assets/eye-pupil.png",
  "assets/eye-eyelids.png", "assets/eye-blink.png",
  "assets/textures/tex-doll-skin.jpg",
  "assets/textures/tex-horror-eye.jpg",
  "assets/textures/tex-burlap.jpg",
  "assets/textures/tex-dark-cloth.jpg",
  "assets/textures/tex-referee-cloth.jpg",
  "assets/textures/tex-watch-dial.jpg",
  "assets/textures/tex-bronze-rust.jpg",
  "assets/textures/tex-globe.jpg",
  "assets/textures/slate.jpg",
  "assets/textures/paper.jpg",
  "assets/textures/wood.jpg"
];
const preloadedImages = [];
const imagesReady = Promise.all(IMAGE_ASSETS.concat(SCREAMER_IMAGES).map((src) => {
  const img = new Image();
  img.src = src;
  preloadedImages.push(img);
  return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
}));

async function warmUp() {
  const game = $("game"), cover = $("cover"), scare = $("screamerOverlay");
  $("coverText").textContent = I18N[gameLang].preparing;
  cover.hidden = false;
  game.classList.add("warm", "scene-P");
  scare.hidden = false; // drawn once behind the cover so the first scare does not stutter
  await sleep(500);
  scare.hidden = true;
  game.classList.add("to-front");
  await sleep(700);
  game.classList.remove("to-front", "scene-P");
  await Promise.all([sleep(700), Promise.race([imagesReady, sleep(1500)])]);
  game.classList.remove("warm");
  cover.hidden = true;
}

function start(playerNames) {
  closeMenuModal();
  stopMenuMusic();
  stopQuestionWhisper();
  stopQuestionAudio();
  stopBenefitAudio();
  stopPunishmentAudio();
  currentLayout = generateRandomLayout();
  resetQuestionDecks();
  players = playerNames.map((name, i) => ({
    id: i,
    name: name,
    color: COLORS[i],
    progress: 0,
    failures: 0,
    alive: true,
    shield: false,
    skipQ: false,
    skipTurn: false,
    fiftyFifty: false,
    anchor: 0,
    timePressure: false,
    cursedWhisper: false,
  }));
  audio(); // created inside a click, so the browser allows the scream later
  $("menuBtn").textContent = I18N[gameLang].mainMenu;
  $("qualityBtn").textContent = I18N[gameLang].qualityHigh;
  $("soundBtn").textContent = I18N[gameLang].soundOn;
  $("rollBtn").textContent = I18N[gameLang].rollBtn;
  $("setup").hidden = true;
  $("game").hidden = false;
  buildBoard();
  buildDice();
  renderTokens();
  warmUp().then(play).catch((err) => console.error("Game loop error:", err));
}

