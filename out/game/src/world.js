// Keadaan kebun dan semua aturannya: petak, tanaman, cuaca, harga pasar,
// ayam, upgrade, dan pergantian hari. Satu file, satu tugas: dunia game
// tanpa menggambar apa pun dan tanpa membaca input langsung.
import { CANVAS, GOAL_GOLD, TOTAL_DAYS, DAYS_PER_SEASON, START_GOLD, START_ENERGY, SEASONS, CROPS, CROP_IDS, EGG_PRICE, FEED_COST, CHICKENS, UPGRADES, LAYOUT, seasonOf, mulberry32 } from './config.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_END = 'end';

const WEATHER_KEYS = ['cerah', 'cerah', 'hujan', 'cerah', 'berangin', 'hujan', 'badai'];

/** Cuaca hari `day` dari seed dunia: sama setiap kali dimainkan. */
export function weatherFor(seed, day) {
  const rng = mulberry32(seed * 1000 + day * 77);
  return WEATHER_KEYS[Math.floor(rng() * WEATHER_KEYS.length)];
}

/** Harga pasar hari `day`: jalan acak kecil di sekitar harga dasar. */
export function pricesFor(seed, day) {
  const out = {};
  for (const id of CROP_IDS) {
    const rng = mulberry32(seed * 31 + day * 13 + id.length * 7);
    const walk = 0.72 + rng() * 0.68;
    const prev = 0.72 + mulberry32(seed * 31 + (day - 1) * 13 + id.length * 7)() * 0.68;
    const price = Math.max(3, Math.round(CROPS[id].base * walk));
    out[id] = { price, up: walk >= prev, down: walk < prev };
  }
  return out;
}

export function newWorld(seed) {
  const plots = [];
  for (let i = 0; i < LAYOUT.cols * LAYOUT.rows; i += 1) {
    plots.push({ tilled: false, crop: null, growth: 0, watered: false, withered: false, locked: i >= 16 });
  }
  const state = {
    seed,
    phase: PHASE_TITLE,
    day: 1,
    gold: START_GOLD,
    energy: START_ENERGY,
    tool: 'cangkul',
    seedSel: 'kangkung',
    seeds: { kangkung: 5, wortel: 3, jagung: 0, tomat: 0, labu: 0 },
    harvest: { kangkung: 0, wortel: 0, jagung: 0, tomat: 0, labu: 0 },
    eggs: 0,
    chickensFed: false,
    plots,
    weather: weatherFor(seed, 1),
    forecast: [weatherFor(seed, 2), weatherFor(seed, 3), weatherFor(seed, 4)],
    prices: pricesFor(seed, 1),
    upgrades: { lahan: false, cangkul: false, ember: false },
    won: false,
    message: '',
    messageTimer: 0,
    farmer: { x: LAYOUT.field.x + 90, y: LAYOUT.field.y + 90, face: 1 },
    swing: 0,
  };
  return state;
}

export function seasonName(state) {
  return seasonOf(state.day).name;
}

export function daysLeft(state) {
  return TOTAL_DAYS - state.day + 1;
}

export function cropNeed(state, cropId) {
  const crop = CROPS[cropId];
  return crop.days + (crop.seasons.includes(seasonName(state)) ? 0 : 1);
}

export function isRipe(state, plot) {
  return plot.crop !== null && plot.growth >= cropNeed(state, plot.crop);
}

export function plotAt(state, x, y) {
  const f = LAYOUT.field;
  const cw = f.w / LAYOUT.cols;
  const ch = f.h / LAYOUT.rows;
  if (x < f.x || y < f.y || x >= f.x + f.w || y >= f.y + f.h) return -1;
  const col = Math.floor((x - f.x) / cw);
  const row = Math.floor((y - f.y) / ch);
  return row * LAYOUT.cols + col;
}

export function plotRect(index) {
  const f = LAYOUT.field;
  const cw = f.w / LAYOUT.cols;
  const ch = f.h / LAYOUT.rows;
  const col = index % LAYOUT.cols;
  const row = Math.floor(index / LAYOUT.cols);
  return { x: f.x + col * cw + 4, y: f.y + row * ch + 4, w: cw - 8, h: ch - 8 };
}

function spendEnergy(state, cost) {
  if (state.energy < cost) {
    state.message = 'Energi habis! Tidur dulu (E) untuk hari berikutnya.';
    state.messageTimer = 180;
    return false;
  }
  state.energy -= cost;
  return true;
}

function neighbours(index, count) {
  if (count <= 1) return [index];
  const out = [index];
  const col = index % LAYOUT.cols;
  if (col > 0) out.push(index - 1);
  if (col < LAYOUT.cols - 1) out.push(index + 1);
  return out;
}

/** Pakai alat yang dipilih pada petak `index`. Mengembalikan true bila berhasil. */
export function applyTool(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.locked) {
    state.message = 'Petak terkunci — beli Lahan Baru di toko.';
    state.messageTimer = 120;
    return false;
  }
  state.swing = 12;
  if (state.tool === 'cangkul') {
    if (!spendEnergy(state, 2)) return false;
    const targets = state.upgrades.cangkul ? neighbours(index, 3) : [index];
    let done = 0;
    for (const i of targets) {
      const p = state.plots[i];
      if (p.locked) continue;
      if (p.withered) { p.withered = false; p.crop = null; p.growth = 0; done += 1; continue; }
      if (!p.tilled) { p.tilled = true; p.watered = false; done += 1; }
    }
    if (done === 0) { state.message = 'Petak ini sudah dicangkul.'; state.messageTimer = 90; return false; }
    return true;
  }
  if (state.tool === 'benih') {
    const id = state.seedSel;
    if ((state.seeds[id] || 0) <= 0) {
      state.message = `Benih ${CROPS[id].name} habis — beli di toko.`;
      state.messageTimer = 120;
      return false;
    }
    if (!plot.tilled || plot.crop !== null || plot.withered) {
      state.message = 'Benih butuh petak olahan yang kosong.';
      state.messageTimer = 90;
      return false;
    }
    if (!spendEnergy(state, 1)) return false;
    state.seeds[id] -= 1;
    plot.crop = id;
    plot.growth = 0;
    plot.watered = false;
    return true;
  }
  if (state.tool === 'siram') {
    if (!spendEnergy(state, 1)) return false;
    const targets = state.upgrades.ember ? neighbours(index, 3) : [index];
    let done = 0;
    for (const i of targets) {
      const p = state.plots[i];
      if (p.locked || !p.tilled || p.crop === null || p.withered) continue;
      if (!p.watered) { p.watered = true; done += 1; }
    }
    if (done === 0) { state.message = 'Tidak ada tanaman yang perlu disiram di sini.'; state.messageTimer = 90; return false; }
    return true;
  }
  if (state.tool === 'panen') {
    if (!isRipe(state, plot)) {
      state.message = plot.crop === null ? 'Tidak ada tanaman di petak ini.' : 'Tanaman belum matang — tunggu sampai berkilau.';
      state.messageTimer = 90;
      return false;
    }
    if (!spendEnergy(state, 1)) return false;
    state.harvest[plot.crop] += CROPS[plot.crop].yield;
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    plot.tilled = true;
    return true;
  }
  return false;
}

export function buySeed(state, id) {
  const crop = CROPS[id];
  if (state.gold < crop.seed) {
    state.message = 'Emas tidak cukup untuk benih itu.';
    state.messageTimer = 120;
    return false;
  }
  state.gold -= crop.seed;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  return true;
}

export function sellHarvest(state, id) {
  const count = state.harvest[id] || 0;
  if (count <= 0) {
    state.message = `Tidak ada ${CROPS[id].name} untuk dijual.`;
    state.messageTimer = 90;
    return false;
  }
  state.gold += count * state.prices[id].price;
  state.harvest[id] = 0;
  return true;
}

export function sellAllHarvest(state) {
  let earned = 0;
  for (const id of CROP_IDS) {
    earned += (state.harvest[id] || 0) * state.prices[id].price;
    state.harvest[id] = 0;
  }
  if (earned === 0) { state.message = 'Tidak ada panen untuk dijual.'; state.messageTimer = 90; return false; }
  state.gold += earned;
  state.message = `Panen terjual: +${earned} emas!`;
  state.messageTimer = 150;
  return true;
}

export function sellEggs(state) {
  if (state.eggs <= 0) { state.message = 'Tidak ada telur untuk dijual.'; state.messageTimer = 90; return false; }
  state.gold += state.eggs * EGG_PRICE;
  state.eggs = 0;
  return true;
}

export function buyUpgrade(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || state.upgrades[id]) return false;
  if (state.gold < up.cost) {
    state.message = 'Emas tidak cukup untuk upgrade itu.';
    state.messageTimer = 120;
    return false;
  }
  state.gold -= up.cost;
  state.upgrades[id] = true;
  if (id === 'lahan') {
    for (let i = 16; i < 24; i += 1) state.plots[i].locked = false;
  }
  state.message = `${up.name} dibeli!`;
  state.messageTimer = 150;
  return true;
}

export function feedChickens(state) {
  if (state.chickensFed) { state.message = 'Ayam sudah diberi pakan hari ini.'; state.messageTimer = 90; return false; }
  if (state.gold < FEED_COST) { state.message = 'Emas tidak cukup untuk pakan ayam.'; state.messageTimer = 120; return false; }
  if (!spendEnergy(state, 4)) return false;
  state.gold -= FEED_COST;
  state.chickensFed = true;
  return true;
}

/** Akhiri hari: tanaman tumbuh, ayam bertelur, cuaca dan harga baru. */
export function endDay(state) {
  const rng = mulberry32(state.seed * 999 + state.day * 41);
  const rain = state.weather === 'hujan' || state.weather === 'badai';
  const storm = state.weather === 'badai';
  for (const plot of state.plots) {
    if (plot.crop === null || plot.withered) continue;
    if (plot.watered || rain) {
      plot.growth += 1;
      plot.watered = false;
    }
    if (storm && isRipe(state, plot) && rng() < 0.3) {
      plot.withered = true;
    }
  }
  if (state.chickensFed) {
    state.eggs += CHICKENS;
    state.chickensFed = false;
  }
  if (state.day >= TOTAL_DAYS) {
    state.phase = PHASE_END;
    state.won = state.gold >= GOAL_GOLD;
    return;
  }
  state.day += 1;
  state.energy = START_ENERGY;
  state.weather = weatherFor(state.seed, state.day);
  state.forecast = [weatherFor(state.seed, state.day + 1), weatherFor(state.seed, state.day + 2), weatherFor(state.seed, state.day + 3)];
  state.prices = pricesFor(state.seed, state.day);
  state.message = state.weather === 'badai'
    ? 'Badai semalam! Periksa tanaman matangnya.'
    : state.weather === 'hujan'
      ? 'Hujan hari ini — semua tanaman tersiram gratis.'
      : '';
  state.messageTimer = 200;
}

export function resetWorld(state) {
  const fresh = newWorld(state.seed);
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
}
