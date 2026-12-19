// small seeded random generator: same text always gives the same look
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FONTS = 5;   // f0..f4 in cutout.css
const STYLES = 4;  // s0..s3 in cutout.css

export function cutout(el) {
  const text = el.textContent.trim();
  if (!text || el.dataset.cut === text) return;
  el.dataset.cut = text;

  // screen readers read the label; the loose letters are hidden from them
  el.setAttribute("aria-label", text);

  const rand = mulberry32(hash(text));
  const pick = (n) => Math.floor(rand() * n);

  el.innerHTML = "";
  let i = 0;
  for (const ch of text) {
    if (ch === " ") {
      const gap = document.createElement("span");
      gap.className = "cut-space";
      el.append(gap);
      continue;
    }
    const s = document.createElement("span");
    s.className = `cut f${pick(FONTS)} s${pick(STYLES)}`;
    s.textContent = ch;
    s.setAttribute("aria-hidden", "true");
    s.style.setProperty("--r", `${(rand() * 14 - 7).toFixed(1)}deg`);   // tilt
    s.style.setProperty("--y", `${(rand() * 0.16 - 0.08).toFixed(2)}em`); // vertical offset
    s.style.setProperty("--k", (0.92 + rand() * 0.2).toFixed(2));        // size
    s.style.setProperty("--i", i++);                                     // order, for the pop-in
    el.append(s);
  }
  el.classList.add("cutout");
}

export function initCutouts() {
  document.querySelectorAll("#hero-name, .panel h2").forEach(cutout);
}