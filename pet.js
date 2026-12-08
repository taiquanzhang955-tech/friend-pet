const cellWidth = 192;
const cellHeight = 208;
const sectors = 16;
const deadZone = 24;
const idleDurations = [280, 110, 110, 140, 140, 320];
const idlePeriod = idleDurations.reduce((sum, duration) => sum + duration, 0);

const canvas = document.querySelector("#pet");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sheet = new Image();
let pointer = null;
let lastFrame = "";

function idleColumn(time) {
  let elapsed = time % idlePeriod;
  return idleDurations.findIndex(duration => {
    elapsed -= duration;
    return elapsed < 0;
  });
}

function lookDirection(dx, dy) {
  const angle = Math.atan2(dx, -dy);
  return (Math.round(angle * sectors / (2 * Math.PI)) + sectors) % sectors;
}

function draw(time) {
  let row = 0;
  let column = reducedMotion.matches ? 0 : idleColumn(time);

  if (pointer && !reducedMotion.matches) {
    const bounds = canvas.getBoundingClientRect();
    const dx = pointer.x - (bounds.left + bounds.width / 2);
    const dy = pointer.y - (bounds.top + bounds.height / 2);

    if (Math.hypot(dx, dy) >= deadZone) {
      const direction = lookDirection(dx, dy);
      row = 9 + Math.floor(direction / 8);
      column = direction % 8;
    }
  }

  const frame = row + ":" + column;
  if (frame !== lastFrame) {
    context.clearRect(0, 0, cellWidth, cellHeight);
    context.drawImage(sheet, column * cellWidth, row * cellHeight,
      cellWidth, cellHeight, 0, 0, cellWidth, cellHeight);
    lastFrame = frame;
  }
  requestAnimationFrame(draw);
}

window.addEventListener("pointermove", event => {
  if (event.pointerType !== "touch") {
    pointer = { x: event.clientX, y: event.clientY };
  }
});
document.documentElement.addEventListener("pointerleave", () => { pointer = null; });
window.addEventListener("blur", () => { pointer = null; });

sheet.onload = () => requestAnimationFrame(draw);
sheet.onerror = () => {
  document.querySelector("#status").textContent = "图集加载失败。请确认 spritesheet.png 与网页位于同一目录。";
};
sheet.src = "./spritesheet.png";
