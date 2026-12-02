const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

function makeRealPreview(charKey) {
  let content = html
    .replace('<main id="setup" class="screen menu-screen">', '<main id="setup" class="screen menu-screen" hidden>')
    .replace('id="screamerOverlay" class="screamer-overlay" hidden', 'id="screamerOverlay" class="screamer-overlay screaming"');

  content = content.replace('</body>', `
<script>
window.addEventListener("load", async () => {
  await loadCharacterTextures();
  initCharacterRigs();
  const stage = document.getElementById("screamerStage");
  const actor = stage.querySelector('.screamer-actor[data-char="${charKey}"]');
  actor.hidden = false;
  actor.classList.add("active");

  const body = actor.querySelector(".sc-body");
  const head = actor.querySelector(".sc-head-wrap");
  const upperL = actor.querySelector(".sc-upper-l");
  const foreL = actor.querySelector(".sc-forearm-l");
  const handL = actor.querySelector(".sc-hand-l");
  const upperR = actor.querySelector(".sc-upper-r");
  const foreR = actor.querySelector(".sc-forearm-r");
  const handR = actor.querySelector(".sc-hand-r");

  stage.style.transform = 'translate3d(4px, -3px, 0) rotate(1.0deg)';
  body.style.transform = 'translate3d(-2px, 68px, 180px) rotateZ(1.0deg)';
  head.style.transform = 'translate3d(0, -2px, 42px) rotateX(-3deg) rotateY(4deg) rotateZ(-3deg) scale(1.05)';

  upperL.style.transform = 'rotateZ(46deg) rotateX(34deg) translateZ(30px)';
  upperR.style.transform = 'rotateZ(-46deg) rotateX(34deg) translateZ(30px)';
  foreL.style.transform = 'rotateZ(-42deg) rotateX(18deg) translateZ(38px)';
  foreR.style.transform = 'rotateZ(42deg) rotateX(18deg) translateZ(38px)';
  handL.style.transform = 'translateZ(48px) rotateZ(-28deg) rotateX(-16deg) scale(1.32)';
  handR.style.transform = 'translateZ(48px) rotateZ(28deg) rotateX(-16deg) scale(1.32)';
});
</script>
</body>`);

  fs.writeFileSync(`tmp_fix_${charKey}.html`, content);
}

["cronista", "arbitro", "cartografo", "contador"].forEach(makeRealPreview);
