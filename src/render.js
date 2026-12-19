import games from "../data/games.json";
import books from "../data/books.json";
import music from "../data/music.json";

const $ = (selector) => document.querySelector(selector);

function renderGames() {
  const list = $("#games-list");
  if (!games.length) { list.textContent = "No games yet."; return; }

  list.innerHTML = games.map((g) => `
    <article class="game">
      ${g.cover ? `<img src="${g.cover}" alt="${g.title}" loading="lazy">` : `<div class="no-cover">${g.title}</div>`}
      <h3>${g.title}</h3>
      <p class="hours">${g.hours} h played</p>
      <p>${g.like}</p>
    </article>
  `).join("");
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

export function renderAll() {
  renderGames();
  renderBooks();
  renderMusic();
}
