const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map((link) => document.querySelector(link.hash));
const mobile = matchMedia("(max-width: 820px)");
menu.hidden = false;
mobile.addEventListener("change", () => {
  menu.ariaExpanded = "false";
});

menu.addEventListener("click", () => {
  menu.ariaExpanded = String(menu.ariaExpanded !== "true");
  if (menu.ariaExpanded === "true") links[0].focus({ preventScroll: true });
});
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) menu.ariaExpanded = "false";
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.ariaExpanded === "true") {
    menu.ariaExpanded = "false";
    menu.focus();
  }
});
document.addEventListener("focusin", (event) => {
  if (menu.ariaExpanded === "true" && !nav.contains(event.target) && event.target !== menu) {
    menu.ariaExpanded = "false";
  }
});

let active = links[0];
function markSection() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atEnd
    ? links.at(-1)
    : links[sections.findLastIndex((section) => section.getBoundingClientRect().top <= 120)] || links[0];
  if (active === current) return;
  active.removeAttribute("aria-current");
  current.setAttribute("aria-current", "location");
  active = current;
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

const filters = document.querySelectorAll("[data-filter]");
const photos = [...document.querySelectorAll(".photo")];
const dialog = document.querySelector("dialog");
document.querySelector(".filters").hidden = false;
let visible = photos;
let index = 0;

for (const button of filters) {
  button.addEventListener("click", () => {
    const grade = button.dataset.filter;
    for (const filter of filters) filter.ariaPressed = String(filter === button);
    for (const photo of photos) photo.hidden = grade !== "all" && photo.dataset.grade !== grade;
    visible = photos.filter((photo) => !photo.hidden);
    document.querySelector("#results").textContent =
      `${grade === "all" ? "Album kelas" : button.textContent} · ${visible.length} foto`;
    document.querySelector(".gallery").dataset.count = visible.length;
    markSection();
  });
}

function showPhoto(offset) {
  index = (index + offset + visible.length) % visible.length;
  const photo = visible[index];
  const preview = photo.querySelector("img").getAttribute("src").replace("/thumb-", "/");
  const full = document.querySelector("#full");
  full.src = preview;
  full.alt = photo.querySelector("img").alt;
  document.querySelector("#caption").textContent = photo.querySelector("strong").textContent;
  document.querySelector("#position").textContent =
    `${photo.querySelector("small").textContent} · ${index + 1} / ${visible.length}`;
  document.querySelector("#original").href = photo.href;
}
for (const photo of photos) {
  photo.addEventListener("click", (event) => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    index = visible.indexOf(photo);
    showPhoto(0);
    dialog.showModal();
  });
}
document.querySelector("#prev").onclick = () => showPhoto(-1);
document.querySelector("#next").onclick = () => showPhoto(1);
document.querySelector("#close").onclick = () => dialog.close();
// Keep vertical scrolling and pinch-to-zoom available in the viewer.
const image = document.querySelector("#full");
let start;
image.addEventListener(
  "touchstart",
  (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
image.addEventListener("touchend", (event) => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    showPhoto(dx < 0 ? 1 : -1);
  }
});
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showPhoto(-1);
  if (event.key === "ArrowRight") showPhoto(1);
});
dialog.addEventListener("click", (event) => {
  const bounds = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom)
  )
    dialog.close();
});
