// Darija Flashcards — Week 1: data model + flip cards.
// Cards live in cards.json (see README for the schema).

const $ = (id) => document.getElementById(id);

// localStorage can throw (private mode, blocked storage) — never let it break the app.
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

const LANGS = ['en', 'da'];

const state = {
  cards: [],
  deck: [],
  i: 0,
  flipped: false,
  lang: store.get('lang', 'en'),             // translation language: en | da
  direction: store.get('direction', 'darija'), // front side: darija | translation
  category: store.get('category', 'all'),
};

let audio = null;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
));

const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const current = () => state.deck[state.i];
const pick = (obj) => (obj ? obj[state.lang] ?? obj.en : '');

// ---------- data ----------

async function init() {
  try {
    const res = await fetch('cards.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.cards = await res.json();
  } catch (err) {
    $('progress').textContent = `Could not load cards.json (${err.message}). Run a local server — see README.`;
    return;
  }
  buildCategoryOptions();
  buildDeck();
  bindEvents();
  render();
}

function buildCategoryOptions() {
  const cats = [...new Set(state.cards.map((c) => c.category))];
  if (state.category !== 'all' && !cats.includes(state.category)) state.category = 'all';
  const sel = $('category');
  sel.innerHTML = ['all', ...cats]
    .map((c) => `<option value="${esc(c)}">${c === 'all' ? 'All cards' : esc(titleCase(c))}</option>`)
    .join('');
  sel.value = state.category;
}

function buildDeck() {
  state.deck = state.cards.filter((c) => state.category === 'all' || c.category === state.category);
  state.i = 0;
  state.flipped = false;
}

// ---------- rendering ----------

function darijaFace(c) {
  return `
    <p class="latin">${esc(c.darija)}</p>
    <p class="arabic" lang="ar" dir="rtl">${esc(c.arabic)}</p>`;
}

function translationFace(c, withNote) {
  const note = pick(c.note);
  return `
    <p class="translation">${esc(pick(c.translation))}</p>
    ${withNote && note ? `<p class="note">${esc(note)}</p>` : ''}`;
}

function render({ instant = false } = {}) {
  const card = $('card');
  const c = current();

  $('lang').textContent = state.lang.toUpperCase();
  const L = state.lang.toUpperCase();
  $('direction').textContent = state.direction === 'darija' ? `Darija → ${L}` : `${L} → Darija`;

  if (!c) {
    card.querySelector('.front').innerHTML = '<p class="note">No cards in this category.</p>';
    card.querySelector('.back').innerHTML = '';
    $('progress').textContent = '0 / 0';
    $('play').hidden = true;
    return;
  }

  // The note always goes on the answer side so it doesn't give the answer away.
  const [front, back] = state.direction === 'darija'
    ? [darijaFace(c), translationFace(c, true)]
    : [translationFace(c, false), darijaFace(c) + (pick(c.note) ? `<p class="note">${esc(pick(c.note))}</p>` : '')];

  // When switching cards, skip the flip animation so the next answer isn't revealed mid-turn.
  if (instant) card.classList.add('no-anim');
  card.querySelector('.front').innerHTML = front;
  card.querySelector('.back').innerHTML = back;
  card.classList.toggle('flipped', state.flipped);
  if (instant) {
    void card.offsetWidth; // force reflow before re-enabling the transition
    card.classList.remove('no-anim');
  }

  $('progress').textContent = `${state.i + 1} / ${state.deck.length}`;
  $('play').hidden = !c.audio;
}

// ---------- actions ----------

function flip() {
  if (!current()) return;
  state.flipped = !state.flipped;
  render();
}

function go(step) {
  if (!state.deck.length) return;
  state.i = (state.i + step + state.deck.length) % state.deck.length;
  state.flipped = false;
  stopAudio();
  render({ instant: true });
}

function shuffle() {
  const d = state.deck;
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  state.i = 0;
  state.flipped = false;
  render({ instant: true });
}

function stopAudio() {
  if (audio) { audio.pause(); audio = null; }
}

function play() {
  const c = current();
  if (!c?.audio) return;
  stopAudio();
  audio = new Audio(c.audio);
  audio.play().catch((err) => console.warn('Audio failed:', c.audio, err));
}

// ---------- events ----------

function bindEvents() {
  $('card').addEventListener('click', flip);
  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));
  $('shuffle').addEventListener('click', shuffle);
  $('play').addEventListener('click', play);

  $('category').addEventListener('change', (e) => {
    state.category = e.target.value;
    store.set('category', state.category);
    buildDeck();
    render({ instant: true });
  });

  $('lang').addEventListener('click', () => {
    state.lang = LANGS[(LANGS.indexOf(state.lang) + 1) % LANGS.length];
    store.set('lang', state.lang);
    render();
  });

  $('direction').addEventListener('click', () => {
    state.direction = state.direction === 'darija' ? 'translation' : 'darija';
    store.set('direction', state.direction);
    state.flipped = false;
    render({ instant: true });
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT') return;
    // Buttons already handle Space/Enter natively — don't double-trigger.
    const onButton = e.target.tagName === 'BUTTON';
    if (e.key === ' ' && !onButton) { e.preventDefault(); flip(); }
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key.toLowerCase() === 'p') play();
  });

  // Swipe left/right on the card to move.
  let startX = null;
  const cardEl = $('card');
  cardEl.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  cardEl.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  });
}

init();
