// Angka dan tabel game "Kebun Empat Musim": ukuran kanvas, musim, cuaca,
// tanaman, harga pasar, upgrade, dan tata letak panel. Satu file, satu tugas:
// semua angka yang dipakai world.js dan render.js tinggal di sini.
export const CANVAS = { w: 1280, h: 800 };
export const GOAL_GOLD = 1200;
export const TOTAL_DAYS = 28;
export const DAYS_PER_SEASON = 7;
export const START_GOLD = 40;
export const START_ENERGY = 60;

export const SEASONS = [
  { name: 'Semi', sky: '#bfe8a8', soil: '#8a5a33', leaf: '#4ade80' },
  { name: 'Panas', sky: '#ffe9a8', soil: '#9c6b3a', leaf: '#22c55e' },
  { name: 'Gugur', sky: '#f5c98a', soil: '#8a5a33', leaf: '#f59e0b' },
  { name: 'Dingin', sky: '#cfe8f5', soil: '#7a5230', leaf: '#38bdf8' },
];

export const WEATHERS = {
  cerah: { name: 'Cerah', rain: false, storm: false },
  hujan: { name: 'Hujan', rain: true, storm: false },
  berangin: { name: 'Berangin', rain: false, storm: false },
  badai: { name: 'Badai', rain: true, storm: true },
};

// Tanaman: benih (harga beli), hari tumbuh, harga dasar jual, hasil per petak,
// dan musim yang cocok (di luar musim tumbuh 1 hari lebih lama).
export const CROPS = {
  kangkung: { name: 'Kangkung', seed: 4, days: 2, base: 9, yield: 2, seasons: ['Semi', 'Panas', 'Gugur', 'Dingin'], color: '#4ade80', fruit: '#16a34a' },
  wortel: { name: 'Wortel', seed: 6, days: 3, base: 14, yield: 2, seasons: ['Semi', 'Gugur'], color: '#fb923c', fruit: '#ea580c' },
  jagung: { name: 'Jagung', seed: 10, days: 4, base: 22, yield: 3, seasons: ['Panas'], color: '#facc15', fruit: '#eab308' },
  tomat: { name: 'Tomat', seed: 12, days: 4, base: 26, yield: 2, seasons: ['Panas', 'Gugur'], color: '#ef4444', fruit: '#dc2626' },
  labu: { name: 'Labu', seed: 16, days: 5, base: 38, yield: 1, seasons: ['Gugur', 'Dingin'], color: '#f97316', fruit: '#c2410c' },
};
export const CROP_IDS = ['kangkung', 'wortel', 'jagung', 'tomat', 'labu'];
export const EGG_PRICE = 6;
export const FEED_COST = 6;
export const CHICKENS = 3;

export const UPGRADES = [
  { id: 'lahan', name: 'Lahan Baru', desc: '+8 petak garapan', cost: 80 },
  { id: 'cangkul', name: 'Cangkul Tembaga', desc: 'Cangkul 3 petak sekali ayun', cost: 60 },
  { id: 'ember', name: 'Ember Besar', desc: 'Siram 3 petak sekali tuang', cost: 50 },
];

export const TOOLS = [
  { id: 'cangkul', name: 'Cangkul', key: '1', cost: 2 },
  { id: 'benih', name: 'Benih', key: '2', cost: 1 },
  { id: 'siram', name: 'Siram', key: '3', cost: 1 },
  { id: 'panen', name: 'Panen', key: '4', cost: 1 },
  { id: 'pakan', name: 'Pakan Ayam', key: '5', cost: 4 },
];

// Tata letak tetap: panel kiri (inventaris + kandang), ladang di tengah,
// panel kanan (pasar + toko + ramalan), bilah alat di bawah.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  left: { x: 8, y: 72, w: 224, h: 576 },
  field: { x: 240, y: 72, w: 732, h: 576 },
  right: { x: 980, y: 72, w: 292, h: 576 },
  toolbar: { x: 8, y: 656, w: 1264, h: 136 },
  cols: 6,
  rows: 4,
};

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function mulberry32(a) {
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
