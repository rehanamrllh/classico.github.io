const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const menu = $("#menu");
const nav = $("#nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map((link) => $(link.hash));

function setMenu(open) {
  menu.ariaExpanded = String(open);
  nav.inert = !open && mobile.matches;
}
const mobile = matchMedia("(max-width: 820px)");
menu.hidden = false;
setMenu(false);
mobile.addEventListener("change", () => setMenu(false));
menu.onclick = () => {
  setMenu(menu.ariaExpanded !== "true");
  if (menu.ariaExpanded === "true") links[0].focus({ preventScroll: true });
};
document.addEventListener(
  "keydown",
  (event) => {
    root.classList.add("keyboard");
    if (event.key === "Escape" && menu.ariaExpanded === "true") {
      setMenu(false);
      menu.focus();
    }
  },
  true,
);
document.addEventListener("pointerdown", () => root.classList.remove("keyboard"), true);
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", (event) => {
  if (!nav.contains(event.target) && event.target !== menu) setMenu(false);
});

function updateLocation() {
  const atEnd = scrollY + innerHeight >= root.scrollHeight - 2;
  const active = atEnd
    ? links.at(-1)
    : links[sections.findLastIndex((el) => el.getBoundingClientRect().top <= 110)] || links[0];
  if (active.ariaCurrent === "location") return;
  nav.querySelector("[aria-current]")?.removeAttribute("aria-current");
  active.ariaCurrent = "location";
}
window.addEventListener("scroll", updateLocation, { passive: true });
window.addEventListener("resize", updateLocation);
updateLocation();

const gallery = $(".gallery");
const photos = [...gallery.querySelectorAll(".photo")];
const filters = $(".filters");
const buttons = [...filters.querySelectorAll("button")];
let visible = photos;
const fades = new Map();
filters.hidden = false;
buttons.forEach((button, slot) => {
  button.onclick = (event) => {
    if (button.ariaPressed === "true") return;
    const grade = button.dataset.filter;
    buttons.forEach((item) => (item.ariaPressed = String(item === button)));
    filters.style.setProperty("--selection", `${slot * 100}%`);
    photos.forEach((photo) => (photo.hidden = grade !== "all" && grade !== photo.dataset.grade));
    visible = photos.filter((photo) => !photo.hidden);
    gallery.dataset.count = visible.length;
    $("#results").textContent = `${visible.length} foto`;
    // Keep captions at full contrast and reuse in-flight fades on rapid changes.
    for (const [photo, fade] of fades) {
      if (photo.hidden || !event.detail) fade.cancel();
      if (fade.playState !== "running") fades.delete(photo);
    }
    if (event.detail) {
      const easing = getComputedStyle(root).getPropertyValue("--ease").trim();
      for (const photo of visible) {
        if (fades.has(photo)) continue;
        const image = photo.querySelector("img");
        fades.set(photo, image.animate([{ opacity: 0.75 }, { opacity: 1 }], { duration: 160, easing }));
      }
    }
    updateLocation();
  };
});

const dialog = $("dialog");
const stage = $(".stage");
const reel = $(".reel");
const frames = [...reel.querySelectorAll("img")];
const full = $("#full");
let album = photos;
let index = 0;
let drag = null;
let frame = 0;
let offset = 0;
let velocity = 0;
let destination = 0;

function wrap(i) {
  return ((i % album.length) + album.length) % album.length;
}
function render() {
  frames.forEach((img, slot) => {
    const thumb = album[wrap(index + slot - 1)].querySelector("img");
    const preview = thumb.src.replace("/thumb-", "/");
    if (img.src !== preview) img.src = preview;
    img.onerror = () => {
      img.onerror = null;
      img.src = thumb.src;
    };
  });
  const photo = album[index];
  full.alt = photo.querySelector("img").alt;
  $("#caption").textContent = photo.querySelector("strong").textContent;
  $("#position").textContent =
    `${photo.querySelector("small").textContent} · ${index + 1} / ${album.length}`;
  $("#original").href = photo.href;
}

// Measure travel in photo widths. Recenter the three-frame strip as the
// nearest image changes so a new drag can start during a spring release.
function paint() {
  const shift = Math.round(offset);
  if (shift) {
    index = wrap(index + shift);
    offset -= shift;
    destination -= shift;
    render();
  }
  reel.style.transform = `translate3d(${-(1 + offset) * 100}%,0,0)`;
}
function finish() {
  cancelAnimationFrame(frame);
  frame = 0;
  drag = null;
  velocity = 0;
  offset = destination;
  paint();
}
function settle(target, instant = false) {
  destination = target;
  if (instant || reduced.matches) return finish();
  if (frame) return;
  let last = performance.now();
  function tick(now) {
    // Closed-form critically damped spring with the measured release velocity.
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    const rate = 26;
    const decay = Math.exp(-rate * dt);
    const distance = offset - destination;
    const slope = velocity + rate * distance;
    offset = destination + (distance + slope * dt) * decay;
    velocity = (velocity - rate * slope * dt) * decay;
    paint();
    if (Math.abs(offset - destination) < 0.001 && Math.abs(velocity) < 0.02) finish();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function step(direction, instant) {
  if (drag) return;
  settle(destination + direction, instant);
}
for (const link of [...photos, ...document.querySelectorAll(".print")]) {
  link.addEventListener("click", (event) => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    album = link.classList.contains("print") ? photos : visible;
    index = album.findIndex((photo) => photo.href === link.href);
    link.focus({ preventScroll: true });
    render();
    dialog.showModal();
  });
}
$("#prev").onclick = (event) => step(-1, !event.detail);
$("#next").onclick = (event) => step(1, !event.detail);
$("#close").onclick = () => dialog.close();
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") step(-1, true);
  if (event.key === "ArrowRight") step(1, true);
});
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  destination = 0;
  finish();
});

stage.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0 || drag) return;
  cancelAnimationFrame(frame);
  frame = 0;
  stage.setPointerCapture(event.pointerId);
  drag = {
    id: event.pointerId,
    start: event.clientX,
    y: event.clientY,
    last: event.clientX,
    time: event.timeStamp,
    width: stage.clientWidth,
    moved: false,
  };
});
stage.addEventListener("pointermove", (event) => {
  if (drag?.id !== event.pointerId) return;
  if (!drag.moved) {
    const travel = Math.abs(event.clientX - drag.start);
    if (travel < 6 || travel < Math.abs(event.clientY - drag.y)) return;
    drag.moved = true;
    velocity = 0;
  }
  const delta = (drag.last - event.clientX) / drag.width;
  const dt = Math.max(8, event.timeStamp - drag.time);
  velocity = Math.max(-5, Math.min(5, (delta * 1000) / dt));
  offset += delta;
  drag.time = event.timeStamp;
  drag.last = event.clientX;
  paint();
});
function release(event) {
  if (drag?.id !== event.pointerId) return;
  const moved = drag.moved;
  if (event.type !== "pointerup" || event.timeStamp - drag.time > 80) velocity = 0;
  drag = null;
  const projected = offset + velocity * 0.12;
  settle(moved ? Math.round(projected) : destination);
}
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", release);
stage.addEventListener("lostpointercapture", release);
