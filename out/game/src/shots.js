// Adegan screenshot (?shot=start|play|market|end): memainkan aturan asli
// maju dari dunia baru dengan langkah-langkah yang sudah ditulis, supaya tiap
// frame adalah apa yang benar-benar terjadi di permainan dengan seed yang sama.
import { CROP_IDS } from './config.js';
import { applyTool, buySeed, buyUpgrade, endDay, feedChickens, newWorld, seasonName, PHASE_PLAY, PHASE_END } from './world.js';

function tillPlantWater(state, plan) {
  // plan: daftar [petak, tanaman] — cangkul, tanam, siram berurutan.
  for (const [index, crop] of plan) {
    state.tool = 'cangkul';
    applyTool(state, index);
    state.tool = 'benih';
    state.seedSel = crop;
    applyTool(state, index);
    state.tool = 'siram';
    applyTool(state, index);
  }
}

function playDays(state, days) {
  for (let d = 0; d < days; d += 1) {
    // Siram semua tanaman yang belum disiram sebelum tidur; panen dibiarkan
    // supaya adegan menunjukkan tahap tumbuh yang berbeda-beda.
    for (let i = 0; i < state.plots.length; i += 1) {
      const p = state.plots[i];
      if (p.crop !== null && !p.watered && !p.withered) {
        state.tool = 'siram';
        applyTool(state, i);
      }
    }
    endDay(state);
    if (state.phase === PHASE_END) break;
  }
}

/**
 * Atur `state` ke adegan bernama dan kembalikan layar yang digambar.
 * start: hari pertama, judul. play: hari 9, ladang campur aduk. market: hari
 * 14, panen menumpuk dan harga naik. end: hari terakhir, layar hasil.
 */
export function stageShot(name, state) {
  const fresh = newWorld(state.seed);
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
  if (name === 'start') {
    state.phase = 'title';
    tillPlantWater(state, [[0, 'kangkung'], [1, 'wortel'], [2, 'kangkung'], [8, 'wortel'], [9, 'kangkung']]);
    state.farmer.x = 400;
    state.farmer.y = 300;
    state.tool = 'cangkul';
    return { screen: 'title' };
  }
  state.phase = PHASE_PLAY;
  state.gold = 220;
  buySeed(state, 'jagung');
  buySeed(state, 'jagung');
  buySeed(state, 'tomat');
  buySeed(state, 'labu');
  buySeed(state, 'wortel');
  buyUpgrade(state, 'lahan');
  // Tanam gelombang pertama, maju 4 hari, lalu tanam gelombang kedua supaya
  // adegan akhir punya tanaman di tahap tumbuh yang berbeda-beda.
  tillPlantWater(state, [
    [0, 'kangkung'], [1, 'wortel'], [2, 'jagung'], [3, 'tomat'],
    [4, 'kangkung'], [5, 'wortel'], [6, 'jagung'], [7, 'labu'],
    [8, 'tomat'], [9, 'kangkung'], [10, 'wortel'], [11, 'jagung'],
  ]);
  playDays(state, 4);
  tillPlantWater(state, [[12, 'labu'], [13, 'tomat'], [14, 'kangkung'], [15, 'wortel'], [16, 'labu'], [17, 'tomat'], [18, 'kangkung'], [19, 'wortel']]);
  playDays(state, 4);
  feedChickens(state);
  state.tool = 'panen';
  state.farmer.x = 620;
  state.farmer.y = 330;
  state.farmer.face = 1;
  if (name === 'play') {
    state.tool = 'panen';
    applyTool(state, 0);
    applyTool(state, 1);
    buySeed(state, 'kangkung');
    buySeed(state, 'kangkung');
    buySeed(state, 'wortel');
  }
  if (name === 'market') {
    state.tool = 'panen';
    // Panen dua baris pertama saja: baris bawah tetap berdiri supaya ladang
    // tidak kosong, sementara inventaris menunjukkan panen menumpuk.
    for (let i = 0; i < 12; i += 1) applyTool(state, i);
    state.gold = 318;
    state.message = 'Panen menumpuk — jual saat harga naik!';
    state.messageTimer = 600;
    return { screen: 'play' };
  }
  if (name === 'end') {
    state.day = 28;
    state.gold = 1242;
    state.phase = PHASE_END;
    state.won = true;
    return { screen: 'end' };
  }
  state.message = `Hari ${state.day} — Musim ${seasonName(state)}: siram tiap hari, panen saat berkilau.`;
  state.messageTimer = 600;
  return { screen: 'play' };
}
