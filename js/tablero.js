
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
// Rotation (x, y) that brings each face to the front of the cube.
const FACE_ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
let spinX = 0, spinY = 0, yaw = 0;

let players = [];
let order = [];
let tiles = [];

// Spiral geometry constants for the 50-tile Archimedean spiral board
const SPIRAL_CX = 340;
const SPIRAL_CY = 340;
const SPIRAL_R0 = 40;
const SPIRAL_W = 68;
const SPIRAL_B = SPIRAL_W / (2 * Math.PI);
const SPIRAL_A0 = (215 * Math.PI) / 180; // 215 deg so Tile 50 finishes at top-left ~10:30 o'clock

function getSpiralTileCoord(i) {
  if (i === 0) {
    return { x: SPIRAL_CX, y: SPIRAL_CY, rMid: 0, aMid: SPIRAL_A0, th1: 0, th2: 2 * Math.PI };
  }
  let turn = 0, n = 12, j = 0;
  if (i <= 12) {
    turn = 0; n = 12; j = i - 1;
  } else if (i <= 29) {
    turn = 1; n = 17; j = i - 13;
  } else {
    turn = 2; n = 20; j = i - 30;
  }
  const tBase = turn * 2 * Math.PI;
  const th1 = tBase + (j / n) * 2 * Math.PI;
  const th2 = tBase + ((j + 1) / n) * 2 * Math.PI;
  const thMid = (th1 + th2) / 2;
  const aMid = SPIRAL_A0 + thMid;
  const rIn = SPIRAL_R0 + SPIRAL_B * thMid;
  const rOut = SPIRAL_R0 + SPIRAL_B * (thMid + 2 * Math.PI);
  const rMid = (rIn + rOut) / 2;
  const x = Math.round(SPIRAL_CX + rMid * Math.cos(aMid));
  const y = Math.round(SPIRAL_CY + rMid * Math.sin(aMid));
  return { x, y, rMid, aMid, th1, th2 };
}

function getSpiralTilePath(th1, th2) {
  const steps = 8;
  const pts = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const th = th1 + t * (th2 - th1);
    const r = SPIRAL_R0 + SPIRAL_B * th;
    const a = SPIRAL_A0 + th;
    const x = (SPIRAL_CX + r * Math.cos(a)).toFixed(1);
    const y = (SPIRAL_CY + r * Math.sin(a)).toFixed(1);
    pts.push(`${x} ${y}`);
  }
  for (let s = steps; s >= 0; s--) {
    const t = s / steps;
    const th = th1 + t * (th2 - th1);
    const r = SPIRAL_R0 + SPIRAL_B * (th + 2 * Math.PI);
    const a = SPIRAL_A0 + th;
    const x = (SPIRAL_CX + r * Math.cos(a)).toFixed(1);
    const y = (SPIRAL_CY + r * Math.sin(a)).toFixed(1);
    pts.push(`${x} ${y}`);
  }
  return "M " + pts.join(" L ") + " Z";
}

function getCasilla1Path() {
  const steps = 16;
  const pts = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const th = t * 2 * Math.PI;
    const r = SPIRAL_R0 + SPIRAL_B * th;
    const a = SPIRAL_A0 + th;
    const x = (SPIRAL_CX + r * Math.cos(a)).toFixed(1);
    const y = (SPIRAL_CY + r * Math.sin(a)).toFixed(1);
    pts.push(`${x} ${y}`);
  }
  return "M " + pts.join(" L ") + " Z";
}

// White dry-brush SVG emblems for each tile type
const GLYPHS = {
  Q: `<span class="pencil-glyph pg-q" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44">
          <g filter="url(#brushDry)" fill="#f5f3ee">
            <path d="M14.2 21.8 C12.6 15.2 17.8 7.8 26.4 8.2 C34.2 8.6 37.6 15.2 34.4 21.2 C32.2 25.3 27.6 26.8 26.6 31.2 L20.4 31.4 C20.6 25.6 25.2 23.4 27.2 20.2 C29.0 17.3 27.8 14.0 24.4 13.8 C20.8 13.6 18.8 17.0 19.4 21.4 Z"/>
            <path d="M18.6 10.6 C22.5 7.4 29.2 7.5 33.2 11.4" fill="none" stroke="#f5f3ee" stroke-width="1.3" stroke-dasharray="6 2.5 4 2" stroke-linecap="round"/>
            <path d="M20.4 35.4 C22.8 34.8 26.0 34.9 27.8 35.6 C28.2 37.4 28.0 39.4 27.2 40.8 C24.8 41.2 22.0 41.0 20.2 40.3 C19.8 38.6 19.9 36.8 20.4 35.4 Z"/>
          </g>
        </svg>
      </span>`,
  B: `<span class="pencil-glyph pg-b" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44">
          <g filter="url(#brushDry)" fill="#f5f3ee">
            <path d="M24 6.5 C27.8 11.8 29.2 16.0 27.6 19.6 C26.4 22.0 21.6 22.0 20.4 19.6 C18.8 16.0 20.2 11.8 24 6.5 Z"/>
            <path d="M18.2 23.2 L29.8 23.0 L29.2 39.2 L18.8 39.2 Z"/>
            <path d="M14.5 39.5 L33.5 39.5" fill="none" stroke="#f5f3ee" stroke-width="3.2" stroke-linecap="round"/>
          </g>
        </svg>
      </span>`,
  P: `<span class="pencil-glyph pg-p" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44">
          <g filter="url(#brushDry)">
            <polygon points="7.5,11.5 40.5,11.5 24,40.5" fill="none" stroke="#f5f3ee" stroke-width="4.2" stroke-linejoin="round"/>
            <path d="M15.8 20.5 Q24 14.5 32.2 20.5 Q24 26.5 15.8 20.5 Z" fill="none" stroke="#f5f3ee" stroke-width="2.6" stroke-linejoin="round"/>
            <circle cx="24" cy="20.5" r="3.2" fill="#f5f3ee"/>
          </g>
        </svg>
      </span>`,
  L: `<span class="pencil-glyph pg-l" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44">
          <g filter="url(#brushDry)" fill="#f5f3ee">
            <path d="M13.5 22.5 C13.5 12.8 34.5 12.8 34.5 22.5 C34.5 27.2 31.6 29.8 30.2 31.4 L30.2 37.5 L17.8 37.5 L17.8 31.4 C16.4 29.8 13.5 27.2 13.5 22.5 Z"/>
            <circle cx="19.5" cy="22.5" r="3.0" fill="#0a090b"/>
            <circle cx="28.5" cy="22.5" r="3.0" fill="#0a090b"/>
            <path d="M24 26.8 L22.2 30.2 L25.8 30.2 Z" fill="#0a090b"/>
            <line x1="21.0" y1="33.2" x2="21.0" y2="37.5" stroke="#0a090b" stroke-width="1.6"/>
            <line x1="24.0" y1="33.2" x2="24.0" y2="37.5" stroke="#0a090b" stroke-width="1.6"/>
            <line x1="27.0" y1="33.2" x2="27.0" y2="37.5" stroke="#0a090b" stroke-width="1.6"/>
          </g>
        </svg>
      </span>`,
  M: `<span class="pencil-glyph pg-m" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44">
          <g filter="url(#brushDry)">
            <polygon points="24,7.5 28.4,18.4 40.2,19.0 31.0,26.4 34.2,37.8 24,31.2 13.8,37.8 17.0,26.4 7.8,19.0 19.6,18.4" fill="#f5f3ee" stroke="#f5f3ee" stroke-width="1.5" stroke-linejoin="round"/>
            <circle cx="24" cy="23.8" r="3.5" fill="#040805"/>
          </g>
        </svg>
      </span>`,
  S: "",
};

function buildPedestal() {
  const ped = document.createElement("div");
  ped.className = "ped ped-eye";
  ped.innerHTML = `
    <div class="ped-eye-rim" aria-hidden="true"></div>
    <div class="ped-eye-top" aria-hidden="true">
      <div class="ped-eye-stage">
        <img src="assets/eye-sclera.png" alt="" class="gow-eye-sclera">
        <img src="assets/eye-pupil.png" alt="" class="gow-eye-pupil">
        <img src="assets/eye-eyelids.png" alt="" class="gow-eye-eyelids">
        <img src="assets/eye-blink.png" alt="" class="gow-eye-blink">
      </div>
    </div>
  `;
  return ped;
}

function buildBoard() {
  const board = $("board");
  board.innerHTML = "";
  tiles = [];

  // 1. Create SVG spiral board matching the logo's white-pencil-on-black style
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.id = "boardSvg";
  svg.setAttribute("viewBox", "0 0 680 680");
  svg.setAttribute("width", "680");
  svg.setAttribute("height", "680");

  let svgInner = `
    <defs>
      <filter id="chalkStroke" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="2" result="noise" seed="7" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="brushDry" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.18 0.06" numOctaves="3" seed="11" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <path id="arcTop" d="M 16,340 A 324,324 0 0 1 664,340" />
      <path id="arcBottom" d="M 664,340 A 324,324 0 0 1 16,340" />
    </defs>
    <circle cx="340" cy="340" r="338" fill="#000000" stroke="#e4e0d8" stroke-width="2.6" stroke-opacity="0.78" filter="url(#chalkStroke)" />
    <circle cx="340" cy="340" r="313" fill="none" stroke="#dcd8d0" stroke-width="1.1" stroke-dasharray="6,4,2,4" stroke-opacity="0.4" filter="url(#chalkStroke)" />
    <g fill="#e6e2da" fill-opacity="0.82" font-family="'Cinzel', Georgia, serif" font-size="13.5" font-weight="700" text-anchor="middle" dominant-baseline="middle" letter-spacing="14" filter="url(#chalkStroke)">
      <text><textPath href="#arcTop" startOffset="50%">GUESS</textPath></text>
      <text><textPath href="#arcBottom" startOffset="50%">OR DIE</textPath></text>
    </g>
  `;

  for (let i = 0; i < BOARD_SIZE; i++) {
    const type = currentLayout[i];
    const coord = getSpiralTileCoord(i);
    const num = i + 1;
    let path = "";
    let innerContent = "";

    if (type === "S") {
      path = getCasilla1Path();
      innerContent = `
        <circle cx="340" cy="340" r="44" fill="none" stroke="#e4e0d8" stroke-width="1.1" stroke-dasharray="3,4" stroke-opacity="0.55" filter="url(#chalkStroke)" />
      `;
    } else if (type === "M") {
      path = getSpiralTilePath(coord.th1, coord.th2);
      innerContent = `
        <text class="casilla-label meta" x="${coord.x}" y="${coord.y - 19}">META</text>
      `;
    } else if (type === "L") {
      path = getSpiralTilePath(coord.th1, coord.th2);
      innerContent = `
        <text class="casilla-label limbo" x="${coord.x}" y="${coord.y - 19}">LIMBO</text>
      `;
    } else {
      path = getSpiralTilePath(coord.th1, coord.th2);
      innerContent = ``;
    }

    const isSpecial = type === "L" || type === "M" || type === "S";
    const strokeCol = isSpecial ? "#f0ece4" : "#d8d4cc";
    const strokeOpacity = isSpecial ? "0.85" : "0.65";
    const strokeWidth = isSpecial ? "1.9" : "1.5";

    svgInner += `
      <g id="casilla-${num}" class="casilla-g type-${type}">
        <path class="casilla-path" d="${path}" fill="#000000" stroke="${strokeCol}" stroke-width="${strokeWidth}" stroke-opacity="${strokeOpacity}" filter="url(#chalkStroke)" />
        ${innerContent}
      </g>
    `;
  }

  svg.innerHTML = svgInner;
  board.appendChild(svg);

  // 2. Create HTML 3D tile anchors for pawns
  const boardTiles = document.createElement("div");
  boardTiles.id = "boardTiles";
  board.appendChild(boardTiles);

  for (let i = 0; i < BOARD_SIZE; i++) {
    const type = currentLayout[i];
    const coord = getSpiralTileCoord(i);
    const num = i + 1;
    const t = document.createElement("div");
    t.className = `tile-node t-${type}`;
    t.style.left = `${coord.x}px`;
    t.style.top = `${coord.y}px`;
    t.dataset.num = num;
    t.dataset.type = type;

    t.addEventListener("mouseenter", () => {
      t.classList.add("hovered");
      const g = $("casilla-" + num);
      if (g) g.classList.add("hovered");
    });
    t.addEventListener("mouseleave", () => {
      t.classList.remove("hovered");
      const g = $("casilla-" + num);
      if (g) g.classList.remove("hovered");
    });

    if (type === "S") {
      t.appendChild(buildPedestal());
    } else if (GLYPHS[type]) {
      const gw = document.createElement("div");
      gw.className = "glyph-wrap";
      gw.innerHTML = GLYPHS[type];
      t.appendChild(gw);
    }

    const tk = document.createElement("div");
    tk.className = "tokens";
    t.appendChild(tk);
    boardTiles.appendChild(t);
    tiles.push(tk);
  }
}

function buildDice() {
  const cube = $("cube");
  cube.innerHTML = "";
  for (let n = 1; n <= 6; n++) {
    const face = document.createElement("div");
    face.className = "face";
    PIPS[n].forEach((cell) => {
      const pip = document.createElement("span");
      pip.className = "pip";
      pip.style.gridArea = `${Math.ceil(cell / 3)} / ${((cell - 1) % 3) + 1}`;
      face.appendChild(pip);
    });
    cube.appendChild(face);
  }
  showFace(1, false);
}

// Shows face v on TOP of the cube; extra full turns make it tumble.
function showFace(v, tumble) {
  const [rx, ry] = FACE_ROT[v];
  if (tumble) { spinX += 720; spinY += 360; yaw = Math.round(Math.random() * 70 - 35); }
  $("cube").style.transform =
    `rotateY(${yaw}deg) rotateX(90deg) rotateX(${spinX + rx}deg) rotateY(${spinY + ry}deg)`;
}

function renderTokens(hopId) {
  tiles.forEach((tk) => (tk.innerHTML = ""));
  players.forEach((p) => {
    if (!p.alive) return; // Dead players are eliminated spectators; don't render on board
    const el = document.createElement("div");
    el.className = "token";
    el.style.setProperty("--c", p.color);
    el.title = `${p.name} (${Math.max(0, 3 - p.failures)} vidas)`;
    if (p.id === hopId) el.classList.add("hop");
    el.innerHTML = `<i class="pawn-shadow"></i><i class="pawn">${p.id + 1}</i>`;
    const targetIdx = Math.min(p.progress, BOARD_SIZE - 1);
    tiles[targetIdx].appendChild(el);
  });
}

function say(text) { $("msg").textContent = text; }

function log(text) {
  const li = document.createElement("li");
  li.textContent = text;
  $("log").prepend(li);
  while ($("log").children.length > 4) $("log").lastChild.remove();
}

function renderOrder(activeId) {
  const ol = $("order");
  ol.innerHTML = "";
  order.forEach((p) => {
    const li = document.createElement("li");
    const classes = [];
    if (p.id === activeId) classes.push("active");
    if (!p.alive) classes.push("dead-player");
    if (classes.length) li.className = classes.join(" ");

    let statusHtml = "";
    if (!p.alive) {
      statusHtml = `<span class="life-status dead">💀 ${I18N[gameLang].spectatorBadge}</span>`;
    } else {
      const remaining = Math.max(0, 3 - p.failures);
      let pips = "";
      for (let i = 0; i < 3; i++) {
        pips += i < remaining
          ? '<span class="life-dot on" title="Vida">🕯️</span>'
          : '<span class="life-dot off" title="Falla">💀</span>';
      }
      statusHtml = `<span class="life-status">${pips}</span>`;
    }

    li.innerHTML = `<span class="p-info"><i style="background:${p.color}"></i>${p.name}</span> ${statusHtml}`;
    ol.appendChild(li);
  });
}

// Waits for current player to press roll button, animates the die.
async function askRoll(p, prompt) {
  say(`${p.name}, ${prompt}.`);
  const btn = $("rollBtn");
  btn.textContent = I18N[gameLang].rollBtn;
  btn.disabled = false;
  btn.focus({ preventScroll: true });
  await new Promise((res) => btn.addEventListener("click", res, { once: true }));
  btn.disabled = true;
  playDiceSound();
  const value = 1 + Math.floor(Math.random() * 6);
  const dice = $("dice"), shadow = $("dieShadow");
  dice.classList.add("toss");
  shadow.classList.add("toss");
  showFace(value, true);
  await sleep(1100);
  dice.classList.remove("toss");
  shadow.classList.remove("toss");
  return value;
}

// Highest goes first. Tied players roll again among themselves.
async function rollOff(list) {
  const results = [];
  for (const p of list) {
    const v = await askRoll(p, I18N[gameLang].rollOrderPrompt);
    log(I18N[gameLang].rolled(p.name, v));
    results.push({ p, v });
  }
  const sorted = [];
  for (let v = 6; v >= 1; v--) {
    const group = results.filter((r) => r.v === v).map((r) => r.p);
    if (group.length === 1) sorted.push(group[0]);
    else if (group.length > 1) {
      say(I18N[gameLang].tie(v));
      await sleep(900);
      sorted.push(...(await rollOff(group)));
    }
  }
  return sorted;
}

async function move(p, steps) {
  for (let s = 0; s < steps; s++) {
    p.progress++;
    playFichaSound();
    renderTokens(p.id);
    await sleep(260);
    if (p.progress >= BOARD_SIZE - 1) break; // reached META
  }
}

function setLite(on) {
  $("game").classList.toggle("lite", on);
  $("qualityBtn").textContent = on ? I18N[gameLang].qualityLow : I18N[gameLang].qualityHigh;
}

