// Orkestrasi game: state (judul / main / selesai), loop, gerak petani,
// klik mouse ke zona-zona render.js, dan pementasan adegan screenshot (?shot=).
// Satu file, satu tugas: menjalankan game dari input sampai gambar.
import { CANVAS, LAYOUT, TOOLS, CROP_IDS, CROPS } from './config.js';
import { newWorld, applyTool, buySeed, sellHarvest, sellAllHarvest, sellEggs, buyUpgrade, feedChickens, endDay, plotAt, resetWorld, PHASE_TITLE, PHASE_PLAY, PHASE_END } from './world.js';
import { drawGame, hitZones } from './render.js';
import { initInput, endFrameInput, wasPressed, moveDirection, keys, mouse } from './input.js';
import { tillSound, plantSound, waterSound, harvestSound, coinSound, sleepSound, errorSound, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS.w;
canvas.height = CANVAS.h;
const ctx = canvas.getContext('2d');
initInput(canvas);

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const state = newWorld(seed);
let muted = false;
let lastTime = 0;

function startGame() {
  state.phase = PHASE_PLAY;
}

function toolSound(tool) {
  if (tool === 'cangkul') tillSound();
  else if (tool === 'benih') plantSound();
  else if (tool === 'siram') waterSound();
  else if (tool === 'panen') harvestSound();
}

function handleZone(zone) {
  if (zone.kind === 'start' || zone.kind === 'restart') {
    if (zone.kind === 'restart') resetWorld(state);
    startGame();
    return;
  }
  if (state.phase !== PHASE_PLAY) return;
  if (zone.kind === 'tool') {
    state.tool = zone.id;
    return;
  }
  if (zone.kind === 'seed') {
    state.seedSel = zone.id;
    state.tool = 'benih';
    return;
  }
  if (zone.kind === 'sleep') {
    sleepSound();
    endDay(state);
    return;
  }
  if (zone.kind === 'mute') {
    muted = toggleMute();
    return;
  }
  if (zone.kind === 'buySeed') {
    if (buySeed(state, zone.id)) coinSound();
    else errorSound();
    return;
  }
  if (zone.kind === 'upgrade') {
    if (buyUpgrade(state, zone.id)) coinSound();
    else errorSound();
    return;
  }
  if (zone.kind === 'sellOne') {
    if (sellHarvest(state, zone.id)) coinSound();
    else errorSound();
    return;
  }
  if (zone.kind === 'sellEggs') {
    if (sellEggs(state)) coinSound();
    else errorSound();
    return;
  }
  if (zone.kind === 'feed') {
    if (feedChickens(state)) coinSound();
    else errorSound();
  }
}

function handleClick() {
  const zones = hitZones(state);
  for (const zone of zones) {
    if (mouse.clickX >= zone.x && mouse.clickX <= zone.x + zone.w && mouse.clickY >= zone.y && mouse.clickY <= zone.y + zone.h) {
      handleZone(zone);
      return;
    }
  }
  if (state.phase !== PHASE_PLAY) return;
  const index = plotAt(state, mouse.clickX, mouse.clickY);
  if (index >= 0) {
    const before = state.gold;
    if (applyTool(state, index)) {
      toolSound(state.tool);
      if (state.tool === 'panen') coinSound();
    } else {
      errorSound();
    }
    void before;
  }
}

function step(dt) {
  if (state.messageTimer > 0) state.messageTimer -= 1;
  if (state.swing > 0) state.swing -= 1;
  if (state.phase === PHASE_TITLE) {
    if (wasPressed('Enter')) startGame();
    return;
  }
  if (state.phase === PHASE_END) {
    if (wasPressed('Enter')) { resetWorld(state); startGame(); }
    return;
  }
  const dir = moveDirection();
  if (dir) {
    const speed = 260 * dt;
    const f = LAYOUT.field;
    state.farmer.x = Math.min(f.x + f.w - 20, Math.max(f.x + 20, state.farmer.x + dir.x * speed));
    state.farmer.y = Math.min(f.y + f.h - 20, Math.max(f.y + 20, state.farmer.y + dir.y * speed));
    state.farmer.face = dir.x !== 0 ? Math.sign(dir.x) : state.farmer.face;
  }
  for (let i = 0; i < TOOLS.length; i += 1) {
    if (wasPressed(`Digit${i + 1}`)) state.tool = TOOLS[i].id;
  }
  if (wasPressed('KeyQ')) {
    const idx = CROP_IDS.indexOf(state.seedSel);
    state.seedSel = CROP_IDS[(idx + 1) % CROP_IDS.length];
    state.tool = 'benih';
  }
  if (wasPressed('KeyE')) { sleepSound(); endDay(state); }
  if (wasPressed('KeyJ')) { if (sellAllHarvest(state)) coinSound(); }
  if (wasPressed('KeyM')) { muted = toggleMute(); }
  if (wasPressed('Escape')) { state.phase = PHASE_TITLE; }
  if (mouse.clicked) handleClick();
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
  lastTime = time;
  step(dt);
  drawGame(ctx, state, muted);
  endFrameInput();
  requestAnimationFrame(frame);
}

// Adegan screenshot (?shot=) dibekukan: render tetap jalan (petani bergoyang),
// tapi aturan tidak maju supaya tiap screenshot menunjukkan momen yang diminta.
if (params.get('shot')) {
  const staged = stageShot(params.get('shot'), state);
  void staged;
  drawGame(ctx, state, muted);
} else {
  requestAnimationFrame(frame);
}
