// Samruddhi Shinde - Portfolio interactions
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const root = document.documentElement;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Theme (remembers the visitor's choice) */
function readTheme() { try { return localStorage.getItem("theme"); } catch { return null; } }
function saveTheme(t) { try { localStorage.setItem("theme", t); } catch { /* storage blocked */ } }
root.dataset.theme = readTheme() || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
$("#themeBtn").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  saveTheme(root.dataset.theme);
});

/* Mobile menu */
const menu = $("#menu");
const menuBtn = $("#menuBtn");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* Highlight the current section in the menu */
const sections = $$("main section[id]");
function markActive() {
  let current = sections[0].id;
  sections.forEach(s => { if (s.getBoundingClientRect().top <= 140) current = s.id; });
  $$("a", menu).forEach(a => a.classList.toggle("active", a.hash === `#${current}`));
}
window.addEventListener("scroll", markActive, { passive: true });
markActive();

/* Scroll reveal */
if ("IntersectionObserver" in window) {
  root.classList.add("js");
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  }), { threshold: 0.08 });
  $$(".reveal").forEach(el => observer.observe(el));
}

/* Count-up numbers */
if (!calm) {
  $$("[data-count]").forEach(el => {
    const end = Number(el.dataset.count);
    const decimals = (el.dataset.count.split(".")[1] || "").length;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min(Math.max((now - start) / 1100, 0), 1);
      el.textContent = (end * p).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });
}

/* Project filter */
$$("[data-filter]").forEach(button => button.addEventListener("click", () => {
  const value = button.dataset.filter;
  $$("[data-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === button)));
  $$(".project").forEach(card => { card.hidden = value !== "all" && card.dataset.tool !== value; });
}));

/* Dashboard viewer */
const viewer = $("#viewer");
let pages = [], page = 0, title = "";
function showPage(i) {
  page = (i + pages.length) % pages.length;
  $("#viewerImg").src = pages[page];
  $("#viewerImg").alt = `${title}, page ${page + 1}`;
  $("#viewerCount").textContent = `${page + 1} / ${pages.length}`;
}
$$(".shot").forEach(button => button.addEventListener("click", () => {
  pages = button.dataset.images.split(",");
  title = button.dataset.title;
  $("#viewerTitle").textContent = title;
  showPage(0);
  viewer.showModal();
}));
$("#prevBtn").addEventListener("click", () => showPage(page - 1));
$("#nextBtn").addEventListener("click", () => showPage(page + 1));
$("#closeBtn").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") showPage(page - 1);
  if (e.key === "ArrowRight") showPage(page + 1);
});

/* Copy email */
$("#copyBtn").addEventListener("click", async e => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = "Copied ✓";
  } catch {
    button.textContent = "Select the email above";
  }
  setTimeout(() => { button.textContent = "Copy email"; }, 2000);
});

$("#year").textContent = new Date().getFullYear();
/* ===== New look ===== */
/* Moving tool strip under the hero (list is doubled for a seamless loop) */
const tools = ["SQL", "Python", "Excel", "Power BI", "Tableau", "Pandas", "NumPy", "DAX"];
const strip = document.createElement("div");
strip.className = "marquee";
const items = hidden => tools.map(t => `<span${hidden ? ' aria-hidden="true"' : ""}>${t}</span>`).join("");
strip.innerHTML = `<div>${items(false)}${items(true)}</div>`;
$("#home").after(strip);

/* Cards appear one after another */
[".skills .skill", ".projects .project"].forEach((selector, i) =>
  $$(selector).forEach((card, n) => card.style.setProperty("--d", `${(n % (i ? 2 : 3)) * 0.12}s`)));

/* Heading underline draws in */
if ("IntersectionObserver" in window) {
  const lines = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); }));
  $$(".section h2").forEach(h => lines.observe(h));
} else {
  $$(".section h2").forEach(h => h.classList.add("in"));
}

/* Scroll progress bar */
const bar = document.body.appendChild(Object.assign(document.createElement("div"), { className: "progress" }));
function progress() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}
window.addEventListener("scroll", progress, { passive: true });
progress();
