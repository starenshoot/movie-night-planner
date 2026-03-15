// ─── Data ─────────────────────────────────────────────────────────────────────

const MOVIES = [
  { emoji: '🦸', label: 'Avengers: Endgame' },
  { emoji: '🌌', label: 'Interstellar' },
  { emoji: '🔪', label: 'Knives Out' },
  { emoji: '🤖', label: 'Ex Machina' },
  { emoji: '🎭', label: 'Parasite' },
  { emoji: '🚀', label: 'Dune' },
  { emoji: '🦇', label: 'The Dark Knight' },
  { emoji: '👁️', label: 'Get Out' },
  { emoji: '🌀', label: 'Everything Everywhere All at Once' },
  { emoji: '💥', label: 'Oppenheimer' },
];

const CUISINES = [
  {
    id: 'italian',
    label: 'Italian',
    emoji: '🍕',
    restaurants: [
      { emoji: '🕯️', label: 'Trattoria Bella' },
      { emoji: '🍝', label: 'Pasta e Vino' },
      { emoji: '🫕', label: 'Osteria Roma' },
      { emoji: '🧀', label: 'La Piazza' },
    ],
  },
  {
    id: 'japanese',
    label: 'Japanese',
    emoji: '🍣',
    restaurants: [
      { emoji: '🍱', label: 'Sakura Sushi Bar' },
      { emoji: '🍜', label: 'Ichiban Ramen' },
      { emoji: '🥢', label: 'Omakase Den' },
      { emoji: '🍶', label: 'Izakaya Nori' },
    ],
  },
  {
    id: 'indian',
    label: 'Indian',
    emoji: '🍛',
    restaurants: [
      { emoji: '🫙', label: 'Spice Garden' },
      { emoji: '🫓', label: 'Tandoor Palace' },
      { emoji: '🌶️', label: 'Curry & Co.' },
      { emoji: '🍚', label: 'Bombay Bites' },
    ],
  },
  {
    id: 'mexican',
    label: 'Mexican',
    emoji: '🌮',
    restaurants: [
      { emoji: '🌯', label: 'El Rancho' },
      { emoji: '🫔', label: 'Taco Loco' },
      { emoji: '🥑', label: 'Casa Guac' },
      { emoji: '🍹', label: 'Cantina del Sol' },
    ],
  },
];

const ACTIVITIES_BY_CUISINE = {
  italian: [
    { emoji: '🎳', label: 'Bowling' },
    { emoji: '🍦', label: 'Gelato walk' },
    { emoji: '🎲', label: 'Board games at home' },
    { emoji: '🚶', label: 'Night city walk' },
  ],
  japanese: [
    { emoji: '🎮', label: 'Arcade games' },
    { emoji: '🎤', label: 'Karaoke' },
    { emoji: '🎲', label: 'Board games at home' },
    { emoji: '🌸', label: 'Night park stroll' },
  ],
  indian: [
    { emoji: '🎳', label: 'Bowling' },
    { emoji: '🎤', label: 'Karaoke' },
    { emoji: '🍦', label: 'Ice cream walk' },
    { emoji: '🎲', label: 'Card games at home' },
  ],
  mexican: [
    { emoji: '💃', label: 'Salsa dancing' },
    { emoji: '🎳', label: 'Bowling' },
    { emoji: '🎮', label: 'Arcade games' },
    { emoji: '🌙', label: 'Rooftop hangout' },
  ],
};

// ─── State ────────────────────────────────────────────────────────────────────

let currentStep = 0;
const selections = { movie: null, cuisine: null, restaurant: null, activity: null };

// ─── Init ─────────────────────────────────────────────────────────────────────

function init() {
  const hash = window.location.hash.slice(1);
  if (hash) {
    try {
      const data = JSON.parse(atob(hash));
      if (data.movie && data.restaurant && data.activity) {
        Object.assign(selections, data);
        showPlan();
        return;
      }
    } catch (_) { /* ignore bad hash */ }
  }
  renderStep(0);
}

// ─── Step dispatcher ──────────────────────────────────────────────────────────

function renderStep(index) {
  currentStep = index;
  updateProgress();
  if (index === 0) renderMovieStep();
  else if (index === 1) renderRestaurantStep();
  else renderActivityStep();
}

// ─── Movie step ───────────────────────────────────────────────────────────────

function renderMovieStep() {
  document.getElementById('app').innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2><span class="emoji">🎬</span> Pick a Movie</h2>
        <div class="shuffle-btns">
          <button class="btn-shuffle" onclick="shuffleMovie()" title="Pick one for me">🎲 Pick one</button>
          <button class="btn-shuffle btn-shuffle-all" onclick="shuffleAll()" title="Randomize everything">⚡ Surprise me!</button>
        </div>
      </div>
      <input class="search-input" id="movie-search" type="text" placeholder="🔍  Search movies…" oninput="filterMovies(this.value)">
      <div class="options" id="options-grid">
        ${renderMovieOptions(MOVIES)}
      </div>
      <div class="custom-input-row">
        <input type="text" id="custom-input" placeholder="Type any movie name…">
        <button class="btn-add" onclick="addCustomMovie()">Use this</button>
      </div>
      <div class="nav-row">
        <span></span>
        <button class="btn btn-primary" id="next-btn" onclick="goNext()" ${!selections.movie ? 'disabled' : ''}>
          Next →
        </button>
      </div>
    </div>
  `;
  document.getElementById('custom-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addCustomMovie();
  });
}

function renderMovieOptions(list) {
  if (!list.length) return `<p class="no-results">No movies match your search.</p>`;
  return list.map(m => `
    <button class="option-btn ${selections.movie === m.label ? 'selected' : ''}"
            onclick="selectMovie('${escHtml(m.label)}', this)">
      <span>${m.emoji}</span> ${escHtml(m.label)}
    </button>
  `).join('');
}

function filterMovies(query) {
  const filtered = MOVIES.filter(m => m.label.toLowerCase().includes(query.toLowerCase()));
  document.getElementById('options-grid').innerHTML = renderMovieOptions(filtered);
}

function selectMovie(label, btn) {
  selections.movie = label;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('custom-input').value = '';
  document.getElementById('next-btn').disabled = false;
}

function addCustomMovie() {
  const input = document.getElementById('custom-input');
  const val = input.value.trim();
  if (!val) return;
  selections.movie = val;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById('next-btn').disabled = false;
  input.style.borderColor = 'var(--accent)';
  setTimeout(() => { if (input) input.style.borderColor = ''; }, 800);
}

function shuffleMovie() {
  const pick = MOVIES[Math.floor(Math.random() * MOVIES.length)];
  selections.movie = pick.label;
  renderMovieStep();
}

// ─── Restaurant step ──────────────────────────────────────────────────────────

function renderRestaurantStep() {
  const activeCuisine = selections.cuisine
    ? CUISINES.find(c => c.id === selections.cuisine)
    : null;
  const restaurants = activeCuisine ? activeCuisine.restaurants : [];

  document.getElementById('app').innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2><span class="emoji">🍽️</span> Pick a Restaurant</h2>
        <div class="shuffle-btns">
          <button class="btn-shuffle" onclick="shuffleRestaurant()" title="Pick one for me">🎲 Pick one</button>
        </div>
      </div>
      <div class="cuisine-tabs">
        ${CUISINES.map(c => `
          <button class="cuisine-tab ${selections.cuisine === c.id ? 'active' : ''}"
                  onclick="selectCuisine('${c.id}')">
            ${c.emoji} ${c.label}
          </button>
        `).join('')}
      </div>
      ${activeCuisine ? `
        <div class="options" id="options-grid">
          ${restaurants.map(r => `
            <button class="option-btn ${selections.restaurant === r.label ? 'selected' : ''}"
                    onclick="selectRestaurant('${escHtml(r.label)}', this)">
              <span>${r.emoji}</span> ${escHtml(r.label)}
            </button>
          `).join('')}
        </div>
      ` : `<p class="hint-text">Select a cuisine above to see restaurant options.</p>`}
      <div class="custom-input-row">
        <input type="text" id="custom-input" placeholder="Type a restaurant name…">
        <button class="btn-add" onclick="addCustomRestaurant()">Use this</button>
      </div>
      <div class="nav-row">
        <button class="btn btn-secondary" onclick="goBack()">← Back</button>
        <button class="btn btn-primary" id="next-btn" onclick="goNext()" ${!selections.restaurant ? 'disabled' : ''}>
          Next →
        </button>
      </div>
    </div>
  `;
  document.getElementById('custom-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addCustomRestaurant();
  });
}

function selectCuisine(id) {
  selections.cuisine = id;
  // Clear restaurant selection when cuisine changes
  const cuisineObj = CUISINES.find(c => c.id === id);
  if (selections.restaurant && !cuisineObj.restaurants.find(r => r.label === selections.restaurant)) {
    selections.restaurant = null;
  }
  renderRestaurantStep();
}

function selectRestaurant(label, btn) {
  selections.restaurant = label;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('custom-input').value = '';
  document.getElementById('next-btn').disabled = false;
}

function addCustomRestaurant() {
  const input = document.getElementById('custom-input');
  const val = input.value.trim();
  if (!val) return;
  selections.restaurant = val;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById('next-btn').disabled = false;
  input.style.borderColor = 'var(--accent)';
  setTimeout(() => { if (input) input.style.borderColor = ''; }, 800);
}

function shuffleRestaurant() {
  const cuisine = CUISINES[Math.floor(Math.random() * CUISINES.length)];
  selections.cuisine = cuisine.id;
  const pick = cuisine.restaurants[Math.floor(Math.random() * cuisine.restaurants.length)];
  selections.restaurant = pick.label;
  renderRestaurantStep();
}

// ─── Activity step ────────────────────────────────────────────────────────────

function getActivities() {
  return ACTIVITIES_BY_CUISINE[selections.cuisine] || ACTIVITIES_BY_CUISINE['italian'];
}

function renderActivityStep() {
  const activities = getActivities();
  const cuisineObj = CUISINES.find(c => c.id === selections.cuisine);
  const badge = cuisineObj
    ? `<span class="cuisine-badge">${cuisineObj.emoji} Tailored for ${cuisineObj.label} night</span>`
    : '';

  document.getElementById('app').innerHTML = `
    <div class="card">
      <div class="card-header">
        <h2><span class="emoji">🎯</span> Pick an Activity</h2>
        <div class="shuffle-btns">
          <button class="btn-shuffle" onclick="shuffleActivity()" title="Pick one for me">🎲 Pick one</button>
        </div>
      </div>
      ${badge}
      <div class="options" id="options-grid">
        ${activities.map(a => `
          <button class="option-btn ${selections.activity === a.label ? 'selected' : ''}"
                  onclick="selectActivity('${escHtml(a.label)}', this)">
            <span>${a.emoji}</span> ${escHtml(a.label)}
          </button>
        `).join('')}
      </div>
      <div class="custom-input-row">
        <input type="text" id="custom-input" placeholder="Type an activity…">
        <button class="btn-add" onclick="addCustomActivity()">Use this</button>
      </div>
      <div class="nav-row">
        <button class="btn btn-secondary" onclick="goBack()">← Back</button>
        <button class="btn btn-primary" id="next-btn" onclick="goNext()" ${!selections.activity ? 'disabled' : ''}>
          Generate Plan 🎉
        </button>
      </div>
    </div>
  `;
  document.getElementById('custom-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addCustomActivity();
  });
}

function selectActivity(label, btn) {
  selections.activity = label;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('custom-input').value = '';
  document.getElementById('next-btn').disabled = false;
}

function addCustomActivity() {
  const input = document.getElementById('custom-input');
  const val = input.value.trim();
  if (!val) return;
  selections.activity = val;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById('next-btn').disabled = false;
  input.style.borderColor = 'var(--accent)';
  setTimeout(() => { if (input) input.style.borderColor = ''; }, 800);
}

function shuffleActivity() {
  const activities = getActivities();
  const pick = activities[Math.floor(Math.random() * activities.length)];
  selections.activity = pick.label;
  renderActivityStep();
}

// ─── Shuffle all ──────────────────────────────────────────────────────────────

function shuffleAll() {
  const movie = MOVIES[Math.floor(Math.random() * MOVIES.length)];
  selections.movie = movie.label;

  const cuisine = CUISINES[Math.floor(Math.random() * CUISINES.length)];
  selections.cuisine = cuisine.id;
  const restaurant = cuisine.restaurants[Math.floor(Math.random() * cuisine.restaurants.length)];
  selections.restaurant = restaurant.label;

  const activities = getActivities();
  const activity = activities[Math.floor(Math.random() * activities.length)];
  selections.activity = activity.label;

  showPlan();
}

// ─── Navigation ───────────────────────────────────────────────────────────────

function goNext() {
  if (currentStep < 2) renderStep(currentStep + 1);
  else showPlan();
}

function goBack() {
  if (currentStep > 0) renderStep(currentStep - 1);
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function updateProgress() {
  for (let i = 0; i < 3; i++) {
    const dot = document.getElementById(`dot-${i}`);
    const line = document.getElementById(`line-${i}`);
    if (!dot) continue;
    dot.className = 'step-dot' + (i < currentStep ? ' done' : i === currentStep ? ' active' : '');
    dot.textContent = i < currentStep ? '✓' : i + 1;
    if (line) line.className = 'step-line' + (i < currentStep ? ' done' : '');
  }
}

// ─── Plan ─────────────────────────────────────────────────────────────────────

function showPlan() {
  document.getElementById('progress').classList.add('hidden');
  const shareUrl = buildShareUrl();
  const cuisineObj = CUISINES.find(c => c.id === selections.cuisine);

  document.getElementById('app').innerHTML = `
    <div class="plan-card">
      <h2>✨ Your Movie Night Plan ✨</h2>
      <div class="plan-item">
        <div class="icon">🎬</div>
        <div>
          <div class="label">Movie</div>
          <div class="value">${escHtml(selections.movie)}</div>
        </div>
      </div>
      <div class="plan-item">
        <div class="icon">${cuisineObj ? cuisineObj.emoji : '🍽️'}</div>
        <div>
          <div class="label">Restaurant${cuisineObj ? ` · ${cuisineObj.label}` : ''}</div>
          <div class="value">${escHtml(selections.restaurant)}</div>
        </div>
      </div>
      <div class="plan-item">
        <div class="icon">🎯</div>
        <div>
          <div class="label">Activity</div>
          <div class="value">${escHtml(selections.activity)}</div>
        </div>
      </div>
      <div class="share-section">
        <p>Share this plan with your crew:</p>
        <div class="share-row">
          <div class="share-url">${escHtml(shareUrl)}</div>
          <button class="btn-copy" id="copy-btn" onclick="copyUrl('${escHtml(shareUrl)}')">Copy link</button>
        </div>
      </div>
      <div class="plan-actions">
        <button class="btn btn-shuffle btn-shuffle-all" onclick="shuffleAll()">🎲 Reshuffle</button>
        <button class="btn btn-secondary" onclick="restart()">← Plan another night</button>
      </div>
    </div>
  `;
  history.replaceState(null, '', shareUrl);
}

function buildShareUrl() {
  const payload = btoa(JSON.stringify({
    movie: selections.movie,
    cuisine: selections.cuisine,
    restaurant: selections.restaurant,
    activity: selections.activity,
  }));
  return `${location.origin}${location.pathname}#${payload}`;
}

function copyUrl(url) {
  navigator.clipboard.writeText(url).then(() => {
    const btn = document.getElementById('copy-btn');
    if (!btn) return;
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = 'Copy link'; btn.classList.remove('copied'); }, 2000);
  });
}

function restart() {
  selections.movie = null;
  selections.cuisine = null;
  selections.restaurant = null;
  selections.activity = null;
  history.replaceState(null, '', location.pathname);
  document.getElementById('progress').classList.remove('hidden');
  renderStep(0);
}

// ─── Util ─────────────────────────────────────────────────────────────────────

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ─── Theme toggle ─────────────────────────────────────────────────────────────

function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isLight = saved ? saved === 'light' : !prefersDark;
  applyTheme(isLight ? 'light' : 'dark');
}

function applyTheme(theme) {
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  if (theme === 'light') {
    root.classList.add('light');
    if (btn) btn.textContent = '☀️';
  } else {
    root.classList.remove('light');
    if (btn) btn.textContent = '🌙';
  }
  localStorage.setItem('theme', theme);
}

function toggleTheme() {
  applyTheme(document.documentElement.classList.contains('light') ? 'dark' : 'light');
}

document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

// ─── Start ────────────────────────────────────────────────────────────────────
initTheme();
init();
