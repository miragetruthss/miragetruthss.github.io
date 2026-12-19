import games from "../data/games.json";
import books from "../data/books.json";
import music from "../data/music.json";
import profile from "../data/profile.json";
import otaku from "../data/otaku.json";
import setup from "../data/setup.json";
import projects from "../data/projects.json";
import socials from "../data/socials.json";
import steam from "../data/steam.json";

const $ = (selector) => document.querySelector(selector);

function renderGames() {
  const list = $("#games-list");
  if (!games.length) { list.textContent = "No games yet."; return; }

  list.innerHTML = games.map((g) => {
    const info = steam.games[g.appid];
    const hours = info ? info.hours : g.hours;
    const cover = g.cover || (g.appid ? `/images/games/${g.appid}.jpg` : "");
    return `
      <article class="game">
        ${cover ? `<img src="${cover}" alt="${g.title}" loading="lazy">` : `<div class="no-cover">${g.title}</div>`}
        <h3>${g.title}</h3>
        ${hours != null ? `<p class="hours">${hours} h played</p>` : ""}
        <p>${g.like}</p>
      </article>`;
  }).join("");

  // if a cover file is missing, fall back to a title block
  list.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      const box = document.createElement("div");
      box.className = "no-cover";
      box.textContent = img.alt;
      img.replaceWith(box);
    });
  });
}

function timeAgo(unix) {
  const s = Date.now() / 1000 - unix;
  for (const [name, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    const n = Math.floor(s / size);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

function renderLastPlayed() {
  const box = $("#last-played");
  const lp = steam.lastPlayed;
  if (!lp) { box.hidden = true; return; }
  $("#lp-body").innerHTML = `
    <span class="lp-label">last played</span>
    <strong>${lp.name}</strong>
    <span class="lp-when">${timeAgo(lp.at)}</span>`;
  $("#lp-tab").addEventListener("click", () => box.classList.toggle("open"));
}

let currentBook = 0;

function showBook(index) {
  if (!books.length) return;
  currentBook = (index + books.length) % books.length;
  const b = books[currentBook];

  document.querySelectorAll(".spine").forEach((el, i) => {
    el.classList.toggle("active", i === currentBook);
  });

  $("#book-detail").innerHTML = `
    ${b.cover ? `<img src="${b.cover}" alt="${b.title}">` : ""}
    <h3>${b.title}</h3>
    <p class="author">${b.author}</p>
    <p>${b.story}</p>
  `;
}

function renderBooks() {
  const shelf = $("#books-shelf");
  if (!books.length) { shelf.textContent = "No books yet."; return; }

  shelf.innerHTML = books.map((b, i) =>
    `<button class="spine" type="button" data-index="${i}">${b.title}</button>`
  ).join("");

  shelf.addEventListener("click", (e) => {
    const spine = e.target.closest(".spine");
    if (spine) showBook(Number(spine.dataset.index));
  });
  $("#book-prev").addEventListener("click", () => showBook(currentBook - 1));
  $("#book-next").addEventListener("click", () => showBook(currentBook + 1));
  showBook(0);
}

function mostCommon(items, key) {
  const counts = {};
  items.forEach((item) => {
    const value = item[key];
    if (value) counts[value] = (counts[value] || 0) + 1;
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return sorted.length ? sorted[0][0] : "-";
}

function renderMusic() {
  $("#music-stats").innerHTML = `
    <p>Tracks: ${music.length}</p>
    <p>Top language: ${mostCommon(music, "language")}</p>
    <p>Top genre: ${mostCommon(music, "genre")}</p>
  `;
  $("#music-list").innerHTML = music.map((m) =>
    `<li><span class="song">${m.title}</span> <span class="artist">${m.artist}</span></li>`
  ).join("");
}

function renderHero() {
  $("#hero-name").textContent = profile.name;
  $("#hero-alias").textContent = profile.alias;
  $("#hero-tagline").textContent = profile.tagline;
}

function renderAbout() {
  $("#about-intro").textContent = profile.intro;
  $("#about-facts").innerHTML = profile.facts
    .map((f) => `<dt>${f.label}</dt><dd>${f.value}</dd>`)
    .join("");
}

function renderOtaku() {
  $("#otaku-stats").innerHTML = `
    <p>Watched: ${otaku.stats.watched}</p>
    <p>Read: ${otaku.stats.read}</p>`;

  // group favorites by category, keeping the order you wrote them in
  const groups = {};
  otaku.favorites.forEach((f) => (groups[f.category] ||= []).push(f));

  $("#otaku-favs").innerHTML = Object.entries(groups).map(([cat, items]) => `
    <div class="otaku-group">
      <h3>${cat}</h3>
      ${items.map((i) => `
        <p><strong>${i.title}</strong> <span class="artist">${i.type}</span>
        ${i.note ? `<br><span class="artist">${i.note}</span>` : ""}</p>`).join("")}
    </div>`).join("");
}

function renderSetup() {
  const dl = (rows) => rows.map((r) => `<dt>${r.label}</dt><dd>${r.value}</dd>`).join("");
  $("#setup-specs").innerHTML = `
    <dl>${dl(setup.hardware)}</dl>
    <dl>${dl(setup.software)}</dl>`;
  $("#setup-shots").innerHTML = setup.screenshots.map((s) => `
    <figure><img src="${s.src}" alt="${s.caption}" loading="lazy">
    <figcaption>${s.caption}</figcaption></figure>`).join("");
  $("#setup-links").innerHTML = setup.links.map((l) =>
    `<a href="${l.href}" target="_blank" rel="noopener" data-magnetic>${l.label}</a>`).join("");
}

function renderProjects() {
  const list = $("#projects-list");
  if (!projects.length) { list.textContent = "More coming soon."; return; }
  list.innerHTML = projects.map((p) => `
    <article class="project">
      <h3>${p.href ? `<a href="${p.href}" target="_blank" rel="noopener">${p.title}</a>` : p.title}</h3>
      <p>${p.desc}</p>
      <p class="artist">${(p.tags || []).join(" · ")}</p>
    </article>`).join("");
}

function renderSocials() {
  $("#socials-list").innerHTML = socials.map((s) =>
    `<li><a href="${s.href}" target="_blank" rel="noopener" data-magnetic>${s.label}</a></li>`).join("");
}

export function renderAll() {
  [
    renderHero, renderAbout, renderGames, renderBooks, renderMusic,
    renderOtaku, renderSetup, renderProjects, renderSocials, renderLastPlayed,
  ].forEach((fn) => {
    try { fn(); } catch (e) { console.error(`${fn.name} failed:`, e); }
  });
}