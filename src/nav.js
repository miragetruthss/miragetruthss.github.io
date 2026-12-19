import gsap from "gsap";
import { goToPanel, getActiveIndex } from "./scroll.js";

// Same order as the panels in index.html. Swap the emoji for real icons later.
const SECTIONS = [
  { label: "Home", icon: "🏠" },
  { label: "About", icon: "👤" },
  { label: "Games", icon: "🎮" },
  { label: "Books", icon: "📚" },
  { label: "Music", icon: "🎵" },
  { label: "Otaku", icon: "⛩️" },
  { label: "Setup", icon: "🖥️" },
  { label: "Projects", icon: "🛠️" },
  { label: "Socials", icon: "🔗" },
];

// Replace the "#" ones with your real links
const SOCIALS = [
  { label: "GitHub", href: "https://github.com/miragetruthss" },
  { label: "Discord", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "Steam", href: "#" },
  { label: "Email", href: "mailto:you@example.com" },
];

export function initNav() {
  const nav = document.querySelector("#nav");
  const toggle = document.querySelector("#nav-toggle");
  const icon = document.querySelector("#nav-icon");
  const menu = document.querySelector("#nav-menu");

  menu.innerHTML =
    SECTIONS.map((s, i) => `
      <li>
        <button type="button" class="nav-item" data-index="${i}" data-magnetic>
          <span>${s.icon}</span>${s.label}
        </button>
      </li>`).join("") +
    `<li class="nav-socials">${SOCIALS.map((s) =>
      `<a href="${s.href}" target="_blank" rel="noopener" data-magnetic>${s.label}</a>`
    ).join("")}</li>`;

  const items = menu.querySelectorAll(".nav-item");

  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));

  menu.addEventListener("click", (e) => {
    const item = e.target.closest(".nav-item");
    if (!item) return;
    goToPanel(Number(item.dataset.index));
    setOpen(false);
  });

  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // Keep the button icon and the highlighted menu item in sync with the scroll position
  let current = -1;
  function update() {
    const idx = getActiveIndex();
    if (idx === current) return;
    current = idx;

    items.forEach((el, i) => el.classList.toggle("active", i === idx));

    gsap.to(icon, {
      scale: 0, rotate: 90, duration: 0.12,
      onComplete: () => {
        icon.textContent = SECTIONS[idx].icon;
        gsap.to(icon, { scale: 1, rotate: 0, duration: 0.25, ease: "back.out(2)" });
      },
    });
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", update);

  update();
}
