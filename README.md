# Kebun Empat Musim

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/slowwilly20/best-farming-game-01/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/slowwilly20/best-farming-game-01/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

Game berkebun 2D orisinal untuk bounty make.fun **"Make the best farming game"**
([best-farming-game-20261210-0800](https://make.fun/bounty/best-farming-game-20261210-0800)). Jalan sepenuhnya offline di browser desktop,
tanpa jaringan, tanpa build step.

## Cara main

- **WASD / panah** — gerakkan petani
- **Klik petak** dengan alat yang dipilih, atau tekan **1–5** untuk ganti alat:
  1 Cangkul, 2 Benih, 3 Siram, 4 Panen, 5 Pakan Ayam
- **Q** — ganti benih, **E** — tidur (akhiri hari), **J** — jual semua panen,
  **M** — suara hidup/mati
- Klik baris panen di Inventaris untuk menjual per tanaman, klik baris toko
  untuk membeli benih/upgrade, klik kandang untuk memberi pakan ayam.

## Aturan

- 28 hari, 4 musim (7 hari/musim). Tiap tanaman punya musim cocok; di luar
  musim, tumbuh 1 hari lebih lama.
- 5 tanaman: Kangkung, Wortel, Jagung, Tomat, Labu. Tanaman harus disiram
  tiap hari kecuali saat hujan.
- Cuaca + ramalan 3 hari: hujan menyiram gratis, badai merusak 30% tanaman
  matang.
- Harga pasar naik-turun tiap hari — jual saat harga naik, tahan saat turun.
- 3 ayam: pakan 6 emas → 3 telur keesokan pagi, telur dijual 6 emas/biji.
- Upgrade di toko: Lahan Baru (+8 petak), Cangkul Tembaga (cangkul 3 petak),
  Ember Besar (siram 3 petak).
- Target: kumpulkan **1200 emas** sebelum Hari 28 berakhir. Energi 60/hari.

## Menjalankan offline

Butuh Node.js 22 atau lebih baru. Dari root repo:

```sh
node serve.ts
```

Lalu buka http://localhost:8080 di browser desktop (Chrome).

Alternatif: server statis apa pun yang melayani folder `game/`, misal
`python3 -m http.server --directory game 8080`. Membuka `game/index.html`
langsung dari `file://` tidak disarankan karena modul ES butuh HTTP.

## Struktur

- `game/` — game lengkap sebagai file statis (`index.html` + `src/*.js`)
- `main.ts` — entrypoint Node 22 yang menulis `out/` (dossier + snapshot game)
- `vendor/makefun-game.ts` — kode kit make.fun, tidak diubah
- `screenshots/` — 4 screenshot render asli dari kode game
- `serve.ts` — server statis kecil (hanya stdlib Node) untuk main lokal

## Lisensi

MIT — lihat `LICENSE`.
