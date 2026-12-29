// The method, with no DOM. Each app is [label, image name].
//
// Grid B's icon in slot n has similar colours to Grid A's icon in slot n, so
// the slot the swipe starts from is all the app needs to know. Slot 15 is the
// hole in Grid B, and starting there (or anywhere off the grid) means Revolut.

export const GRID_A = [
  ['Instagram', 'instagram'], ['Whatsapp', 'whatsapp'], ['Memos', 'memos'], ['Safari', 'safari'],
  ['Clock', 'clock'], ['News', 'news'], ['Authen...', 'authenticator'], ['Calendar', 'calendar'],
  ['Camera', 'camera'], ['Messenger', 'messenger'], ['Podcasts', 'podcasts'], ['Reddit', 'reddit'],
  ['Youtube', 'youtube'], ['Maps', 'maps'], ['ChatGPT', 'chatgpt'], ['Revolut', 'revolut'],
];

export const GRID_B = [
  ['Music', 'music'], ['Spotify', 'spotify'], ['FilmIn', 'filmin'], ['Shazam', 'shazam'],
  ['TV', 'tv'], ['Center', 'center'], ['Outlook', 'outlook'], ['Reminders', 'reminders'],
  ['Settings', 'settings'], ['PayPal', 'paypal'], ['zim', 'zim'], ['NFC', 'nfctools'],
  ['Health', 'health'], ['Colors', 'colors'], ['CapCut', 'capcut'], null,
];

// Page 2, by slot. The revealed app goes in REVEAL_SLOT (column 3, row 5).
export const PAGE_2 = [
  ['Amazon', 'amazon'], ['Stocks', 'stocks'], ['Passwords', 'passwords'], ['McDonalds', 'mcdonalds'],
  ['Calculator', 'calculator'], ['Birds', 'birds'], ['Wallet', 'wallet'], ['Contacts', 'contacts'],
  ['Netflix', 'netflix'], ['Taxi', 'taxi'],
];
export const REVEAL_SLOT = 18;

export const DOCK = [['Phone', 'phone'], ['Mail', 'mail'], ['Messages', 'messages'], ['Notes', 'notes']];

export const HOLE = 15;
export const START = Object.freeze({ vanished: false, slot: HOLE });

export const vanish = state => (state.vanished ? state : { vanished: true, slot: HOLE });
export const touchSlot = (state, slot) => (state.vanished && slot !== null ? { ...state, slot } : state);

// The weather widget's city doubles as the performer's peek.
export const city = state => {
  if (!state.vanished) return 'New York';
  const [label, image] = GRID_A[state.slot];
  return image === 'authenticator' ? 'Authenticator' : label;
};

// Which slot a touch lands in. Each slot owns half of the gap around it, so a
// finger that lands just beside an icon still counts. null means off the grid.
export function slotAt(x, y, { left, top, icon, gapX, rowHeight, gapY }) {
  const col = Math.floor((x - left + gapX / 2) / (icon + gapX));
  const row = Math.floor((y - top + gapY / 2) / (rowHeight + gapY));
  return col >= 0 && col < 4 && row >= 0 && row < 4 ? row * 4 + col : null;
}

// Paging: a flick turns the page, otherwise it needs to pass halfway. The flick
// is easy to trigger because a swipe that starts on the left column only has
// about 50px before the finger runs off the glass.
export function pageAfter(page, dx, velocity, width) {
  const step = Math.abs(velocity) > 0.15 ? -Math.sign(velocity) : Math.abs(dx) > width / 2 ? -Math.sign(dx) : 0;
  return Math.min(1, Math.max(0, page + step));
}
