const header = document.querySelector(".site-header");
const progress = document.querySelector("[data-progress]");
const menu = document.querySelector("#site-nav");
const toggle = document.querySelector(".nav-toggle");
const viewer = document.querySelector(".image-viewer");
const preview = viewer.querySelector("img");
const closePreview = viewer.querySelector(".image-viewer__close");
const caption = viewer.querySelector(".image-viewer__caption");
const imageControls = viewer.querySelector(".image-viewer__controls");
const imageCount = viewer.querySelector(".image-viewer__count");
const images = [...document.querySelectorAll("[data-image]")];
const desktop = window.matchMedia("(min-width: 981px)");
let currentImage = 0;
let imageTrigger;

function syncScroll() {
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${scrollRange > 0 ? window.scrollY / scrollRange : 0})`;
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.classList.toggle("is-locked", open);
}

window.addEventListener("scroll", syncScroll, { passive: true });
window.addEventListener("resize", syncScroll);
window.addEventListener("load", syncScroll);
desktop.addEventListener("change", () => setMenu(false));
syncScroll();

toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") === "false"));
menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    toggle.focus();
  }
});

function showImage(index) {
  currentImage = (index + images.length) % images.length;
  const link = images[currentImage];
  preview.src = link.href;
  preview.alt = link.querySelector("img").alt;
  caption.textContent = link.closest("figure").querySelector("figcaption").textContent.trim();
  imageCount.textContent = `${currentImage + 1} / ${images.length}`;
  viewer.scrollTop = 0;
}

imageControls.hidden = images.length < 2;
images.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof viewer.showModal !== "function") return;
    event.preventDefault();
    imageTrigger = link;
    showImage(index);
    viewer.showModal();
    closePreview.focus();
  });
});

imageControls.querySelectorAll("[data-image-step]").forEach((button) => {
  button.addEventListener("click", () => showImage(currentImage + Number(button.dataset.imageStep)));
});
viewer.addEventListener("keydown", (event) => {
  if (images.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
  event.preventDefault();
  showImage(currentImage + (event.key === "ArrowRight" ? 1 : -1));
});

closePreview.addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => imageTrigger?.focus({ preventScroll: true }));

function openSource(hash) {
  const entry = document.getElementById(hash.slice(1));
  if (entry?.matches(".source-entry")) entry.open = true;
}

document.querySelectorAll('a[href^="#source-"]').forEach((link) => {
  link.addEventListener("click", () => openSource(link.hash));
});
window.addEventListener("hashchange", () => openSource(window.location.hash));
document.querySelectorAll(".source-entry").forEach((entry) => entry.addEventListener("toggle", syncScroll));
openSource(window.location.hash);
