// The method, with no DOM. Each app is [label, image name].
//
// It is the Princess Card Trick: every icon changes, not just theirs. Slot n of
// Grid B is a near-twin of slot n of Grid A (same colour and same rough shape,
// but plainly another app), so nobody notices the rest have changed too. The
// slot the swipe starts from is all the app needs to know. Slot 15 is the hole
// in Grid B, and starting there (or anywhere off the grid) means Revolut.
//
// Every app in Grid A starts with a different letter. After the vanish the word
// game widget shows those letters in the same 4x4 layout, so the performer can
// find any app's old spot at a glance (see letters below).

export const GRID_A = [
  ['WhatsApp', 'whatsapp'], ['Instagram', 'instagram'], ['YouTube', 'youtube'], ['X', 'x'],
  ['ChatGPT', 'chatgpt'], ['Spotify', 'spotify'], ['Facebook', 'facebook'], ['Airbnb', 'airbnb'],
  ['Podcasts', 'podcasts'], ['Gmail', 'gmail'], ['Uber', 'uber'], ['Telegram', 'telegram'],
  ['Books', 'books'], ['Outlook', 'outlook'], ['Discord', 'discord'], ['Revolut', 'revolut'],
];

export const GRID_B = [
  ['FaceTime', 'facetime'], ['InShot', 'inshot'], ['YT Music', 'ytmusic'], ['Threads', 'threads'],
  ['VSCO', 'vsco'], ['Xbox', 'xbox'], ['LinkedIn', 'linkedin'], ['Pocket Casts', 'pocketcasts'],
  ['iTunes Store', 'itunesstore'], ['Google Drive', 'drive'], ['BeReal', 'bereal'], ['Shazam', 'shazam'],
  ['Audible', 'audible'], ['OneDrive', 'onedrive'], ['Signal', 'signal'], null,
];

// Page 2, by slot. The revealed app goes in REVEAL_SLOT (column 3, row 5).
// Nothing here may also be in Grid A.
export const PAGE_2 = [
  ['Safari', 'safari'], ['Camera', 'camera'], ['Netflix', 'netflix'], ['TikTok', 'tiktok'],
  ['Wallet', 'wallet'], ['Health', 'health'], ['Files', 'files'], ['Calculator', 'calculator'],
  ['Duolingo', 'duolingo'], ['Calendar', 'calendar'],
];
export const REVEAL_SLOT = 18;

export const DOCK = [['Phone', 'phone'], ['Mail', 'mail'], ['Messages', 'messages'], ['Notes', 'notes']];

export const HOLE = 15;
export const START = Object.freeze({ vanished: false, slot: HOLE });

export const vanish = state => (state.vanished ? state : { vanished: true, slot: HOLE });
export const touchSlot = (state, slot) => (state.vanished && slot !== null ? { ...state, slot } : state);

// The weather widget's city doubles as the performer's peek.
export const city = state => (state.vanished ? GRID_A[state.slot][0] : 'New York');

// The word game widget. Before the vanish it shows ordinary letters, so the real
// ones are never on screen next to the apps they stand for.
const DECOY = [...'TRNEOALSMIEDHCUP'];
export const letters = state => (state.vanished ? GRID_A.map(([label]) => label[0]) : DECOY);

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
