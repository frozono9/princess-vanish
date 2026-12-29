import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { GRID_A, GRID_B, PAGE_2, DOCK, START, HOLE, vanish, touchSlot, city, letters, slotAt, pageAfter } from '../src/trick.js';

const root = new URL('../', import.meta.url);

test('every lookalike reveals the app it replaced', () => {
  const twins = {
    FaceTime: 'WhatsApp', InShot: 'Instagram', 'YT Music': 'YouTube', Threads: 'X', VSCO: 'ChatGPT',
    Xbox: 'Spotify', LinkedIn: 'Facebook', 'Pocket Casts': 'Airbnb', 'iTunes Store': 'Podcasts', 'Google Drive': 'Gmail',
    BeReal: 'Uber', Shazam: 'Telegram', Audible: 'Books', OneDrive: 'Outlook', Signal: 'Discord',
  };
  GRID_B.forEach((app, slot) => {
    if (app) assert.equal(city(touchSlot(vanish(START), slot)), twins[app[0]]);
  });
  assert.equal(GRID_B[HOLE], null);
  assert.equal(city(vanish(START)), 'Revolut');
});

test('the word game shows one unmistakable letter per app, only after the vanish', () => {
  const shown = letters(vanish(START));
  assert.deepEqual(shown, GRID_A.map(([label]) => label[0]));
  assert.equal(new Set(shown).size, 16);
  assert.equal(letters(START).length, 16);
  assert.ok(letters(START).every((l, i) => l !== shown[i]));
});

test('no app appears twice', () => {
  const all = [...GRID_A, ...GRID_B, ...PAGE_2, ...DOCK].filter(Boolean).map(a => a[1]);
  assert.equal(new Set(all).size, all.length);
});

test('no app from Grid A is still on screen after the vanish', () => {
  const after = new Set([...GRID_B, ...PAGE_2, ...DOCK].filter(Boolean).map(a => a[1]));
  for (const [, image] of GRID_A) assert.ok(!after.has(image), image);
});

test('touches do nothing before the vanish, and off-grid touches keep the choice', () => {
  assert.equal(touchSlot(START, 3), START);
  const chosen = touchSlot(vanish(START), 3);
  assert.equal(touchSlot(chosen, null).slot, 3);
  assert.equal(vanish(chosen), chosen);
});

test('slotAt covers each icon and half the gap around it', () => {
  const g = { left: 40, top: 257, icon: 62, gapX: 25, rowHeight: 84.33, gapY: 15 };
  for (let s = 0; s < 16; s++) {
    const x = 40 + (s % 4) * 87, y = 257 + Math.floor(s / 4) * 99.33;
    for (const [dx, dy] of [[31, 31], [-12, 0], [74, 0], [31, 91], [31, -7]]) assert.equal(slotAt(x + dx, y + dy, g), s);
  }
  assert.equal(slotAt(200, 150, g), null);
  assert.equal(slotAt(10, 300, g), null);
});

test('paging', () => {
  assert.equal(pageAfter(0, -30, -0.8, 400), 1);
  assert.equal(pageAfter(0, -250, 0, 400), 1);
  assert.equal(pageAfter(0, -100, -0.05, 400), 0);
  assert.equal(pageAfter(1, 250, 0, 400), 0);
  assert.equal(pageAfter(1, -80, -1, 400), 1);
});

test('the service worker caches every file the page needs', () => {
  const listed = [...readFileSync(new URL('sw.js', root), 'utf8').matchAll(/^ {2}'(\.\/.*)',$/gm)].map(m => m[1]);
  for (const f of listed) assert.ok(existsSync(new URL(f, root)), f);
  for (const dir of ['img', 'icons', 'src']) {
    for (const f of readdirSync(new URL(dir, root))) assert.ok(listed.includes(`./${dir}/${f}`), f);
  }
});
