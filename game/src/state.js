import { BUILDINGS, CHARTERS, SEASONAL_REGIMES } from './config.js';
import { createRng } from './random.js';

export function createInitialState(charterId = 'heritage', seed = 11) {
  const charter = CHARTERS[charterId] || CHARTERS.heritage;
  const categoryPrices = {};
  for (const [id, bld] of Object.entries(BUILDINGS)) {
    categoryPrices[id] = bld.basePrice;
  }

  return {
    seed,
    rng: createRng(seed),
    mode: 'title',
    charterId: charter.id,
    charter,
    cash: charter.cash,
    dailyNet: 0,
    month: 1,
    day: 1,
    dayClock: 0,
    speed: 1,
    paused: false,
    muted: false,
    reputation: charter.rep,
    loanTaken: 0,
    selectedTool: 'hinoki_bath',
    selectedSlotId: null,
    hoveredSlotId: null,
    activeModal: null,
    valveMode: 'balanced',
    thermal: {
      sourceOutput: 110,
      demandLoad: 0,
      pressurePct: 96,
      terraceTemp: { upper: 56, mid: 52, lower: 48 },
      status: 'OPTIMAL',
      fuelDaily: 24,
    },
    stock: {
      herbs: 82,
      matcha: 86,
      linens: 84,
    },
    categoryPrices,
    buildings: [],
    staff: [],
    applicants: [],
    guests: [],
    coinArcs: [],
    popups: [],
    steamPuffs: [],
    leaves: [],
    ledger: [],
    nextEntityId: 1,
    gondolaPhase: 0.15,
    lastWavePhase: 0,
    simTime: 0,
    monthStats: createEmptyMonthStats(1),
    history: [],
    lastTurnaroundNote: null,
  };
}

export function createEmptyMonthStats(month) {
  const season = getSeasonForMonth(month);
  return {
    month,
    seasonName: season.name,
    revBaths: 0,
    revHospitality: 0,
    revLodging: 0,
    revTips: 0,
    expUpkeep: 0,
    expWages: 0,
    expStock: 0,
    expThermal: 0,
    expConstruction: 0,
    walkoutsPrice: 0,
    walkoutsCold: 0,
    coldPenalties: 0,
    guestsServed: 0,
    guestsLost: 0,
    hadValveShortfall: false,
    overpricedCount: 0,
  };
}

export function getSeasonForMonth(month) {
  const idx = ((month - 1) % SEASONAL_REGIMES.length + SEASONAL_REGIMES.length) % SEASONAL_REGIMES.length;
  return SEASONAL_REGIMES[idx];
}

export function getBuildingAtSlot(state, slotId) {
  return state.buildings.find((b) => b.slotId === slotId) || null;
}

export function countBuiltByType(state, typeId) {
  let n = 0;
  for (const b of state.buildings) {
    if (b.typeId === typeId) n += 1;
  }
  return n;
}

export function appendLedgerEntry(state, label, amount) {
  state.ledger.unshift({ id: state.nextEntityId++, label, amount });
  if (state.ledger.length > 6) state.ledger.length = 6;
}
