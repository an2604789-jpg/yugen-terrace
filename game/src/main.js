import { BUILDING_ORDER, STOCK_CATALOG } from './config.js';
import { createInitialState, getBuildingAtSlot } from './state.js';
import { cycleValveMode } from './thermal.js';
import { restockInventory, takeEmergencyLoan } from './economy.js';
import { hireApplicant, trainStaffMember } from './staff.js';
import {
  adjustCategoryPrice,
  constructBuilding,
  demolishBuilding,
  startNewGame,
  stepSimulation,
  upgradeBuilding,
} from './simulation.js';
import { screenToSlot } from './iso-math.js';
import { drawTerracedWorld } from './iso-world.js';
import { drawBuildingBadges, drawSortedBuildings } from './iso-buildings.js';
import { drawGuestsAndStaff, drawParabolicCoins, drawPopupsAndAtmosphere } from './iso-actors.js';
import { renderHud } from './hud.js';
import { renderModal } from './panels.js';
import { buildShotState } from './shots.js';
import { createAudioEngine } from './audio.js';

const canvas = document.getElementById('terraceCanvas');
const ctx = canvas.getContext('2d');

const els = {
  topStrip: document.getElementById('topStrip'),
  liveLedger: document.getElementById('liveLedger'),
  slotInspector: document.getElementById('slotInspector'),
  buildDock: document.getElementById('buildDock'),
  modalOverlay: document.getElementById('modalOverlay'),
};

const playSfx = createAudioEngine();
const urlParams = new URLSearchParams(window.location.search);
const shotParam = urlParams.get('shot');
const seedParam = Number.parseInt(urlParams.get('seed') || '11', 10) || 11;

let state = shotParam ? buildShotState(shotParam, seedParam) : createInitialState('heritage', seedParam);
let lastHudStamp = '';

function notifyAudio(kind) {
  playSfx(kind, state.muted);
}

function getCanvasCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) * canvas.width) / rect.width,
    y: ((clientY - rect.top) * canvas.height) / rect.height,
  };
}

function syncUi(force = false) {
  const stamp = [
    state.mode,
    state.charterId,
    Math.round(state.cash),
    Math.round(state.dailyNet),
    state.month,
    state.day,
    state.speed,
    state.paused,
    state.muted,
    state.valveMode,
    Math.round(state.reputation),
    Math.round(state.stock.herbs),
    Math.round(state.stock.matcha),
    Math.round(state.stock.linens),
    state.buildings.length,
    state.staff.length,
    state.applicants.length,
    state.selectedTool,
    state.selectedSlotId,
    state.activeModal,
    state.ledger[0]?.id ?? 0,
    JSON.stringify(state.categoryPrices),
  ].join('|');

  if (!force && stamp === lastHudStamp) return;
  lastHudStamp = stamp;
  renderHud(state, els);
  renderModal(state, els.modalOverlay);
}

function handleActionElement(btn) {
  const action = btn.dataset.action;
  if (!action) return;

  if (action === 'pick-charter') {
    const picked = btn.dataset.charter;
    state = createInitialState(picked, state.seed);
  } else if (action === 'start-game') {
    state = startNewGame(state.charterId, state.seed);
    notifyAudio('upgrade');
  } else if (action === 'restart-title') {
    state = createInitialState('heritage', state.seed + 1);
  } else if (action === 'select-tool') {
    state.selectedTool = btn.dataset.tool;
  } else if (action === 'restock') {
    if (restockInventory(state, btn.dataset.stock)) notifyAudio('build');
  } else if (action === 'cycle-valve') {
    cycleValveMode(state);
    notifyAudio('upgrade');
  } else if (action === 'toggle-pause') {
    state.paused = !state.paused;
  } else if (action === 'speed') {
    state.paused = false;
    state.speed = Number.parseInt(btn.dataset.speed || '1', 10);
  } else if (action === 'open-modal') {
    state.activeModal = state.activeModal === btn.dataset.modal ? null : btn.dataset.modal;
  } else if (action === 'close-modal') {
    state.activeModal = null;
  } else if (action === 'toggle-mute') {
    state.muted = !state.muted;
  } else if (action === 'loan') {
    if (takeEmergencyLoan(state)) notifyAudio('coin');
  } else if (action === 'close-inspector') {
    state.selectedSlotId = null;
  } else if (action === 'upgrade-slot') {
    const id = Number.parseInt(btn.dataset.slot, 10);
    if (upgradeBuilding(state, id)) notifyAudio('upgrade');
  } else if (action === 'demolish-slot') {
    const id = Number.parseInt(btn.dataset.slot, 10);
    if (demolishBuilding(state, id)) notifyAudio('alert');
  } else if (action === 'price-step') {
    const cat = btn.dataset.cat;
    const delta = Number.parseInt(btn.dataset.delta || '0', 10);
    adjustCategoryPrice(state, cat, delta);
  } else if (action === 'hire-applicant') {
    const id = Number.parseInt(btn.dataset.applicant, 10);
    if (hireApplicant(state, id)) notifyAudio('build');
  } else if (action === 'train-staff') {
    const id = Number.parseInt(btn.dataset.staff, 10);
    if (trainStaffMember(state, id)) notifyAudio('upgrade');
  }

  syncUi(true);
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (btn) {
    handleActionElement(btn);
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (state.mode !== 'play' || state.activeModal) return;
  const pt = getCanvasCoords(e.clientX, e.clientY);
  const slot = screenToSlot(pt.x, pt.y);
  state.hoveredSlotId = slot ? slot.id : null;
});

canvas.addEventListener('click', (e) => {
  if (state.mode !== 'play' || state.activeModal) return;
  const pt = getCanvasCoords(e.clientX, e.clientY);
  const slot = screenToSlot(pt.x, pt.y);
  if (!slot) {
    state.selectedSlotId = null;
    syncUi(true);
    return;
  }

  const existing = getBuildingAtSlot(state, slot.id);
  if (existing) {
    state.selectedSlotId = slot.id;
  } else {
    const created = constructBuilding(state, slot.id, state.selectedTool);
    if (created) {
      state.selectedSlotId = slot.id;
      notifyAudio('build');
    } else {
      notifyAudio('alert');
    }
  }
  syncUi(true);
});

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (state.mode === 'title' && (k === 'enter' || k === ' ')) {
    e.preventDefault();
    state = startNewGame(state.charterId, state.seed);
    notifyAudio('upgrade');
    syncUi(true);
    return;
  }
  if (k === 'escape') {
    if (state.activeModal) state.activeModal = null;
    else state.selectedSlotId = null;
    syncUi(true);
    return;
  }
  if (state.mode !== 'play') return;

  const num = Number.parseInt(k, 10);
  if (num >= 1 && num <= 9 && BUILDING_ORDER[num - 1]) {
    state.selectedTool = BUILDING_ORDER[num - 1];
  } else if (k === ' ') {
    e.preventDefault();
    state.paused = !state.paused;
  } else if (k === '[' || k === ']') {
    const speeds = [1, 2, 4];
    const idx = speeds.indexOf(state.speed);
    state.speed = speeds[Math.max(0, Math.min(2, idx + (k === ']' ? 1 : -1)))];
    state.paused = false;
  } else if (k === 'v') {
    cycleValveMode(state);
    notifyAudio('upgrade');
  } else if (k === 'c') {
    state.activeModal = state.activeModal === 'crew' ? null : 'crew';
  } else if (k === 'p') {
    state.activeModal = state.activeModal === 'profit' ? null : 'profit';
  } else if (k === 'm') {
    state.muted = !state.muted;
  } else {
    for (const [stockKey, spec] of Object.entries(STOCK_CATALOG)) {
      if (spec.hotkey.toLowerCase() === k) {
        if (restockInventory(state, stockKey)) notifyAudio('build');
      }
    }
  }
  syncUi(true);
});

function renderFrame() {
  drawTerracedWorld(ctx, canvas.width, canvas.height, state);
  drawSortedBuildings(ctx, state);
  drawGuestsAndStaff(ctx, state);
  drawParabolicCoins(ctx, state);
  drawBuildingBadges(ctx, state);
  drawPopupsAndAtmosphere(ctx, state);
}

let lastRafTs = null;
function frameLoop(ts) {
  if (lastRafTs === null) lastRafTs = ts;
  const dt = Math.min(0.05, Math.max(0.008, (ts - lastRafTs) / 1000));
  lastRafTs = ts;

  if (!shotParam) {
    stepSimulation(state, dt, { openProfitModal: true, audioHook: notifyAudio });
    syncUi(false);
  }
  renderFrame();
  window.requestAnimationFrame(frameLoop);
}

// Expose deterministic inspection handle for automated playtesting without altering gameplay
window.__YUGEN__ = {
  getState: () => state,
  clickSlot: (slotId) => {
    const existing = getBuildingAtSlot(state, slotId);
    if (existing) state.selectedSlotId = slotId;
    else if (constructBuilding(state, slotId, state.selectedTool)) state.selectedSlotId = slotId;
    syncUi(true);
  },
};

syncUi(true);
renderFrame();
if (!shotParam) {
  window.requestAnimationFrame(frameLoop);
}
