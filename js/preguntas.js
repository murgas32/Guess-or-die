// ---- Seleccion de preguntas con dificultad progresiva ----
// Cada pregunta tiene difficulty 1 (facil), 2 (media) o 3 (dificil).
// El tablero se divide en tres tramos; mientras mas avanza el peon, mas dificiles las preguntas.
// Hay un mazo barajado por nivel: no se repiten preguntas hasta agotar ese nivel.
const DIFFICULTY_LEVELS = [1, 2, 3];
const OFF_TIER_CHANCE = 0.2; // probabilidad de salirse un nivel del tramo (da variedad)

let questionDecks = { 1: [], 2: [], 3: [] };

function resetQuestionDecks() {
  questionDecks = { 1: [], 2: [], 3: [] };
}

// Nivel base segun la casilla donde esta el peon (tercios del tablero).
function tierForProgress(progress) {
  const third = BOARD_SIZE / 3;
  if (progress < third) return 1;
  if (progress < third * 2) return 2;
  return 3;
}

function questionsAvailable() {
  return typeof QUESTIONS !== "undefined" && QUESTIONS.length > 0;
}

// Saca una pregunta del mazo de un nivel; si esta vacio lo rebaraja.
// Devuelve undefined si ese nivel no tiene preguntas.
function drawFromLevel(level) {
  if (!questionDecks[level].length) {
    questionDecks[level] = shuffle(QUESTIONS.filter((q) => q.difficulty === level));
  }
  return questionDecks[level].pop();
}

// Prueba el nivel pedido y, si no tiene preguntas, los demas niveles (el mas cercano primero).
function drawNearLevel(level) {
  const byDistance = DIFFICULTY_LEVELS.slice().sort((a, b) => Math.abs(a - level) - Math.abs(b - level));
  for (const l of byDistance) {
    const q = drawFromLevel(l);
    if (q) return q;
  }
  return undefined;
}

function getNextQuestion(p) {
  if (!questionsAvailable()) return undefined;
  let level = tierForProgress(p ? p.progress : 0);
  if (Math.random() < OFF_TIER_CHANCE) {
    const neighbours = [level - 1, level + 1].filter((l) => l >= 1 && l <= 3);
    level = pick(neighbours);
  }
  return drawNearLevel(level);
}

// LIMBO: siempre del nivel mas dificil. Comparte mazo con las preguntas normales de nivel 3,
// asi nunca se repite una pregunta que acaba de salir.
function getLimboQuestion() {
  if (!questionsAvailable()) return undefined;
  return drawNearLevel(3);
}
