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
/* ===== Visual upgrade ===== */
const add = (tag, className, parent) => parent.appendChild(Object.assign(document.createElement(tag), { className }));

/* Scroll progress bar and back-to-top */
const bar = add("div", "progress", document.body);
const toTop = add("button", "to-top", document.body);
toTop.type = "button";
toTop.textContent = "↑";
toTop.setAttribute("aria-label", "Back to top");
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  toTop.hidden = scrollY < 600;
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Typing effect for the role line */
if (!calm) {
  const role = $(".role");
  const words = ["SQL", "Python", "Excel", "Power BI", "Tableau"];
  role.setAttribute("aria-label", role.textContent);
  role.textContent = "Aspiring Data Analyst · ";
  const out = add("span", "typed", role);
  out.setAttribute("aria-hidden", "true");
  let w = 0, n = 0, step = 1;
  (function type() {
    n += step;
    out.textContent = words[w].slice(0, n);
    let wait = step > 0 ? 110 : 60;
    if (n === words[w].length) { step = -1; wait = 1400; }
    else if (n === 0) { step = 1; w = (w + 1) % words.length; wait = 250; }
    setTimeout(type, wait);
  })();
}

/* Show 7 projects first, the rest on request */
const LIMIT = 7;
let expanded = false;
const wrap = add("div", "more-wrap", $("#projects .container"));
const moreBtn = add("button", "btn", wrap);
moreBtn.type = "button";
function limitProjects() {
  const shown = $$(".project").filter(card => !card.hidden);
  $$(".project").forEach(card => card.classList.remove("extra"));
  if (!expanded) shown.slice(LIMIT).forEach(card => card.classList.add("extra"));
  wrap.hidden = shown.length <= LIMIT;
  moreBtn.textContent = expanded ? "Show fewer" : `Show all ${shown.length} projects`;
  moreBtn.setAttribute("aria-expanded", String(expanded));
  onScroll();
}
moreBtn.addEventListener("click", () => {
  expanded = !expanded;
  limitProjects();
  if (!expanded) $("#projects").scrollIntoView();
});
$$("[data-filter]").forEach(b => b.addEventListener("click", limitProjects));
limitProjects();
