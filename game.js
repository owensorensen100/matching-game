const ANIMALS = [
  ["🦊", "fox"], ["🐼", "panda"], ["🐸", "frog"], ["🐙", "octopus"],
  ["🦁", "lion"], ["🐧", "penguin"], ["🦋", "butterfly"], ["🐢", "turtle"],
  ["🦉", "owl"], ["🐳", "whale"], ["🐝", "bee"], ["🦄", "unicorn"],
];
const PAIRS = { easy: 6, medium: 8, hard: 12 };
const MISMATCH_DELAY = 800;

const $ = (id) => document.getElementById(id);
const board = $("board");
const difficulty = $("difficulty");

let picked = [];
let moves = 0;
let matched = 0;
let seconds = 0;
let timer = null;
let flipBack = null;

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const bestKey = () => `matching-game-best-${difficulty.value}`;

// Storage can be unavailable (e.g. private browsing); the game still works.
function loadBest() {
  try { return Number(localStorage.getItem(bestKey())) || null; } catch { return null; }
}
function saveBest(value) {
  try { localStorage.setItem(bestKey(), value); } catch { /* not saved */ }
}

function updateStats() {
  $("moves").textContent = moves;
  $("time").textContent = formatTime(seconds);
  $("pairs").textContent = `${matched}/${PAIRS[difficulty.value]}`;
  const best = loadBest();
  $("best").textContent = best ? `${best} moves` : "–";
}

function labelCard(card) {
  const { name, position } = card.dataset;
  const state = card.classList.contains("matched") ? `${name}, matched`
    : card.classList.contains("flipped") ? name : "face down";
  card.setAttribute("aria-label", `Card ${position}: ${state}`);
}

function createCard([emoji, name], index) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  card.dataset.name = name;
  card.dataset.position = index + 1;
  card.innerHTML = `<span class="inner" aria-hidden="true">
    <span class="face back">?</span><span class="face front">${emoji}</span></span>`;
  card.addEventListener("click", () => flip(card));
  labelCard(card);
  return card;
}

function newGame() {
  clearInterval(timer);
  clearTimeout(flipBack);
  timer = null;
  picked = [];
  moves = matched = seconds = 0;

  const animals = shuffle(ANIMALS).slice(0, PAIRS[difficulty.value]);
  board.className = `board ${difficulty.value}`;
  board.replaceChildren(...shuffle([...animals, ...animals]).map(createCard));
  $("status").textContent = "";
  updateStats();
}

function flip(card) {
  if (picked.length === 2 || card.classList.contains("flipped")) return;

  timer ??= setInterval(() => {
    seconds++;
    $("time").textContent = formatTime(seconds);
  }, 1000);

  card.classList.add("flipped");
  labelCard(card);
  picked.push(card);
  if (picked.length < 2) return;

  moves++;
  const pair = picked;
  if (pair[0].dataset.name === pair[1].dataset.name) {
    matched++;
    pair.forEach((c) => { c.classList.add("matched"); labelCard(c); });
    picked = [];
    if (matched === PAIRS[difficulty.value]) win();
  } else {
    flipBack = setTimeout(() => {
      pair.forEach((c) => { c.classList.remove("flipped"); labelCard(c); });
      picked = [];
    }, MISMATCH_DELAY);
  }
  updateStats();
}

function win() {
  clearInterval(timer);
  const best = loadBest();
  const isBest = !best || moves < best;
  if (isBest) saveBest(moves);
  $("status").textContent =
    `You won in ${moves} moves and ${formatTime(seconds)}!${isBest ? " New best!" : ""}`;
}

$("restart").addEventListener("click", newGame);
difficulty.addEventListener("change", newGame);
newGame();
