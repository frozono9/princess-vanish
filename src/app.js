import {
  GRID_A, GRID_B, PAGE_2, REVEAL_SLOT, DOCK, START,
  vanish, touchSlot, city, letters, slotAt, pageAfter,
} from './trick.js';

const TUTORIAL = 'https://youtu.be/ChytpkzLkBE';
const SEEN_KEY = 'princess-vanish:hasLaunchedBefore';
const $ = id => document.getElementById(id);
const screenEl = $('screen');
const pages = $('pages');
const welcome = $('welcome');

/* ---------- Build the screen ---------- */

function art(image) {
  const box = document.createElement('div');
  box.className = 'art';
  if (image === 'calendar') {
    box.classList.add('today');
    box.innerHTML = '<span data-weekday></span><span data-day></span>';
  } else {
    const img = new Image();
    img.src = `./img/${image}.webp`;
    img.alt = '';
    img.draggable = false;
    img.decoding = 'sync';
    box.append(img);
  }
  return box;
}

function appIcon([label, image], { dock = false } = {}) {
  const el = document.createElement(dock && image === 'notes' ? 'a' : 'div');
  el.className = 'app';
  el.dataset.app = image;
  el.append(art(image));
  if (dock) {
    el.setAttribute('aria-label', label);
  } else {
    const text = document.createElement('div');
    text.className = 'label';
    text.textContent = label;
    el.append(text);
  }
  if (el.tagName === 'A') {
    el.href = TUTORIAL;
    el.target = '_blank';
    el.rel = 'noopener';
    el.draggable = false;
  }
  return el;
}

const place = (el, slot) => {
  el.style.gridArea = `${Math.floor(slot / 4) + 1} / ${(slot % 4) + 1}`;
  return el;
};

GRID_A.forEach((app, i) => $('grid-a').append(place(appIcon(app), i)));
GRID_B.forEach((app, i) => app && $('grid-b').append(place(appIcon(app), i)));
PAGE_2.forEach((app, i) => $('grid-2').append(place(appIcon(app), i)));
DOCK.forEach(app => $('dock').append(appIcon(app, { dock: true })));
$('welcome-dock').append(appIcon(DOCK[3], { dock: true }));

const reveal = document.createElement('div');
reveal.className = 'reveal';
reveal.append(...GRID_A.map(app => appIcon(app)));
$('grid-2').append(place(reveal, REVEAL_SLOT));

// Each tile holds both letters, so they fade over with the icons.
const [before, after] = [letters(START), letters(vanish(START))];
$('tiles').append(...before.map((letter, i) => {
  const tile = document.createElement('span');
  tile.innerHTML = `<b class="before">${letter}</b><b class="after">${after[i]}</b>`;
  return tile;
}));

function showDate() {
  const now = new Date();
  const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
  for (const el of document.querySelectorAll('[data-weekday]')) {
    el.textContent = weekday;
  }
  for (const el of document.querySelectorAll('[data-day]')) el.textContent = now.getDate();
}

/* ---------- State ---------- */

let state = START;
function setState(next) {
  if (next === state) return;
  state = next;
  render();
}
function render() {
  screenEl.classList.toggle('vanished', state.vanished);
  $('city').textContent = city(state);
  [...reveal.children].forEach((el, i) => el.classList.toggle('chosen', i === state.slot));
}

/* ---------- Fit the phone ---------- */

let unit = 1;
function fit() {
  const root = document.documentElement.style;
  const portrait = innerHeight >= innerWidth;
  // iOS can report a home-screen app's viewport short of the real screen,
  // which would leave a bare strip along the bottom.
  if (navigator.standalone === true && portrait) root.setProperty('--h', `${Math.max(screen.width, screen.height)}px`);
  else root.removeProperty('--h');
  const height = screenEl.clientHeight;
  const safeTop = parseFloat(getComputedStyle($('home')).paddingTop) - 26 * unit;
  // 583 = widgets and grid, 145 = dock with its margins, 375 = dock width.
  unit = Math.min(1, (innerWidth - 12) / 375, (height - safeTop) / (583 + 145));
  root.setProperty('--u', `${unit}px`);
  goTo(page, false);
}

/* ---------- Paging and touches ---------- */

let page = 0;
let drag = null;

function goTo(target, animate) {
  page = target;
  pages.style.transition = animate ? 'transform .42s cubic-bezier(.22, .9, .3, 1)' : 'none';
  pages.style.transform = `translate3d(${-target * innerWidth}px, 0, 0)`;
}

const currentX = () => new DOMMatrixReadOnly(getComputedStyle(pages).transform).m41;

function rubberBand(x) {
  const min = -innerWidth;
  const give = over => (1 - 1 / ((over * 0.55) / innerWidth + 1)) * innerWidth;
  if (x > 0) return give(x);
  if (x < min) return min - give(min - x);
  return x;
}

function slotUnder(e) {
  const box = $('grids').getBoundingClientRect();
  return slotAt(e.clientX, e.clientY, {
    left: box.left, top: box.top, icon: 62 * unit, gapX: 25 * unit, rowHeight: 84.33 * unit, gapY: 15 * unit,
  });
}

screenEl.addEventListener('pointerdown', e => {
  if (drag || !e.isPrimary || e.button > 0) return;
  const inDock = $('dock').contains(e.target);
  // The secret: the slot where the finger lands picks the app that turns up.
  if (!inDock) setState(touchSlot(state, slotUnder(e)));
  drag = {
    id: e.pointerId, target: e.target, inDock, startX: e.clientX, startY: e.clientY,
    x0: currentX(), moved: false, samples: [[e.timeStamp, e.clientX]],
  };
});

addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.startX;
  if (!drag.moved && Math.hypot(dx, e.clientY - drag.startY) < 10) return;
  if (!drag.moved) {
    drag.moved = true;
    drag.startX = e.clientX; // start from here so the page does not jump
    pages.style.transition = 'none';
  }
  drag.samples.push([e.timeStamp, e.clientX]);
  if (drag.samples.length > 6) drag.samples.shift();
  pages.style.transform = `translate3d(${rubberBand(drag.x0 + e.clientX - drag.startX)}px, 0, 0)`;
});

function release(e, cancelled) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if (d.moved) {
    // Measured up to the last move: a cancelled touch has no usable position.
    const [t0, x0] = d.samples[0];
    const [t1, x1] = d.samples.at(-1);
    const paused = e.timeStamp - t1 > 100;
    const velocity = paused || t1 <= t0 ? 0 : (x1 - x0) / (t1 - t0);
    goTo(pageAfter(page, currentX() + page * innerWidth, velocity, innerWidth), true);
    return;
  }
  if (cancelled) return;
  tap(d);
}
addEventListener('pointerup', e => release(e, false));
addEventListener('pointercancel', e => release(e, true));

function tap({ target, inDock }) {
  const app = target.closest('.app')?.dataset.app;
  if (inDock) {
    if (app === 'phone') setState(START);
  } else if (page === 0 && !app) {
    // Any empty spot or widget makes the chosen icon vanish.
    setState(vanish(state));
  }
}

// Stop iOS scrolling, bouncing, zooming and long-press menus.
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
for (const type of ['contextmenu', 'gesturestart', 'dblclick', 'dragstart', 'selectstart']) {
  document.addEventListener(type, e => e.preventDefault());
}

/* ---------- First launch ---------- */

function seen() {
  try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
}
if (!seen()) welcome.hidden = false;
$('welcome-dock').addEventListener('click', e => {
  if (!e.target.closest('a')) return;
  try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode: shows again next time */ }
  welcome.classList.add('done');
  setTimeout(() => { welcome.hidden = true; }, 500);
});

/* ---------- Start ---------- */

showDate();
render();
fit();
addEventListener('resize', fit);
document.addEventListener('visibilitychange', () => { if (!document.hidden) showDate(); });

// Works offline after the first load. A new version waits for the next launch,
// so an update can never reload the page in the middle of a performance.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
