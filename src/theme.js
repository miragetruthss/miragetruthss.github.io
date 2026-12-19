export function initTheme() {
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const next = root.dataset.theme === "p5" ? "p3" : "p5";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  });
}
