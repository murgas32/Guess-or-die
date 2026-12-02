// Guess or Die - Photorealistic Textured Pseudo-3D Horror Characters & Controlled FNaF Screamers
// Built from scratch using real material textures (assets/textures/*), chiaroscuro horror lighting,
// recessed sockets, seamless neck/shoulder hierarchy, and articulated 3D shoulder-grabbing limbs.

const CATEGORY_TO_CHAR = {
  History: "cronista",
  Sports: "arbitro",
  Geography: "cartografo",
  Mathematics: "contador"
};

const CHAR_KEYS = ["cronista", "arbitro", "cartografo", "contador"];

const CHAR_TEXTURE_PATHS = {
  skin: "assets/textures/tex-doll-skin.jpg",
  eye: "assets/textures/tex-horror-eye.jpg",
  burlap: "assets/textures/tex-burlap.jpg",
  darkCloth: "assets/textures/tex-dark-cloth.jpg",
  referee: "assets/textures/tex-referee-cloth.jpg",
  watch: "assets/textures/tex-watch-dial.jpg",
  bronze: "assets/textures/tex-bronze-rust.jpg",
  globe: "assets/textures/tex-globe.jpg",
  slate: "assets/textures/slate.jpg",
  paper: "assets/textures/paper.jpg",
  wood: "assets/textures/wood.jpg"
};

const loadedTex = {};
let texLoadPromise = null;

function loadCharacterTextures() {
  if (texLoadPromise) return texLoadPromise;
  const entries = Object.entries(CHAR_TEXTURE_PATHS);
  texLoadPromise = Promise.all(entries.map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      loadedTex[key] = img;
      resolve();
    };
    img.onerror = () => resolve();
    img.src = src;
  })));
  return texLoadPromise;
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function drawTextureFill(ctx, tex, x, y, w, h, alpha = 1, tint = null) {
  ctx.save();
  if (tex && tex.complete && tex.naturalWidth > 0) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(tex, x, y, w, h);
  }
  if (tint) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = tint;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

// Chiaroscuro horror lighting (harsh top-front spotlight + deep pitch-black perimeter shadow, source-atop safe)
function applyHorrorLighting(ctx, w, h, lightX = 0.46, lightY = 0.30, darkAlpha = 0.90) {
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const g = ctx.createRadialGradient(
    w * lightX, h * lightY, Math.min(w, h) * 0.04,
    w * 0.5, h * 0.48, Math.max(w, h) * 0.54
  );
  g.addColorStop(0, "rgba(255, 246, 232, 0.14)");
  g.addColorStop(0.35, "rgba(0, 0, 0, 0)");
  g.addColorStop(0.75, `rgba(6, 3, 3, ${(darkAlpha * 0.58).toFixed(2)})`);
  g.addColorStop(1, `rgba(3, 1, 1, ${darkAlpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawBloodSplatter(ctx, cx, cy, size, drips = 4) {
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, size);
  g.addColorStop(0, "rgba(72, 2, 5, 0.95)");
  g.addColorStop(0.6, "rgba(45, 1, 3, 0.85)");
  g.addColorStop(1, "rgba(20, 0, 2, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < drips; i++) {
    const dx = (i - (drips - 1) / 2) * (size * 0.42);
    const len = size * (1.2 + ((i * 37) % 10) * 0.16);
    ctx.fillStyle = "rgba(62, 2, 4, 0.88)";
    ctx.beginPath();
    ctx.moveTo(cx + dx - 2.5, cy);
    ctx.quadraticCurveTo(cx + dx, cy + len, cx + dx + 0.8, cy + len);
    ctx.quadraticCurveTo(cx + dx + 2.5, cy + len * 0.5, cx + dx + 2, cy);
    ctx.fill();
  }
  ctx.restore();
}

// Recessed, deep-set horror eye using tex-horror-eye.jpg inside an anatomical bruised socket
function paintRealEyeCanvas(w, h, darkTint = null) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");
  const cx = w / 2, cy = h / 2;
  const rx = w * 0.42, ry = h * 0.34;

  // Deep bruised orbital hollow around the eye
  const socket = ctx.createRadialGradient(cx, cy, rx * 0.3, cx, cy, Math.min(w, h) * 0.49);
  socket.addColorStop(0, "rgba(4, 1, 1, 0.95)");
  socket.addColorStop(0.65, "rgba(10, 3, 2, 0.78)");
  socket.addColorStop(1, "rgba(5, 2, 2, 0)");
  ctx.fillStyle = socket;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  // Almond-shaped eye opening (more realistic and sinister than a circle)
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.quadraticCurveTo(cx, cy - ry * 1.35, cx + rx, cy);
  ctx.quadraticCurveTo(cx, cy + ry * 1.25, cx - rx, cy);
  ctx.closePath();
  ctx.clip();

  if (loadedTex.eye) {
    const pad = w * 0.14;
    ctx.drawImage(loadedTex.eye, -pad, -pad, w + pad * 2, h + pad * 2);
  } else {
    ctx.fillStyle = "#c9b598";
    ctx.fillRect(0, 0, w, h);
  }

  if (darkTint) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = darkTint;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  }

  // Heavy upper eyelid shadow & corner darkness so eye sits deep inside skull
  const lid = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  lid.addColorStop(0, "rgba(3, 1, 1, 0.96)");
  lid.addColorStop(0.32, "rgba(5, 2, 2, 0.45)");
  lid.addColorStop(0.75, "rgba(5, 2, 2, 0.2)");
  lid.addColorStop(1, "rgba(3, 1, 1, 0.88)");
  ctx.fillStyle = lid;
  ctx.fillRect(0, 0, w, h);

  const rim = ctx.createRadialGradient(cx, cy, rx * 0.35, cx, cy, rx);
  rim.addColorStop(0, "rgba(0,0,0,0)");
  rim.addColorStop(1, "rgba(8, 2, 2, 0.82)");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  return c;
}

// Separate realistic neck canvas (rendered behind torso collar & behind head!)
function paintNeckCanvas(tex, fallbackColor, tintColor = null, hasBlood = false, isMetal = false) {
  const c = makeCanvas(140, 140);
  const ctx = c.getContext("2d");
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 0);
  ctx.lineTo(108, 0);
  ctx.quadraticCurveTo(116, 70, 122, 138);
  ctx.lineTo(18, 138);
  ctx.quadraticCurveTo(24, 70, 32, 0);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = fallbackColor;
  ctx.fillRect(0, 0, 140, 140);
  drawTextureFill(ctx, tex, 0, 0, 140, 140, 1, tintColor);

  // Tendons / cylindrical shading
  ctx.globalCompositeOperation = "multiply";
  const cyl = ctx.createLinearGradient(18, 0, 122, 0);
  cyl.addColorStop(0, "rgba(12, 7, 5, 0.92)");
  cyl.addColorStop(0.38, "rgba(235, 222, 210, 1)");
  cyl.addColorStop(0.62, "rgba(180, 162, 148, 0.95)");
  cyl.addColorStop(1, "rgba(10, 6, 4, 0.94)");
  ctx.fillStyle = cyl;
  ctx.fillRect(0, 0, 140, 140);
  ctx.globalCompositeOperation = "source-over";

  if (!isMetal) {
    // Sinewy neck cords
    ctx.strokeStyle = "rgba(18, 9, 6, 0.52)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(52, 10);
    ctx.quadraticCurveTo(48, 70, 40, 132);
    ctx.moveTo(88, 10);
    ctx.quadraticCurveTo(92, 70, 100, 132);
    ctx.stroke();
  } else {
    // Metal collar rings
    ctx.fillStyle = "rgba(18, 14, 10, 0.65)";
    ctx.fillRect(16, 36, 108, 10);
    ctx.fillRect(16, 78, 108, 10);
  }

  // Deep shadow under chin & fading into collar
  const chinShade = ctx.createLinearGradient(0, 0, 0, 140);
  chinShade.addColorStop(0, "rgba(4, 2, 1, 0.92)");
  chinShade.addColorStop(0.45, "rgba(0, 0, 0, 0.15)");
  chinShade.addColorStop(1, "rgba(4, 2, 1, 0.85)");
  ctx.fillStyle = chinShade;
  ctx.fillRect(0, 0, 140, 140);

  if (hasBlood) {
    drawBloodSplatter(ctx, 64, 28, 22, 4);
  }
  ctx.restore();
  return c;
}

// Smooth tapered arm segment (shadowed heavily at ends so joints blend seamlessly)
function paintArmSegmentCanvas(w, h, tex, fallbackColor, tintColor = null, blood = false, darkEndAlpha = 0.88) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.25, h * 0.08);
  ctx.quadraticCurveTo(w * 0.5, 0, w * 0.75, h * 0.08);
  ctx.bezierCurveTo(w * 0.82, h * 0.40, w * 0.78, h * 0.75, w * 0.69, h * 0.96);
  ctx.quadraticCurveTo(w * 0.5, h * 1.0, w * 0.31, h * 0.96);
  ctx.bezierCurveTo(w * 0.22, h * 0.75, w * 0.18, h * 0.40, w * 0.25, h * 0.08);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = fallbackColor;
  ctx.fillRect(0, 0, w, h);
  drawTextureFill(ctx, tex, 0, 0, w, h, 1, tintColor);

  // Cylindrical depth
  ctx.globalCompositeOperation = "multiply";
  const cyl = ctx.createLinearGradient(w * 0.18, 0, w * 0.82, 0);
  cyl.addColorStop(0, "rgba(10, 6, 4, 0.92)");
  cyl.addColorStop(0.35, "rgba(215, 200, 186, 1)");
  cyl.addColorStop(0.7, "rgba(130, 114, 102, 0.95)");
  cyl.addColorStop(1, "rgba(8, 4, 3, 0.95)");
  ctx.fillStyle = cyl;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";

  // Darken upper/lower ends smoothly into the shadows (no harsh round seam!)
  const vFade = ctx.createLinearGradient(0, 0, 0, h);
  vFade.addColorStop(0, `rgba(4, 2, 2, ${darkEndAlpha})`);
  vFade.addColorStop(0.28, "rgba(0, 0, 0, 0.15)");
  vFade.addColorStop(0.75, "rgba(0, 0, 0, 0.2)");
  vFade.addColorStop(1, "rgba(4, 2, 2, 0.72)");
  ctx.fillStyle = vFade;
  ctx.fillRect(0, 0, w, h);

  if (blood) {
    drawBloodSplatter(ctx, w * 0.46, h * 0.52, w * 0.16, 4);
  }
  ctx.restore();
  return c;
}

// Realistic clutching horror hand reaching from shadows toward the viewer's shoulders
function paintHorrorHandCanvas(w, h, tex, fallbackColor, tintColor = null, blood = false, isRight = false, withQuill = false) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");
  const dir = isRight ? -1 : 1;
  const cx = w * 0.5;

  const drawFinger = (fx, fy, len, thick, angle) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-thick * 0.52, 0);
    ctx.bezierCurveTo(-thick * 0.6, len * 0.4, -thick * 0.42, len * 0.78, 0, len);
    ctx.bezierCurveTo(thick * 0.42, len * 0.78, thick * 0.6, len * 0.4, thick * 0.52, 0);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = fallbackColor;
    ctx.fillRect(-thick, 0, thick * 2, len);
    drawTextureFill(ctx, tex, -thick, 0, thick * 2, len, 1, tintColor);

    ctx.globalCompositeOperation = "multiply";
    const fg = ctx.createLinearGradient(-thick * 0.6, 0, thick * 0.6, len);
    fg.addColorStop(0, "rgba(25, 16, 12, 0.9)");
    fg.addColorStop(0.38, "rgba(220, 208, 196, 1)");
    fg.addColorStop(0.85, "rgba(60, 45, 36, 0.92)");
    fg.addColorStop(1, "rgba(12, 6, 5, 0.96)");
    ctx.fillStyle = fg;
    ctx.fillRect(-thick, 0, thick * 2, len);
    ctx.globalCompositeOperation = "source-over";

    ctx.strokeStyle = "rgba(14, 6, 4, 0.68)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-thick * 0.35, len * 0.35);
    ctx.lineTo(thick * 0.35, len * 0.35);
    ctx.moveTo(-thick * 0.25, len * 0.66);
    ctx.lineTo(thick * 0.25, len * 0.66);
    ctx.stroke();

    ctx.fillStyle = "rgba(18, 9, 7, 0.85)";
    ctx.beginPath();
    ctx.ellipse(0, len - 8, thick * 0.28, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.16, h * 0.05);
  ctx.bezierCurveTo(cx - w * 0.26, h * 0.22, cx - w * 0.25, h * 0.48, cx - w * 0.19, h * 0.56);
  ctx.quadraticCurveTo(cx, h * 0.62, cx + w * 0.19, h * 0.56);
  ctx.bezierCurveTo(cx + w * 0.25, h * 0.48, cx + w * 0.26, h * 0.22, cx + w * 0.16, h * 0.05);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = fallbackColor;
  ctx.fillRect(0, 0, w, h);
  drawTextureFill(ctx, tex, 0, 0, w, h, 1, tintColor);
  applyHorrorLighting(ctx, w, h, 0.48, 0.36, 0.86);

  ctx.strokeStyle = "rgba(14, 7, 5, 0.55)";
  ctx.lineWidth = 3;
  [-0.12, -0.04, 0.04, 0.12].forEach((offset) => {
    ctx.beginPath();
    ctx.moveTo(cx + offset * w * 0.7, h * 0.15);
    ctx.lineTo(cx + offset * w * 1.15, h * 0.5);
    ctx.stroke();
  });
  if (blood) {
    drawBloodSplatter(ctx, cx, h * 0.38, w * 0.18, 4);
  }
  ctx.restore();

  drawFinger(cx - w * 0.17 * dir, h * 0.52, h * 0.34, 15, 0.18 * dir);
  drawFinger(cx - w * 0.06 * dir, h * 0.54, h * 0.40, 17, 0.05 * dir);
  drawFinger(cx + w * 0.06 * dir, h * 0.54, h * 0.42, 17, -0.05 * dir);
  drawFinger(cx + w * 0.16 * dir, h * 0.51, h * 0.35, 16, -0.18 * dir);
  drawFinger(cx + w * 0.20 * dir, h * 0.26, h * 0.30, 15, -0.56 * dir);

  if (withQuill) {
    ctx.save();
    ctx.translate(cx + w * 0.08 * dir, h * 0.45);
    ctx.rotate(-0.45 * dir);
    ctx.fillStyle = "#cfc09e";
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.quadraticCurveTo(22 * dir, -60, 4 * dir, -110);
    ctx.quadraticCurveTo(-8 * dir, -55, -2, 20);
    ctx.fill();
    ctx.strokeStyle = "#3a291a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 35);
    ctx.lineTo(3 * dir, -108);
    ctx.stroke();
    ctx.restore();
  }

  return c;
}

// ---- Character 1: EL CRONISTA (History) ----
function paintCronistaAssets() {
  const head = makeCanvas(360, 400);
  const ctx = head.getContext("2d");

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(76, 155);
  ctx.bezierCurveTo(68, 35, 292, 35, 284, 155);
  ctx.bezierCurveTo(294, 245, 265, 325, 224, 355);
  ctx.quadraticCurveTo(180, 376, 136, 355);
  ctx.bezierCurveTo(95, 325, 66, 245, 76, 155);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = "#ad9178";
  ctx.fillRect(0, 0, 360, 400);
  drawTextureFill(ctx, loadedTex.skin, 30, 30, 300, 350, 1, "#d1b89e");
  applyHorrorLighting(ctx, 360, 400, 0.46, 0.32, 0.90);

  const hollow = (x, y, rx, ry, rot) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const hg = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    hg.addColorStop(0, "rgba(8, 2, 2, 0.90)");
    hg.addColorStop(1, "rgba(8, 2, 2, 0)");
    ctx.fillStyle = hg;
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  hollow(98, 232, 42, 60, -0.35);
  hollow(262, 232, 42, 60, 0.35);
  hollow(140, 136, 38, 28, 0);
  hollow(216, 132, 36, 26, 0);
  hollow(178, 192, 38, 28, 0);
  hollow(120, 224, 34, 26, 0);

  // Deep diagonal wound & dark suture stitches
  ctx.strokeStyle = "rgba(45, 8, 6, 0.72)";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(264, 114);
  ctx.quadraticCurveTo(182, 180, 96, 262);
  ctx.stroke();
  ctx.strokeStyle = "#1c0504";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = "#080302";
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const sx = 256 - t * 152;
    const sy = 122 + t * 134;
    ctx.beginPath();
    ctx.moveTo(sx - 9, sy - 9);
    ctx.lineTo(sx + 9, sy + 9);
    ctx.stroke();
  }

  ctx.fillStyle = "#090302";
  ctx.beginPath();
  ctx.moveTo(180, 222);
  ctx.lineTo(166, 254);
  ctx.lineTo(194, 254);
  ctx.closePath();
  ctx.fill();

  // Jagged stitched grin curving ominously upward
  hollow(180, 298, 96, 38, 0);
  ctx.fillStyle = "#0a0202";
  ctx.beginPath();
  ctx.moveTo(100, 278);
  ctx.quadraticCurveTo(180, 336, 260, 278);
  ctx.quadraticCurveTo(180, 316, 100, 278);
  ctx.fill();
  ctx.strokeStyle = "#0b0403";
  ctx.lineWidth = 3.8;
  for (let x = 112; x <= 248; x += 15) {
    const yMid = 304 - Math.pow((x - 180) / 80, 2) * 20;
    ctx.beginPath();
    ctx.moveTo(x, yMid - 15);
    ctx.lineTo(x, yMid + 17);
    ctx.stroke();
  }
  drawBloodSplatter(ctx, 212, 165, 16, 2);
  ctx.restore();

  // Organic hooded burlap torso with rounded shoulders & draped cowl
  const torso = makeCanvas(440, 440);
  const tctx = torso.getContext("2d");
  tctx.save();
  tctx.beginPath();
  tctx.moveTo(16, 160);
  tctx.quadraticCurveTo(50, 24, 150, 20);
  tctx.quadraticCurveTo(220, 42, 290, 20);
  tctx.quadraticCurveTo(390, 24, 424, 160);
  tctx.lineTo(432, 438);
  tctx.lineTo(8, 438);
  tctx.closePath();
  tctx.clip();
  tctx.fillStyle = "#2b1b11";
  tctx.fillRect(0, 0, 440, 440);
  drawTextureFill(tctx, loadedTex.burlap, 0, 0, 440, 440, 1, "#7d583d");
  for (let i = 0; i < 6; i++) {
    tctx.strokeStyle = "rgba(6, 3, 2, 0.72)";
    tctx.lineWidth = 14;
    tctx.beginPath();
    tctx.moveTo(85 + i * 52, 45);
    tctx.quadraticCurveTo(100 + i * 46, 220, 65 + i * 60, 425);
    tctx.stroke();
  }
  // Thick cowl shadow at neck opening
  const cowl = tctx.createRadialGradient(220, 32, 15, 220, 50, 145);
  cowl.addColorStop(0, "rgba(6, 3, 2, 0.96)");
  cowl.addColorStop(0.65, "rgba(18, 10, 6, 0.7)");
  cowl.addColorStop(1, "rgba(0,0,0,0)");
  tctx.fillStyle = cowl;
  tctx.fillRect(60, 0, 320, 160);
  applyHorrorLighting(tctx, 440, 440, 0.5, 0.25, 0.92);
  tctx.restore();

  const note = makeCanvas(110, 120);
  const nctx = note.getContext("2d");
  nctx.save();
  nctx.beginPath();
  nctx.moveTo(8, 8);
  nctx.lineTo(102, 14);
  nctx.lineTo(96, 110);
  nctx.lineTo(66, 98);
  nctx.lineTo(40, 112);
  nctx.lineTo(12, 100);
  nctx.closePath();
  nctx.clip();
  nctx.fillStyle = "#a88f64";
  nctx.fillRect(0, 0, 110, 120);
  drawTextureFill(nctx, loadedTex.paper, 0, 0, 110, 120, 1, "#ceb88d");
  nctx.strokeStyle = "rgba(38, 22, 12, 0.72)";
  nctx.lineWidth = 2;
  for (let y = 26; y <= 82; y += 14) {
    nctx.beginPath();
    nctx.moveTo(20, y);
    nctx.lineTo(86 - (y % 18), y + 2);
    nctx.stroke();
  }
  applyHorrorLighting(nctx, 110, 120, 0.45, 0.3, 0.55);
  nctx.restore();

  return {
    head,
    neck: paintNeckCanvas(loadedTex.skin, "#705946", "#9a7e67", false, false),
    torso,
    note,
    eyes: [
      { c: paintRealEyeCanvas(70, 56, "#cfbfae"), x: 110, y: 108 },
      { c: paintRealEyeCanvas(66, 52, "#c8b6a4"), x: 184, y: 104 },
      { c: paintRealEyeCanvas(70, 56, "#d2b6a4"), x: 146, y: 164 },
      { c: paintRealEyeCanvas(62, 50, "#c2b09e"), x: 92, y: 196 }
    ],
    upperArm: paintArmSegmentCanvas(180, 260, loadedTex.burlap, "#301d12", "#6e4d36", false, 0.92),
    forearm: paintArmSegmentCanvas(170, 260, loadedTex.skin, "#9e8168", "#be9f84", false, 0.72),
    handL: paintHorrorHandCanvas(220, 270, loadedTex.skin, "#9e8168", "#c2a58a", false, false, false),
    handR: paintHorrorHandCanvas(220, 270, loadedTex.skin, "#9e8168", "#c2a58a", false, true, true)
  };
}

// ---- Character 2: EL ÁRBITRO (Sports) — NO RED CARD ----
function paintArbitroAssets() {
  const head = makeCanvas(360, 400);
  const ctx = head.getContext("2d");

  [68, 292].forEach((ex) => {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, 200, 18, 34, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#7a5e4b";
    ctx.fillRect(ex - 24, 160, 48, 80);
    drawTextureFill(ctx, loadedTex.skin, ex - 24, 160, 48, 80, 1, "#9c7f68");
    applyHorrorLighting(ctx, 360, 400, 0.5, 0.4, 0.86);
    ctx.restore();
  });

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(84, 156);
  ctx.bezierCurveTo(78, 36, 282, 36, 276, 156);
  ctx.bezierCurveTo(282, 248, 255, 336, 180, 358);
  ctx.bezierCurveTo(105, 336, 78, 248, 84, 156);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = "#ad9078";
  ctx.fillRect(0, 0, 360, 400);
  drawTextureFill(ctx, loadedTex.skin, 30, 30, 300, 350, 1, "#ceb297");
  applyHorrorLighting(ctx, 360, 400, 0.46, 0.34, 0.90);

  // Dark hair
  ctx.fillStyle = "#110d0b";
  ctx.beginPath();
  ctx.moveTo(82, 150);
  ctx.bezierCurveTo(74, 34, 286, 34, 278, 150);
  ctx.quadraticCurveTo(235, 86, 180, 92);
  ctx.quadraticCurveTo(125, 86, 82, 150);
  ctx.fill();

  // Deep hollowed eye sockets around stopwatches
  [136, 224].forEach((cx) => {
    const sg = ctx.createRadialGradient(cx, 174, 24, cx, 174, 58);
    sg.addColorStop(0, "#050202");
    sg.addColorStop(0.74, "rgba(14, 4, 3, 0.92)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, 174, 58, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.strokeStyle = "rgba(20, 8, 5, 0.72)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(122, 114);
  ctx.quadraticCurveTo(180, 106, 238, 114);
  ctx.moveTo(132, 126);
  ctx.quadraticCurveTo(180, 120, 228, 126);
  ctx.stroke();

  ctx.fillStyle = "#0e0403";
  ctx.beginPath();
  ctx.moveTo(180, 198);
  ctx.lineTo(168, 236);
  ctx.lineTo(192, 236);
  ctx.closePath();
  ctx.fill();

  drawBloodSplatter(ctx, 180, 294, 64, 6);
  ctx.fillStyle = "#050101";
  ctx.beginPath();
  ctx.ellipse(180, 292, 42, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cfc1a6";
  [152, 168, 192, 208].forEach((tx) => {
    ctx.beginPath();
    ctx.moveTo(tx - 6, 250);
    ctx.lineTo(tx, 268);
    ctx.lineTo(tx + 6, 250);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx - 6, 334);
    ctx.lineTo(tx, 316);
    ctx.lineTo(tx + 6, 334);
    ctx.fill();
  });
  ctx.restore();

  const watch = makeCanvas(96, 106);
  const wctx = watch.getContext("2d");
  wctx.fillStyle = "#4d4336";
  wctx.fillRect(42, 4, 12, 14);
  wctx.fillStyle = "#6e6250";
  wctx.fillRect(38, 0, 20, 7);
  wctx.save();
  wctx.beginPath();
  wctx.arc(48, 58, 43, 0, Math.PI * 2);
  wctx.clip();
  if (loadedTex.watch) {
    wctx.drawImage(loadedTex.watch, 3, 13, 90, 90);
  } else {
    wctx.fillStyle = "#d8cab0";
    wctx.fillRect(0, 0, 96, 106);
  }
  const glass = wctx.createRadialGradient(42, 50, 8, 48, 58, 43);
  glass.addColorStop(0, "rgba(255, 248, 232, 0.05)");
  glass.addColorStop(0.68, "rgba(0,0,0,0.16)");
  glass.addColorStop(1, "rgba(5, 2, 1, 0.85)");
  wctx.fillStyle = glass;
  wctx.fillRect(0, 0, 96, 106);
  wctx.restore();

  const whistle = makeCanvas(72, 84);
  const wsctx = whistle.getContext("2d");
  const wg = wsctx.createLinearGradient(12, 10, 60, 70);
  wg.addColorStop(0, "#adb5ba");
  wg.addColorStop(0.5, "#5b6367");
  wg.addColorStop(1, "#16191b");
  wsctx.fillStyle = wg;
  wsctx.fillRect(24, 6, 24, 28);
  wsctx.beginPath();
  wsctx.arc(36, 52, 20, 0, Math.PI * 2);
  wsctx.fill();
  wsctx.fillStyle = "#0e1011";
  wsctx.beginPath();
  wsctx.arc(36, 52, 9, 0, Math.PI * 2);
  wsctx.fill();
  drawBloodSplatter(wsctx, 36, 62, 11, 2);

  // Organic shoulder referee shirt torso
  const torso = makeCanvas(440, 440);
  const tctx = torso.getContext("2d");
  tctx.save();
  tctx.beginPath();
  tctx.moveTo(16, 155);
  tctx.quadraticCurveTo(55, 24, 155, 22);
  tctx.lineTo(285, 22);
  tctx.quadraticCurveTo(385, 24, 424, 155);
  tctx.lineTo(424, 438);
  tctx.lineTo(16, 438);
  tctx.closePath();
  tctx.clip();
  tctx.fillStyle = "#bfb5a2";
  tctx.fillRect(0, 0, 440, 440);
  drawTextureFill(tctx, loadedTex.referee, 0, 0, 440, 440, 1);
  // Collar opening
  tctx.fillStyle = "#100f0e";
  tctx.beginPath();
  tctx.moveTo(155, 20);
  tctx.lineTo(220, 96);
  tctx.lineTo(285, 20);
  tctx.fill();
  drawBloodSplatter(tctx, 130, 125, 38, 6);
  drawBloodSplatter(tctx, 298, 92, 34, 5);
  drawBloodSplatter(tctx, 210, 250, 48, 5);
  applyHorrorLighting(tctx, 440, 440, 0.5, 0.25, 0.90);
  tctx.restore();

  return {
    head,
    neck: paintNeckCanvas(loadedTex.skin, "#8c6f59", "#b3957c", true, false),
    torso,
    watch,
    whistle,
    upperArm: paintArmSegmentCanvas(180, 260, loadedTex.referee, "#b8af9e", null, true, 0.92),
    forearm: paintArmSegmentCanvas(170, 260, loadedTex.skin, "#9e8168", "#be9f84", true, 0.72),
    // NO RED CARD — empty bloodied textured hands
    handL: paintHorrorHandCanvas(220, 270, loadedTex.skin, "#9e8168", "#be9f84", true, false, false),
    handR: paintHorrorHandCanvas(220, 270, loadedTex.skin, "#9e8168", "#be9f84", true, true, false)
  };
}

// ---- Character 3: EL CARTÓGRAFO (Geography) ----
function paintCartografoAssets() {
  const head = makeCanvas(360, 380);
  const ctx = head.getContext("2d");

  // Meridian arc
  ctx.strokeStyle = "#4d3d29";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(180, 178, 138, Math.PI * 0.65, Math.PI * 1.48);
  ctx.stroke();

  // Cracked antique globe sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(180, 178, 122, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#50665b";
  ctx.fillRect(50, 50, 260, 260);
  if (loadedTex.globe) {
    ctx.drawImage(loadedTex.globe, 30, 56, 360, 244);
  }

  ctx.globalCompositeOperation = "multiply";
  const sp = ctx.createRadialGradient(136, 128, 12, 180, 178, 134);
  sp.addColorStop(0, "rgba(255, 248, 236, 1)");
  sp.addColorStop(0.55, "rgba(155, 145, 130, 0.96)");
  sp.addColorStop(1, "rgba(6, 8, 6, 0.96)");
  ctx.fillStyle = sp;
  ctx.fillRect(50, 50, 260, 260);
  ctx.globalCompositeOperation = "source-over";

  // Broken jagged cavity for giant eye
  ctx.fillStyle = "#040101";
  ctx.beginPath();
  ctx.moveTo(168, 124);
  ctx.lineTo(198, 104);
  ctx.lineTo(244, 106);
  ctx.lineTo(282, 132);
  ctx.lineTo(290, 176);
  ctx.lineTo(268, 212);
  ctx.lineTo(214, 220);
  ctx.lineTo(172, 198);
  ctx.lineTo(158, 158);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#bfb090";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(168, 124);
  ctx.lineTo(198, 104);
  ctx.lineTo(244, 106);
  ctx.lineTo(282, 132);
  ctx.stroke();

  ctx.strokeStyle = "#0d0805";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(186, 60);
  ctx.lineTo(198, 104);
  ctx.moveTo(158, 158);
  ctx.lineTo(122, 184);
  ctx.lineTo(106, 218);
  ctx.stroke();
  ctx.restore();

  // Riveted bronze cylinder torso with curved top neck rim + pinned map
  const torso = makeCanvas(440, 440);
  const tctx = torso.getContext("2d");
  tctx.save();
  tctx.beginPath();
  tctx.moveTo(28, 160);
  tctx.quadraticCurveTo(60, 28, 140, 20);
  tctx.quadraticCurveTo(220, 6, 300, 20);
  tctx.quadraticCurveTo(380, 28, 412, 160);
  tctx.lineTo(422, 438);
  tctx.lineTo(18, 438);
  tctx.closePath();
  tctx.clip();
  tctx.fillStyle = "#453b2d";
  tctx.fillRect(0, 0, 440, 440);
  drawTextureFill(tctx, loadedTex.bronze, 0, 0, 440, 440, 1);

  // Metal neck collar rim on top of cylinder (seals neck seamlessly!)
  tctx.fillStyle = "#2b2319";
  tctx.beginPath();
  tctx.ellipse(220, 28, 92, 18, 0, 0, Math.PI * 2);
  tctx.fill();
  tctx.strokeStyle = "#120d08";
  tctx.lineWidth = 4;
  tctx.stroke();

  // Torn antique map pinned on chest
  tctx.save();
  tctx.beginPath();
  tctx.moveTo(132, 78);
  tctx.lineTo(308, 70);
  tctx.lineTo(316, 182);
  tctx.lineTo(298, 228);
  tctx.lineTo(314, 312);
  tctx.lineTo(234, 330);
  tctx.lineTo(174, 316);
  tctx.lineTo(122, 328);
  tctx.closePath();
  tctx.clip();
  tctx.fillStyle = "#bda376";
  tctx.fillRect(115, 64, 210, 275);
  if (loadedTex.globe) {
    tctx.drawImage(loadedTex.globe, 95, 64, 320, 275);
  }
  tctx.restore();

  [[198, 132], [240, 156]].forEach(([px, py]) => {
    const pg = tctx.createRadialGradient(px - 3, py - 3, 2, px, py, 13);
    pg.addColorStop(0, "#ff6868");
    pg.addColorStop(0.45, "#b81212");
    pg.addColorStop(1, "#380303");
    tctx.fillStyle = pg;
    tctx.beginPath();
    tctx.arc(px, py, 12, 0, Math.PI * 2);
    tctx.fill();
  });

  applyHorrorLighting(tctx, 440, 440, 0.48, 0.25, 0.92);
  tctx.restore();

  const compass = makeCanvas(104, 104);
  const cctx = compass.getContext("2d");
  cctx.save();
  cctx.beginPath();
  cctx.arc(52, 52, 46, 0, Math.PI * 2);
  cctx.clip();
  if (loadedTex.watch) {
    cctx.drawImage(loadedTex.watch, 2, 2, 100, 100);
  } else {
    cctx.fillStyle = "#c4b292";
    cctx.fillRect(0, 0, 104, 104);
  }
  cctx.restore();

  return {
    head,
    neck: paintNeckCanvas(loadedTex.bronze, "#4a3d2e", null, false, true),
    torso,
    compass,
    globeEye: paintRealEyeCanvas(118, 96, "#e3cbb3"),
    upperArm: paintArmSegmentCanvas(180, 260, loadedTex.bronze, "#544330", null, false, 0.92),
    forearm: paintArmSegmentCanvas(170, 260, loadedTex.bronze, "#544330", null, false, 0.78),
    handL: paintHorrorHandCanvas(220, 270, loadedTex.bronze, "#5f4c36", null, false, false, false),
    handR: paintHorrorHandCanvas(220, 270, loadedTex.bronze, "#5f4c36", null, false, true, false)
  };
}

// ---- Character 4: EL CONTADOR (Mathematics) ----
function paintContadorAssets() {
  const head = makeCanvas(360, 400);
  const ctx = head.getContext("2d");

  ctx.save();
  ctx.translate(180, 186);
  ctx.rotate(-0.07);

  // Real dark worn wood frame
  ctx.save();
  ctx.beginPath();
  ctx.rect(-122, -132, 244, 264);
  ctx.clip();
  ctx.fillStyle = "#3a2414";
  ctx.fillRect(-122, -132, 244, 264);
  drawTextureFill(ctx, loadedTex.wood, -122, -132, 244, 264, 1, "#8c6446");
  ctx.restore();

  // Dark weathered slate chalkboard
  ctx.save();
  ctx.beginPath();
  ctx.rect(-102, -112, 204, 224);
  ctx.clip();
  ctx.fillStyle = "#121513";
  ctx.fillRect(-102, -112, 204, 224);
  drawTextureFill(ctx, loadedTex.slate, -102, -112, 204, 224, 0.5, "#1f2421");
  const dust = ctx.createRadialGradient(0, -5, 10, 0, 0, 110);
  dust.addColorStop(0, "rgba(225, 220, 205, 0.14)");
  dust.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = dust;
  ctx.fillRect(-102, -112, 204, 224);

  // Helper to draw rough scratched horror chalk strokes
  const chalkStroke = (fn) => {
    ctx.save();
    for (let pass = 0; pass < 3; pass++) {
      ctx.strokeStyle = pass === 0 ? "rgba(235, 228, 212, 0.35)" : "rgba(238, 232, 216, 0.86)";
      ctx.lineWidth = pass === 0 ? 11 : 5.2 - pass * 1.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const ox = (pass - 1) * 1.6;
      const oy = (pass % 2 === 0 ? 1 : -1) * 1.3;
      ctx.save();
      ctx.translate(ox, oy);
      fn();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  // Scratchy chalk X X eyes
  [[-46, -42], [46, -42]].forEach(([ex, ey]) => {
    chalkStroke(() => {
      ctx.beginPath();
      ctx.moveTo(ex - 22, ey - 24);
      ctx.lineTo(ex + 22, ey + 24);
      ctx.moveTo(ex + 22, ey - 24);
      ctx.lineTo(ex - 22, ey + 24);
    });
  });

  // Creepy chalk infinity symbol (∞) as the mouth! (NO 7x8, NO DIE, NO WRONG!)
  chalkStroke(() => {
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.bezierCurveTo(-24, 14, -64, 14, -64, 42);
    ctx.bezierCurveTo(-64, 70, -24, 70, 0, 42);
    ctx.bezierCurveTo(24, 14, 64, 14, 64, 42);
    ctx.bezierCurveTo(64, 70, 24, 70, 0, 42);
  });

  // Subtle vertical scratch tally marks inside infinity loops like stitched/hollow teeth
  ctx.strokeStyle = "rgba(235, 228, 212, 0.38)";
  ctx.lineWidth = 2;
  [-48, -36, 36, 48].forEach((tx) => {
    ctx.beginPath();
    ctx.moveTo(tx, 30);
    ctx.lineTo(tx, 54);
    ctx.stroke();
  });

  ctx.restore();
  ctx.restore();

  applyHorrorLighting(ctx, 360, 400, 0.45, 0.32, 0.72);

  // Organic charcoal tunic torso + abacus (neck now sits cleanly BEHIND torso collar!)
  const torso = makeCanvas(440, 440);
  const tctx = torso.getContext("2d");
  tctx.save();
  tctx.beginPath();
  tctx.moveTo(16, 158);
  tctx.quadraticCurveTo(55, 26, 155, 22);
  tctx.quadraticCurveTo(220, 38, 285, 22);
  tctx.quadraticCurveTo(385, 26, 424, 158);
  tctx.lineTo(426, 438);
  tctx.lineTo(14, 438);
  tctx.closePath();
  tctx.clip();
  tctx.fillStyle = "#1c1e1d";
  tctx.fillRect(0, 0, 440, 440);
  drawTextureFill(tctx, loadedTex.darkCloth, 0, 0, 440, 440, 1, "#727574");

  // Dark tunic neckline collar fold
  tctx.fillStyle = "rgba(8, 8, 8, 0.85)";
  tctx.beginPath();
  tctx.ellipse(220, 24, 74, 24, 0, 0, Math.PI);
  tctx.fill();

  // Wooden abacus strapped on chest
  tctx.strokeStyle = "#120c08";
  tctx.lineWidth = 8;
  tctx.beginPath();
  tctx.moveTo(175, 24);
  tctx.lineTo(156, 86);
  tctx.moveTo(265, 24);
  tctx.lineTo(284, 86);
  tctx.stroke();

  tctx.fillStyle = "#0e0c0a";
  tctx.fillRect(136, 84, 168, 246);
  tctx.strokeStyle = "#4d311d";
  tctx.lineWidth = 14;
  tctx.strokeRect(136, 84, 168, 246);
  tctx.strokeStyle = "#7a7062";
  tctx.lineWidth = 3.5;
  for (let i = 0; i < 5; i++) {
    const ry = 122 + i * 42;
    tctx.beginPath();
    tctx.moveTo(144, ry);
    tctx.lineTo(296, ry);
    tctx.stroke();
  }
  applyHorrorLighting(tctx, 440, 440, 0.48, 0.25, 0.92);
  tctx.restore();

  return {
    head,
    neck: paintNeckCanvas(loadedTex.skin, "#6e6154", "#8f8072", false, false),
    torso,
    upperArm: paintArmSegmentCanvas(180, 260, loadedTex.darkCloth, "#222423", "#6d706f", false, 0.92),
    forearm: paintArmSegmentCanvas(170, 260, loadedTex.skin, "#968779", "#b0a293", false, 0.72),
    handL: paintHorrorHandCanvas(220, 270, loadedTex.skin, "#968779", "#b0a293", false, false, false),
    handR: paintHorrorHandCanvas(220, 270, loadedTex.skin, "#968779", "#b0a293", false, true, false)
  };
}

let charAssetsCache = null;
let charAssetsWithTex = false;

function ensureCharAssets() {
  const allLoaded = Object.keys(CHAR_TEXTURE_PATHS).every((k) => loadedTex[k]);
  if (charAssetsCache && (charAssetsWithTex || !allLoaded)) return charAssetsCache;
  charAssetsCache = {
    cronista: paintCronistaAssets(),
    arbitro: paintArbitroAssets(),
    cartografo: paintCartografoAssets(),
    contador: paintContadorAssets()
  };
  charAssetsWithTex = allLoaded;
  return charAssetsCache;
}

function attachCanvas(parent, sourceCanvas, className) {
  const clone = makeCanvas(sourceCanvas.width, sourceCanvas.height);
  clone.getContext("2d").drawImage(sourceCanvas, 0, 0);
  clone.className = className;
  parent.appendChild(clone);
  return clone;
}

function buildActorDOM(charKey) {
  const assets = ensureCharAssets()[charKey];
  const actor = document.createElement("div");
  actor.className = `screamer-actor char-${charKey}`;
  actor.dataset.char = charKey;
  actor.hidden = true;

  actor.innerHTML = `
    <div class="sc-world">
      <div class="sc-body">
        <div class="sc-arm sc-arm-l">
          <div class="sc-upper-l">
            <div class="sc-forearm-l">
              <div class="sc-hand-l"></div>
            </div>
          </div>
        </div>
        <div class="sc-arm sc-arm-r">
          <div class="sc-upper-r">
            <div class="sc-forearm-r">
              <div class="sc-hand-r"></div>
            </div>
          </div>
        </div>
        <div class="sc-neck-wrap"></div>
        <div class="sc-torso-wrap">
          <div class="sc-chest-fx"></div>
        </div>
        <div class="sc-head-wrap">
          <div class="sc-face-fx"></div>
        </div>
      </div>
    </div>
  `;

  const torsoWrap = actor.querySelector(".sc-torso-wrap");
  const chestFx = actor.querySelector(".sc-chest-fx");
  const neckWrap = actor.querySelector(".sc-neck-wrap");
  const headWrap = actor.querySelector(".sc-head-wrap");
  const faceFx = actor.querySelector(".sc-face-fx");

  attachCanvas(neckWrap, assets.neck, "sc-part sc-neck-img");

  attachCanvas(torsoWrap, assets.torso, "sc-part sc-torso-img");
  torsoWrap.appendChild(chestFx);

  attachCanvas(headWrap, assets.head, "sc-part sc-head-img");
  headWrap.appendChild(faceFx);

  attachCanvas(actor.querySelector(".sc-upper-l"), assets.upperArm, "sc-part sc-upper-img");
  attachCanvas(actor.querySelector(".sc-forearm-l"), assets.forearm, "sc-part sc-forearm-img");
  attachCanvas(actor.querySelector(".sc-hand-l"), assets.handL, "sc-part sc-hand-img");

  attachCanvas(actor.querySelector(".sc-upper-r"), assets.upperArm, "sc-part sc-upper-img");
  attachCanvas(actor.querySelector(".sc-forearm-r"), assets.forearm, "sc-part sc-forearm-img");
  attachCanvas(actor.querySelector(".sc-hand-r"), assets.handR, "sc-part sc-hand-img");

  if (charKey === "cronista") {
    assets.eyes.forEach((e, idx) => {
      const wrap = document.createElement("div");
      wrap.className = `sc-cron-eye eye-${idx}`;
      wrap.style.left = `${(e.x / 360) * 100}%`;
      wrap.style.top = `${(e.y / 400) * 100}%`;
      attachCanvas(wrap, e.c, "sc-eye-canvas");
      faceFx.appendChild(wrap);
    });
    const notePositions = [
      { left: "23%", top: "24%", rot: -6 },
      { left: "51%", top: "26%", rot: 5 },
      { left: "27%", top: "54%", rot: 4 },
      { left: "50%", top: "56%", rot: -5 }
    ];
    notePositions.forEach((pos, idx) => {
      const nw = document.createElement("div");
      nw.className = `sc-cron-note note-${idx}`;
      nw.style.left = pos.left;
      nw.style.top = pos.top;
      nw.style.setProperty("--base-rot", `${pos.rot}deg`);
      attachCanvas(nw, assets.note, "sc-note-canvas");
      chestFx.appendChild(nw);
    });
  } else if (charKey === "arbitro") {
    [136, 224].forEach((wx, idx) => {
      const wWrap = document.createElement("div");
      wWrap.className = `sc-arb-watch watch-${idx}`;
      wWrap.style.left = `${((wx - 48) / 360) * 100}%`;
      wWrap.style.top = `${((174 - 58) / 400) * 100}%`;
      attachCanvas(wWrap, assets.watch, "sc-watch-canvas");
      wWrap.insertAdjacentHTML("beforeend", `
        <span class="sc-watch-needle fast"></span>
        <span class="sc-watch-needle slow"></span>
      `);
      faceFx.appendChild(wWrap);
    });
    const wh = document.createElement("div");
    wh.className = "sc-arb-whistle";
    attachCanvas(wh, assets.whistle, "sc-whistle-canvas");
    faceFx.appendChild(wh);
  } else if (charKey === "cartografo") {
    const ew = document.createElement("div");
    ew.className = "sc-cart-eye";
    attachCanvas(ew, assets.globeEye, "sc-cart-eye-canvas");
    faceFx.appendChild(ew);

    [".sc-hand-l", ".sc-hand-r"].forEach((sel, idx) => {
      const cw = document.createElement("div");
      cw.className = `sc-cart-compass comp-${idx}`;
      attachCanvas(cw, assets.compass, "sc-compass-canvas");
      cw.insertAdjacentHTML("beforeend", `<span class="sc-compass-needle"></span>`);
      actor.querySelector(sel).appendChild(cw);
    });
  } else if (charKey === "contador") {
    // Glowing eerie chalk ∞ overlay that pulses & stretches softly like breathing/whispering
    const infGlow = document.createElement("div");
    infGlow.className = "sc-cont-infinity-pulse";
    infGlow.innerHTML = `&infin;`;
    faceFx.appendChild(infGlow);

    const rowConfigs = [
      [20, 42, 74],
      [16, 56, 72, 84],
      [18, 36, 58, 80],
      [24, 62, 82],
      [16, 38, 68, 84]
    ];
    rowConfigs.forEach((xs, rIdx) => {
      const row = document.createElement("div");
      row.className = `sc-abacus-row row-${rIdx}`;
      row.style.top = `${26.5 + rIdx * 9.5}%`;
      xs.forEach((xPct, bIdx) => {
        const bead = document.createElement("span");
        bead.className = `sc-abacus-bead ${bIdx % 2 === 0 ? "amber" : "dark"}`;
        bead.style.left = `${xPct}%`;
        row.appendChild(bead);
      });
      chestFx.appendChild(row);
    });
  }

  return actor;
}

function initCharacterRigs() {
  const stage = $("screamerStage");
  if (!stage) return;
  const allLoaded = Object.keys(CHAR_TEXTURE_PATHS).every((k) => loadedTex[k]);
  if (stage.dataset.ready === "1" && (stage.dataset.textured === "1" || !allLoaded)) return;

  stage.innerHTML = "";
  ensureCharAssets();
  CHAR_KEYS.forEach((key) => {
    stage.appendChild(buildActorDOM(key));
  });
  stage.dataset.ready = "1";
  stage.dataset.textured = allLoaded ? "1" : "0";
}

function renderQuestionEnemy(category, isLimbo) {
  const iconEl = $("frontIcon");
  if (!iconEl) return;
  const charKey = CATEGORY_TO_CHAR[category] || "cronista";
  const assets = ensureCharAssets()[charKey];

  const wrap = document.createElement("div");
  wrap.className = `enemy-bust char-${charKey}`;
  attachCanvas(wrap, assets.head, "enemy-bust-canvas");

  if (charKey === "cronista") {
    assets.eyes.forEach((e, idx) => {
      const ew = document.createElement("div");
      ew.className = `sc-cron-eye bust-eye-${idx}`;
      ew.style.left = `${(e.x / 360) * 100}%`;
      ew.style.top = `${(e.y / 400) * 100}%`;
      attachCanvas(ew, e.c, "sc-eye-canvas");
      wrap.appendChild(ew);
    });
  } else if (charKey === "arbitro") {
    [136, 224].forEach((wx, idx) => {
      const wWrap = document.createElement("div");
      wWrap.className = `sc-arb-watch watch-${idx}`;
      wWrap.style.left = `${((wx - 48) / 360) * 100}%`;
      wWrap.style.top = `${((174 - 58) / 400) * 100}%`;
      attachCanvas(wWrap, assets.watch, "sc-watch-canvas");
      wWrap.insertAdjacentHTML("beforeend", `<span class="sc-watch-needle fast"></span><span class="sc-watch-needle slow"></span>`);
      wrap.appendChild(wWrap);
    });
    const wh = document.createElement("div");
    wh.className = "sc-arb-whistle";
    attachCanvas(wh, assets.whistle, "sc-whistle-canvas");
    wrap.appendChild(wh);
  } else if (charKey === "cartografo") {
    const ew = document.createElement("div");
    ew.className = "sc-cart-eye";
    attachCanvas(ew, assets.globeEye, "sc-cart-eye-canvas");
    wrap.appendChild(ew);
  }

  iconEl.innerHTML = "";
  iconEl.appendChild(wrap);
  iconEl.classList.toggle("limbo-bust", Boolean(isLimbo));
}

// ---- Controlled, Menacing FNaF-style 3D-in-2D Screamer ----
async function playCharacterScreamer(category) {
  await Promise.race([loadCharacterTextures(), sleep(300)]);
  initCharacterRigs();

  const overlay = $("screamerOverlay");
  const stage = $("screamerStage");
  const charKey = CATEGORY_TO_CHAR[category] || CHAR_KEYS[Math.floor(Math.random() * CHAR_KEYS.length)];

  overlay.classList.remove("custom", "screaming");
  stage.querySelectorAll(".screamer-actor").forEach((el) => {
    const match = el.dataset.char === charKey;
    el.hidden = !match;
    el.classList.toggle("active", match);
  });

  const actor = stage.querySelector(`.screamer-actor[data-char="${charKey}"]`);
  const body = actor.querySelector(".sc-body");
  const head = actor.querySelector(".sc-head-wrap");
  const upperL = actor.querySelector(".sc-upper-l");
  const foreL = actor.querySelector(".sc-forearm-l");
  const handL = actor.querySelector(".sc-hand-l");
  const upperR = actor.querySelector(".sc-upper-r");
  const foreR = actor.querySelector(".sc-forearm-r");
  const handR = actor.querySelector(".sc-hand-r");

  overlay.hidden = false;
  void overlay.offsetWidth;
  overlay.classList.add("screaming");
  playScream();

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DURATION = 900;
  const LUNGE_END = 150;

  const easeOutCubic = (x) => 1 - Math.pow(1 - Math.min(1, x), 3);

  if (!reduceMotion) {
    await new Promise((resolve) => {
      const startAt = performance.now();
      const frame = (now) => {
        const t = now - startAt;
        if (t >= DURATION || overlay.hidden) {
          resolve();
          return;
        }

        if (t < LUNGE_END) {
          const p = easeOutCubic(t / LUNGE_END);
          const bodyZ = -440 + p * 615;
          const bodyY = 150 - p * 82;
          body.style.transform = `translate3d(0, ${bodyY.toFixed(1)}px, ${bodyZ.toFixed(1)}px)`;

          head.style.transform = `translate3d(0, ${(10 - p * 12).toFixed(1)}px, ${(p * 32).toFixed(1)}px) rotateZ(${(-6 + p * 10).toFixed(1)}deg)`;

          const armSpread = 16 + p * 30;
          const armPitch = 10 + p * 24;
          upperL.style.transform = `rotateZ(${armSpread.toFixed(1)}deg) rotateX(${armPitch.toFixed(1)}deg) translateZ(${(p * 30).toFixed(1)}px)`;
          upperR.style.transform = `rotateZ(${(-armSpread).toFixed(1)}deg) rotateX(${armPitch.toFixed(1)}deg) translateZ(${(p * 30).toFixed(1)}px)`;

          foreL.style.transform = `rotateZ(${(-12 - p * 30).toFixed(1)}deg) rotateX(${(p * 18).toFixed(1)}deg) translateZ(${(p * 38).toFixed(1)}px)`;
          foreR.style.transform = `rotateZ(${(12 + p * 30).toFixed(1)}deg) rotateX(${(p * 18).toFixed(1)}deg) translateZ(${(p * 38).toFixed(1)}px)`;

          const hScale = 0.92 + p * 0.40;
          handL.style.transform = `translateZ(${(p * 48).toFixed(1)}px) rotateZ(${(-8 - p * 20).toFixed(1)}deg) rotateX(-16deg) scale(${hScale.toFixed(2)})`;
          handR.style.transform = `translateZ(${(p * 48).toFixed(1)}px) rotateZ(${(8 + p * 20).toFixed(1)}deg) rotateX(-16deg) scale(${hScale.toFixed(2)})`;
        } else {
          const u = (t - LUNGE_END) / (DURATION - LUNGE_END);
          const impactDecay = Math.exp(-u * 3.4);

          const thudX = Math.sin(t * 0.048) * 6.0 * impactDecay + Math.sin(t * 0.025) * 2.0;
          const thudY = Math.cos(t * 0.056) * 4.5 * impactDecay + Math.cos(t * 0.03) * 1.4;
          const thudR = Math.sin(t * 0.04) * 1.2 * impactDecay;
          stage.style.transform = `translate3d(${thudX.toFixed(1)}px, ${thudY.toFixed(1)}px, 0) rotate(${thudR.toFixed(2)}deg)`;

          const pull = Math.sin(u * Math.PI * 2.2);
          const bodyZ = 175 + u * 24 + pull * 9;
          body.style.transform = `translate3d(${(-thudX * 0.5).toFixed(1)}px, ${(68 + pull * 4).toFixed(1)}px, ${bodyZ.toFixed(1)}px) rotateZ(${(pull * 1.5).toFixed(2)}deg)`;

          const tilt = -6 + u * 10;
          const shiverZ = Math.sin(t * 0.11) * 1.8;
          const shiverY = Math.cos(t * 0.065) * 4.0;
          const shiverX = -3 + Math.sin(t * 0.08) * 2.5;
          head.style.transform = `translate3d(0, -2px, ${(34 + u * 18).toFixed(1)}px) rotateX(${shiverX.toFixed(1)}deg) rotateY(${shiverY.toFixed(1)}deg) rotateZ(${(tilt * 0.4 + shiverZ).toFixed(1)}deg) scale(${(1.03 + u * 0.05).toFixed(3)})`;

          const squeeze = Math.sin(u * Math.PI * 2.6);
          upperL.style.transform = `rotateZ(${(46 + squeeze * 5.0).toFixed(1)}deg) rotateX(${(34 + squeeze * 5.5).toFixed(1)}deg) translateZ(${(30 + squeeze * 9).toFixed(1)}px)`;
          upperR.style.transform = `rotateZ(${(-46 - squeeze * 5.0).toFixed(1)}deg) rotateX(${(34 + squeeze * 5.5).toFixed(1)}deg) translateZ(${(30 + squeeze * 9).toFixed(1)}px)`;

          foreL.style.transform = `rotateZ(${(-42 - squeeze * 5.5).toFixed(1)}deg) rotateX(${(18 + squeeze * 5).toFixed(1)}deg) translateZ(${(38 + squeeze * 11).toFixed(1)}px)`;
          foreR.style.transform = `rotateZ(${(42 + squeeze * 5.5).toFixed(1)}deg) rotateX(${(18 + squeeze * 5).toFixed(1)}deg) translateZ(${(38 + squeeze * 11).toFixed(1)}px)`;

          handL.style.transform = `translateZ(${(48 + squeeze * 13).toFixed(1)}px) rotateZ(${(-28 - squeeze * 6.5).toFixed(1)}deg) rotateX(${(-16 + squeeze * 5.5).toFixed(1)}deg) scale(${(1.32 + squeeze * 0.06).toFixed(2)})`;
          handR.style.transform = `translateZ(${(48 + squeeze * 13).toFixed(1)}px) rotateZ(${(28 + squeeze * 6.5).toFixed(1)}deg) rotateX(${(-16 + squeeze * 5.5).toFixed(1)}deg) scale(${(1.32 + squeeze * 0.06).toFixed(2)})`;
        }

        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  } else {
    body.style.transform = "translate3d(0, 68px, 175px)";
    upperL.style.transform = "rotateZ(46deg) rotateX(34deg) translateZ(30px)";
    upperR.style.transform = "rotateZ(-46deg) rotateX(34deg) translateZ(30px)";
    foreL.style.transform = "rotateZ(-42deg) rotateX(18deg) translateZ(38px)";
    foreR.style.transform = "rotateZ(42deg) rotateX(18deg) translateZ(38px)";
    handL.style.transform = "translateZ(48px) rotateZ(-28deg) scale(1.32)";
    handR.style.transform = "translateZ(48px) rotateZ(28deg) scale(1.32)";
    await sleep(650);
  }

  stage.style.transform = "";
  [body, head, upperL, foreL, handL, upperR, foreR, handR].forEach((el) => { el.style.transform = ""; });
  overlay.classList.remove("screaming");
  actor.classList.remove("active");
  actor.hidden = true;
  overlay.hidden = true;
}

loadCharacterTextures().then(() => {
  initCharacterRigs();
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCharacterRigs);
} else {
  initCharacterRigs();
}
