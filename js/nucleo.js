// Guess or Die - Atmospheric 3D Turn-based Horror Trivia Game

const BOARD_SIZE = 50;

// Fisher-Yates shuffle (Array.sort with random comparator is biased)
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Generate randomized board layout for each match:
// Casilla 0 (Tile 1): 'S' (Start / Salida in center)
// Casilla 49 (Tile 50): 'M' (Meta at outer rim)
// Casilla 24 (Tile 25): 'L' (Limbo midpoint landmark)
// Casilla 40 (Tile 41): 'L' (Limbo endgame peril)
// Remaining 46 tiles: 28 Questions ('Q'), 9 Benefits ('B'), 9 Punishments ('P').
// Questions outnumber benefits + punishments, and benefits and punishments are equal in number.
// The board is split in thirds (same tramos as the question difficulty) and each third gets
// 3 benefits and 3 punishments, so they are spread evenly instead of clumping in one area.
const LIMBO_TILES = [24, 40];
const SPECIALS_PER_THIRD = 3; // benefits (and punishments) in each third of the board

function generateRandomLayout() {
  const layout = new Array(BOARD_SIZE);
  layout[0] = "S";
  layout[BOARD_SIZE - 1] = "M";
  LIMBO_TILES.forEach((i) => { layout[i] = "L"; });

  const third = BOARD_SIZE / 3;
  const groups = [[], [], []];
  for (let i = 1; i < BOARD_SIZE - 1; i++) {
    if (!LIMBO_TILES.includes(i)) groups[Math.min(2, Math.floor(i / third))].push(i);
  }
  groups.forEach((tiles) => {
    const kinds = [
      ...Array(SPECIALS_PER_THIRD).fill("B"),
      ...Array(SPECIALS_PER_THIRD).fill("P"),
      ...Array(tiles.length - SPECIALS_PER_THIRD * 2).fill("Q")
    ];
    shuffle(kinds);
    tiles.forEach((tileIndex, k) => { layout[tileIndex] = kinds[k]; });
  });
  return layout;
}

let currentLayout = generateRandomLayout();
const COLORS = ["#d9b25a", "#8fb3c4", "#c0708a", "#8aa05c"];

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Your own screamer files go here, e.g. "assets/screamers/1.jpg" and "assets/screamers/1.mp3".
// While these lists are empty, the built-in face and a synthesized scream are used.
const SCREAMER_IMAGES = [];
const SCREAMER_SOUNDS = ["assets/sounds/screamer.wav"];

