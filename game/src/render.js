// Semua gambar di kanvas: bilah atas, panel inventaris, ladang, panel pasar,
// bilah alat, layar judul, dan layar akhir. Satu file, satu tugas: menggambar
// keadaan dunia, plus daftar zona klik yang dipakai main.js.
import { CANVAS, GOAL_GOLD, TOTAL_DAYS, START_ENERGY, CROPS, CROP_IDS, EGG_PRICE, FEED_COST, CHICKENS, UPGRADES, TOOLS, LAYOUT, seasonOf } from './config.js';
import { seasonName, daysLeft, cropNeed, isRipe, plotRect } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color || '#2b2118';
  ctx.font = `${weight || 'bold'} ${size}px sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255, 248, 230, 0.94)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#b08954';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, title, x + 12, y + 16, 15, '#7a4a21', 'left');
  ctx.strokeStyle = '#e0c9a0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 30);
  ctx.lineTo(x + w - 10, y + 30);
  ctx.stroke();
}

function drawCrop(ctx, rect, cropId, growth, need, watered, withered, ripe) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 12;
  const crop = CROPS[cropId];
  if (withered) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 8, base); ctx.lineTo(cx - 3, base - 26);
    ctx.moveTo(cx + 8, base); ctx.lineTo(cx + 2, base - 20);
    ctx.stroke();
    text(ctx, 'layu', cx, rect.y + 14, 11, '#8a7a5a', 'center');
    return;
  }
  const stage = growth <= 0 ? 0 : growth / need < 0.45 ? 1 : growth / need < 1 ? 2 : 3;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 10 + i * 10, base - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const h = stage === 1 ? 16 : stage === 2 ? 30 : 40;
  ctx.strokeStyle = crop.color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - h);
  ctx.stroke();
  ctx.fillStyle = crop.color;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * 9, base - h + 8, 9, 5, s * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    if (ripe) {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, base - h / 2, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    const n = cropId === 'jagung' ? 1 : cropId === 'labu' ? 1 : 3;
    for (let i = 0; i < n; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 10 + i * 10, base - h - 2, cropId === 'labu' ? 12 : 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (ripe) text(ctx, 'PANEN!', cx, rect.y + 13, 12, '#b45309', 'center');
  }
  if (watered) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(rect.x + rect.w - 12, rect.y + 12, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFarmer(ctx, state) {
  const f = state.farmer;
  const bob = Math.sin(Date.now() / 300) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y + 20, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // badan
  ctx.fillStyle = '#3b82f6';
  roundRect(ctx, f.x - 11, f.y - 6 + bob, 22, 22, 6);
  ctx.fill();
  // kepala + topi jerami
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(f.x, f.y - 14 + bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y - 20 + bob, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.arc(f.x, f.y - 22 + bob, 8, Math.PI, 0);
  ctx.fill();
  // alat di tangan
  const hx = f.x + 16 * f.face;
  const hy = f.y - 2 + bob;
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(f.x + 8 * f.face, f.y + 2 + bob);
  ctx.lineTo(hx, hy - 14);
  ctx.stroke();
  if (state.tool === 'cangkul') {
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(hx - 5, hy - 18, 10, 6);
  } else if (state.tool === 'siram') {
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, hx - 7, hy - 16, 14, 12, 3);
    ctx.fill();
  } else if (state.tool === 'benih') {
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(hx, hy - 12, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.tool === 'panen') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(hx, hy - 12, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.swing > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 26, -0.6, 0.6);
    ctx.stroke();
  }
}

function drawField(ctx, state) {
  const f = LAYOUT.field;
  const season = seasonOf(state.day);
  ctx.fillStyle = '#7fae56';
  roundRect(ctx, f.x - 6, f.y - 6, f.w + 12, f.h + 12, 12);
  ctx.fill();
  ctx.strokeStyle = '#5c8a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const r = plotRect(i);
    if (plot.locked) {
      ctx.fillStyle = 'rgba(60, 90, 40, 0.55)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      text(ctx, 'Terkunci', r.x + r.w / 2, r.y + r.h / 2 - 8, 13, '#e8f5d8', 'center');
      text(ctx, 'Beli di toko', r.x + r.w / 2, r.y + r.h / 2 + 14, 11, '#e8f5d8', 'center');
      continue;
    }
    ctx.fillStyle = plot.tilled ? (plot.watered ? '#6b4423' : '#8a5a33') : '#a8c686';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (plot.tilled) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let g = 1; g <= 3; g += 1) {
        ctx.beginPath();
        ctx.moveTo(r.x + 6, r.y + (r.h / 4) * g);
        ctx.lineTo(r.x + r.w - 6, r.y + (r.h / 4) * g);
        ctx.stroke();
      }
    }
    if (plot.crop !== null) {
      drawCrop(ctx, r, plot.crop, plot.growth, cropNeed(state, plot.crop), plot.watered, plot.withered, isRipe(state, plot));
    }
  }
  drawFarmer(ctx, state);
}

function drawLeftPanel(ctx, state) {
  const p = LAYOUT.left;
  panel(ctx, p.x, p.y, p.w, p.h, 'Inventaris');
  let y = p.y + 46;
  text(ctx, 'Benih', p.x + 12, y, 13, '#7a4a21', 'left');
  y += 20;
  for (const id of CROP_IDS) {
    const sel = state.seedSel === id;
    ctx.fillStyle = sel ? '#fef3c7' : 'transparent';
    roundRect(ctx, p.x + 8, y - 11, p.w - 16, 22, 6);
    ctx.fill();
    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath();
    ctx.arc(p.x + 22, y, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, CROPS[id].name, p.x + 34, y, 13, '#2b2118', 'left');
    text(ctx, `x${state.seeds[id] || 0}`, p.x + p.w - 16, y, 13, '#2b2118', 'right');
    y += 24;
  }
  y += 6;
  text(ctx, 'Panen', p.x + 12, y, 13, '#7a4a21', 'left');
  y += 20;
  for (const id of CROP_IDS) {
    ctx.fillStyle = CROPS[id].fruit;
    ctx.beginPath();
    ctx.arc(p.x + 22, y, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, CROPS[id].name, p.x + 34, y, 13, '#2b2118', 'left');
    text(ctx, `x${state.harvest[id] || 0}`, p.x + p.w - 16, y, 13, '#2b2118', 'right');
    y += 24;
  }
  y += 4;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.ellipse(p.x + 22, y, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'Telur', p.x + 34, y, 13, '#2b2118', 'left');
  text(ctx, `x${state.eggs}`, p.x + p.w - 16, y, 13, '#2b2118', 'right');
  y += 30;
  ctx.strokeStyle = '#e0c9a0';
  ctx.beginPath();
  ctx.moveTo(p.x + 10, y);
  ctx.lineTo(p.x + p.w - 10, y);
  ctx.stroke();
  y += 18;
  text(ctx, 'Kandang Ayam', p.x + 12, y, 13, '#7a4a21', 'left');
  y += 22;
  for (let i = 0; i < CHICKENS; i += 1) {
    const cx = p.x + 40 + i * 56;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx, y + 8, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(cx + 2, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(cx + 12, y + 6);
    ctx.lineTo(cx + 18, y + 9);
    ctx.lineTo(cx + 12, y + 12);
    ctx.fill();
  }
  text(ctx, state.chickensFed ? 'Sudah makan — besok bertelur' : 'Lapar — klik kandang: pakan 6 emas', p.x + 12, y + 34, 12, '#7a4a21', 'left');
}

function drawRightPanel(ctx, state) {
  const p = LAYOUT.right;
  panel(ctx, p.x, p.y, p.w, 250, `Pasar Hari ${state.day}`);
  let y = p.y + 46;
  for (const id of CROP_IDS) {
    const pr = state.prices[id];
    text(ctx, CROPS[id].name, p.x + 12, y, 13, '#2b2118', 'left');
    text(ctx, `${pr.price} emas`, p.x + p.w - 52, y, 13, '#2b2118', 'right');
    text(ctx, pr.up ? '▲' : '▼', p.x + p.w - 18, y, 13, pr.up ? '#16a34a' : '#dc2626', 'center');
    y += 24;
  }
  y += 2;
  text(ctx, 'Harga berubah tiap hari — tahan panen', p.x + 12, y, 11, '#7a4a21', 'left');
  text(ctx, 'kalau harga sedang turun.', p.x + 12, y + 15, 11, '#7a4a21', 'left');

  panel(ctx, p.x, p.y + 258, p.w, 190, 'Toko Benih & Upgrade');
  y = p.y + 258 + 46;
  for (const id of CROP_IDS) {
    text(ctx, `${CROPS[id].name} — ${CROPS[id].seed} emas`, p.x + 12, y, 12, '#2b2118', 'left');
    y += 20;
  }
  y += 2;
  for (const up of UPGRADES) {
    const owned = state.upgrades[up.id];
    text(ctx, `${up.name} — ${owned ? 'dimiliki' : `${up.cost} emas`}`, p.x + 12, y, 12, owned ? '#16a34a' : '#2b2118', 'left');
    y += 20;
  }
  panel(ctx, p.x, p.y + 456, p.w, 120, 'Ramalan 3 Hari');
  y = p.y + 456 + 46;
  for (let d = 1; d <= 3; d += 1) {
    const day = state.day + d;
    if (day > TOTAL_DAYS) break;
    text(ctx, `Hari ${day}`, p.x + 12, y, 12, '#2b2118', 'left');
    const w = state.forecast[d - 1];
    text(ctx, w === 'cerah' ? 'Cerah' : w === 'hujan' ? 'Hujan' : w === 'berangin' ? 'Berangin' : 'Badai', p.x + p.w - 12, y, 12, '#2b2118', 'right');
    y += 22;
  }
}

function drawToolbar(ctx, state, muted) {
  const t = LAYOUT.toolbar;
  panel(ctx, t.x, t.y, t.w, t.h, 'Alat — klik petak untuk memakai • WASD/ panah bergerak • Q ganti benih • E tidur');
  const bw = 118;
  const bh = 52;
  let x = t.x + 12;
  const y = t.y + 48;
  for (const tool of TOOLS) {
    const sel = state.tool === tool.id;
    ctx.fillStyle = sel ? '#fbbf24' : '#fff';
    roundRect(ctx, x, y, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? '#b45309' : '#d6c49a';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, tool.name, x + bw / 2, y + 18, 14, '#2b2118', 'center');
    text(ctx, `[${tool.key}] • ${tool.cost} energi`, x + bw / 2, y + 36, 11, '#7a4a21', 'center');
    x += bw + 8;
  }
  x += 8;
  text(ctx, 'Benih:', x, y + 18, 13, '#7a4a21', 'left');
  let sx = x + 52;
  for (const id of CROP_IDS) {
    const sel = state.seedSel === id;
    ctx.fillStyle = sel ? '#fef3c7' : '#fff';
    roundRect(ctx, sx, y, 44, 34, 7);
    ctx.fill();
    ctx.strokeStyle = sel ? '#b45309' : '#d6c49a';
    ctx.lineWidth = sel ? 2 : 1;
    ctx.stroke();
    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath();
    ctx.arc(sx + 22, y + 17, 7, 0, Math.PI * 2);
    ctx.fill();
    sx += 50;
  }
  const sleepX = t.x + t.w - 260;
  ctx.fillStyle = '#3b82f6';
  roundRect(ctx, sleepX, y, 120, bh, 8);
  ctx.fill();
  text(ctx, 'Tidur [E]', sleepX + 60, y + 26, 15, '#fff', 'center');
  ctx.fillStyle = '#fff';
  roundRect(ctx, sleepX + 130, y, 120, bh, 8);
  ctx.fill();
  ctx.strokeStyle = '#d6c49a';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, muted ? 'Suara: Mati [M]' : 'Suara: Hidup [M]', sleepX + 190, y + 26, 13, '#2b2118', 'center');
  if (state.message && state.messageTimer > 0) {
    ctx.fillStyle = 'rgba(43, 33, 24, 0.88)';
    const mw = Math.min(760, ctx.measureText(state.message).width + 32);
    roundRect(ctx, CANVAS.w / 2 - mw / 2, t.y + 108, mw, 24, 12);
    ctx.fill();
    text(ctx, state.message, CANVAS.w / 2, t.y + 120, 13, '#fef3c7', 'center');
  }
}

function drawTopBar(ctx, state) {
  const b = LAYOUT.topBar;
  ctx.fillStyle = '#3f6212';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  text(ctx, 'KEBUN EMPAT MUSIM', 16, 32, 22, '#fef9c3', 'left');
  const season = seasonOf(state.day);
  text(ctx, `Hari ${state.day}/${TOTAL_DAYS}`, 300, 24, 17, '#fff', 'left');
  text(ctx, `Musim ${season.name} • ${state.weather === 'cerah' ? 'Cerah' : state.weather === 'hujan' ? 'Hujan' : state.weather === 'berangin' ? 'Berangin' : 'Badai'} • sisa ${daysLeft(state)} hari`, 300, 46, 13, '#d9f99d', 'left');
  text(ctx, `Emas: ${state.gold}`, 700, 32, 19, '#fde68a', 'left');
  const pw = 220;
  const px = 830;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, px, 20, pw, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  roundRect(ctx, px, 20, Math.min(pw, (pw * state.gold) / GOAL_GOLD), 16, 8);
  ctx.fill();
  text(ctx, `Target ${GOAL_GOLD} emas`, px, 52, 11, '#d9f99d', 'left');
  text(ctx, `Energi ${state.energy}`, 1080, 24, 15, '#fff', 'left');
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, 1080, 36, 180, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#4ade80';
  roundRect(ctx, 1080, 36, Math.max(0, (180 * state.energy) / START_ENERGY), 10, 5);
  ctx.fill();
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 10, 0.72)';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  ctx.fillStyle = '#fef9c3';
  roundRect(ctx, 290, 130, 700, 480, 16);
  ctx.fill();
  text(ctx, 'KEBUN EMPAT MUSIM', 640, 190, 38, '#3f6212', 'center');
  text(ctx, 'Tanam, siram, panen — dan kalahkan pasar.', 640, 232, 17, '#7a4a21', 'center');
  const lines = [
    'Empat musim dalam 28 hari. Hujan menyiram gratis, badai merusak',
    'panen yang matang, dan harga pasar naik-turun setiap hari.',
    'Ayam bertelur kalau diberi pakan. Beli lahan dan alat yang',
    'lebih baik di toko. Kumpulkan 1200 emas sebelum musim berakhir.',
    '',
    'Gerak: WASD / panah — Alat: 1-5 atau klik — Benih: Q',
    'Tidur (akhiri hari): E — Jual semua panen: J',
  ];
  let y = 280;
  for (const line of lines) {
    text(ctx, line, 640, y, 16, '#2b2118', 'center', line === '' ? 'bold' : 'normal');
    y += 28;
  }
  ctx.fillStyle = '#16a34a';
  roundRect(ctx, 520, 540, 240, 48, 10);
  ctx.fill();
  text(ctx, 'Mulai Berkebun [Enter]', 640, 564, 17, '#fff', 'center');
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 10, 0.72)';
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  ctx.fillStyle = '#fef9c3';
  roundRect(ctx, 340, 180, 600, 380, 16);
  ctx.fill();
  text(ctx, state.won ? 'PANEN RAYA!' : 'MUSIM BERAKHIR', 640, 250, 38, state.won ? '#16a34a' : '#b45309', 'center');
  text(ctx, state.won
    ? `Kamu mengumpulkan ${state.gold} emas — target ${GOAL_GOLD} tercapai!`
    : `Kamu mengumpulkan ${state.gold} emas — target ${GOAL_GOLD} belum tercapai.`, 640, 300, 16, '#2b2118', 'center');
  text(ctx, state.won
    ? 'Kebunmu juara musim ini — pasar berhasil dikalahkan.'
    : 'Kebunmu tetap berdiri. Coba lagi musim depan', 640, 332, 16, '#2b2118', 'center');
  text(ctx, state.won
    ? 'Terima kasih sudah berkebun.'
    : 'dengan strategi pasar yang berbeda.', 640, 360, 16, '#2b2118', 'center');
  ctx.fillStyle = '#16a34a';
  roundRect(ctx, 520, 420, 240, 48, 10);
  ctx.fill();
  text(ctx, 'Main Lagi [Enter]', 640, 444, 17, '#fff', 'center');
}

export function drawGame(ctx, state, muted) {
  const season = seasonOf(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS.w, CANVAS.h);
  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  drawField(ctx, state);
  drawRightPanel(ctx, state);
  drawToolbar(ctx, state, muted);
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'end') drawEnd(ctx, state);
}

// Zona klik (dipakai main.js): tombol alat, benih, tidur, toko, jual, pakan.
export function hitZones(state) {
  const zones = [];
  const t = LAYOUT.toolbar;
  let x = t.x + 12;
  const y = t.y + 48;
  for (const tool of TOOLS) {
    zones.push({ kind: 'tool', id: tool.id, x, y, w: 118, h: 52 });
    x += 126;
  }
  let sx = x + 60;
  for (const id of CROP_IDS) {
    zones.push({ kind: 'seed', id, x: sx, y, w: 44, h: 34 });
    sx += 50;
  }
  zones.push({ kind: 'sleep', id: 'sleep', x: t.x + t.w - 260, y, w: 120, h: 52 });
  zones.push({ kind: 'mute', id: 'mute', x: t.x + t.w - 130, y, w: 120, h: 52 });
  // toko benih: baris harga di panel kanan
  const p = LAYOUT.right;
  let sy = p.y + 258 + 35;
  for (const id of CROP_IDS) {
    zones.push({ kind: 'buySeed', id, x: p.x + 8, y: sy, w: p.w - 16, h: 20 });
    sy += 20;
  }
  sy += 2;
  for (const up of UPGRADES) {
    zones.push({ kind: 'upgrade', id: up.id, x: p.x + 8, y: sy, w: p.w - 16, h: 20 });
    sy += 20;
  }
  // jual: klik baris panen di panel kiri menjual hasil itu
  const lp = LAYOUT.left;
  let hy = lp.y + 46 + 20 + CROP_IDS.length * 24 + 6 + 20;
  for (const id of CROP_IDS) {
    zones.push({ kind: 'sellOne', id, x: lp.x + 8, y: hy - 11, w: lp.w - 16, h: 22 });
    hy += 24;
  }
  zones.push({ kind: 'sellEggs', id: 'eggs', x: lp.x + 8, y: hy - 11, w: lp.w - 16, h: 22 });
  // pakan ayam: area kandang di panel kiri
  zones.push({ kind: 'feed', id: 'feed', x: lp.x + 8, y: lp.y + 378, w: lp.w - 16, h: 84 });
  if (state.phase === 'title') zones.push({ kind: 'start', id: 'start', x: 520, y: 540, w: 240, h: 48 });
  if (state.phase === 'end') zones.push({ kind: 'restart', id: 'restart', x: 520, y: 420, w: 240, h: 48 });
  return zones;
}
