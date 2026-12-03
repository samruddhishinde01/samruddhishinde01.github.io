/* =========================================================
   Portfolio interactions
   ========================================================= */

/* ---------- EDIT YOUR DETAILS HERE ---------- */
const CONFIG = {
  email: "",     // e.g. "yourname@example.com"
  linkedin: "",  // e.g. "https://www.linkedin.com/in/your-id"

  // Screenshot paths, e.g. business: "images/business.png"
  images: {
    business: "",
    loan: "",
    ecommerce: "",
    patient: "",
    parking: "",
    hr: ""
  }
};
/* -------------------------------------------- */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

document.documentElement.classList.add("js");

/* ---------- Toast message ---------- */
const toast = $("#toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

/* ---------- Email and LinkedIn links ---------- */
function setupContact(type, href, label) {
  $$(`[data-link="${type}"]`).forEach(link => {
    if (CONFIG[type]) {
      link.href = href;
      if (type === "linkedin") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    } else {
      link.addEventListener("click", () => showToast(`${label} has not been added yet.`));
    }
  });
  if (CONFIG[type]) {
    $$(`[data-text="${type}"]`).forEach(el => {
      el.textContent = type === "email" ? CONFIG.email : "View my profile";
    });
  }
}
setupContact("email", `mailto:${CONFIG.email}`, "Email address");
setupContact("linkedin", CONFIG.linkedin, "LinkedIn profile");

/* ---------- Screenshots (placeholder stays if a file is missing) ---------- */
$$("[data-preview]").forEach(box => {
  const src = CONFIG.images[box.dataset.preview];
  if (!src) return;
  const img = new Image();
  img.alt = `${$("span", box).textContent} screenshot`;
  img.onload = () => box.replaceChildren(img);
  img.src = src;
});

/* ---------- Mobile menu ---------- */
const menu = $("#menu");
const menuBtn = $("#menuBtn");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", e => { if (!e.target.closest(".nav")) setMenu(false); });

/* ---------- Header shadow, active link, back to top ---------- */
const header = $("#header");
const toTop = $("#toTop");
const sections = $$("main section[id]");
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 10);
  toTop.classList.toggle("show", y > 500);

  let current = sections[0].id;
  sections.forEach(s => { if (s.getBoundingClientRect().top <= 120) current = s.id; });
  if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
    current = sections[sections.length - 1].id;
  }
  $$("a", menu).forEach(a => a.classList.toggle("active", a.hash === `#${current}`));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0 }));

/* ---------- Scroll reveal ---------- */
const revealItems = $$(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  revealItems.forEach(el => observer.observe(el));
} else {
  revealItems.forEach(el => el.classList.add("visible"));
}

/* ---------- Modal: project overview and image viewer ---------- */
const modal = $("#modal");
const modalBody = $("#modalBody");

function openModal(title, nodes) {
  $("#modalTitle").textContent = title;
  modalBody.replaceChildren(...nodes);
  modal.showModal();
}
$("#modalClose").addEventListener("click", () => modal.close());
// A click on the dark backdrop targets the dialog element itself
modal.addEventListener("click", e => {
  const box = modal.getBoundingClientRect();
  const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
  if (e.target === modal && outside) modal.close();
});

$$("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".project");
    const heading = document.createElement("strong");
    heading.textContent = "Question explored";
    const nodes = [".preview", ".desc"].map(s => $(s, card).cloneNode(true));
    const question = $(".question", card).cloneNode(true);
    question.hidden = false;
    nodes.push(heading, question, $(".tags", card).cloneNode(true));

    const repo = $(".actions a", card);
    if (repo) {
      const link = repo.cloneNode(true);
      link.className = "btn btn-primary";
      nodes.push(link);
    }
    openModal($("h3", card).textContent, nodes);
  });
});

$$("[data-zoom]").forEach(button => {
  button.addEventListener("click", () => {
    openModal(button.dataset.title, [$(".preview", button).cloneNode(true)]);
  });
});

/* ---------- Links not provided yet ---------- */
$$("[data-pending]").forEach(el => {
  el.addEventListener("click", () => showToast(el.dataset.pending));
});

/* ---------- Footer year ---------- */
$("#year").textContent = new Date().getFullYear();
