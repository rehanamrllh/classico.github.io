const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");
const links = [...nav.querySelectorAll("a")];

menu.addEventListener("click", () => {
  menu.ariaExpanded = String(menu.ariaExpanded !== "true");
  if (menu.ariaExpanded === "true") links[0].focus();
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
nav.addEventListener("focusout", (event) => {
  if (
    event.relatedTarget &&
    !nav.contains(event.relatedTarget) &&
    event.relatedTarget !== menu
  ) {
    menu.ariaExpanded = "false";
  }
});

function markSection() {
  const current =
    links
      .filter(
        (link) =>
          document.querySelector(link.hash).getBoundingClientRect().top <= 120,
      )
      .pop() || links[0];
  for (const link of links) {
    if (current === link) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", markSection, { passive: true });
markSection();

const filters = document.querySelectorAll("[data-filter]");
const photos = [...document.querySelectorAll(".photo")];
const dialog = document.querySelector("dialog");
let visible = photos;
let index = 0;

for (const button of filters) {
  button.addEventListener("click", () => {
    const grade = button.dataset.filter;
    for (const filter of filters)
      filter.ariaPressed = String(filter === button);
    for (const photo of photos)
      photo.hidden = grade !== "all" && photo.dataset.grade !== grade;
    visible = photos.filter((photo) => !photo.hidden);
  });
}

function showPhoto(offset) {
  index = (index + offset + visible.length) % visible.length;
  const photo = visible[index];
  const preview = photo.querySelector("img").src.replace("/thumb-", "/");
  const full = document.querySelector("#full");
  full.src = preview;
  full.alt = photo.querySelector("img").alt;
  document.querySelector("#caption").textContent =
    photo.querySelector("strong").textContent;
  document.querySelector("#position").textContent =
    `${photo.querySelector("small").textContent} · ${index + 1} / ${visible.length}`;
  document.querySelector("#original").href = photo.href;
}
for (const photo of photos) {
  photo.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    index = visible.indexOf(photo);
    showPhoto(0);
    dialog.showModal();
  });
}
document.querySelector("#prev").onclick = () => showPhoto(-1);
document.querySelector("#next").onclick = () => showPhoto(1);
document.querySelector("#close").onclick = () => dialog.close();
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
