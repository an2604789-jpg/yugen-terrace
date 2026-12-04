import {
  BANKRUPTCY_FLOOR,
  BUILDINGS,
  DAY_DURATION_SEC,
  DAYS_PER_MONTH,
  TERRACE_SLOTS,
} from './config.js';
import { emitPopup, spawnGuestWave, stepGuests } from './customers.js';
import { closeMonthStatement } from './economy.js';
import { randRange } from './random.js';
import { computeStaffModifiers, rebalanceStaffPost, refreshApplicants, stepStaffActors } from './staff.js';
import { appendLedgerEntry, countBuiltByType, createInitialState, getBuildingAtSlot, getSeasonForMonth } from './state.js';
import { recomputeThermalNetwork } from './thermal.js';

export function startNewGame(charterId = 'heritage', seed = 11) {
  const state = createInitialState(charterId, seed);
  state.mode = 'play';
  refreshApplicants(state, 3);
  constructBuilding(state, 5, 'hinoki_bath', true);
  constructBuilding(state, 11, 'matcha_pavilion', true);
  recomputeThermalNetwork(state);
  return state;
}

export function constructBuilding(state, slotId, typeId, silent = false) {
  const slot = TERRACE_SLOTS[slotId];
  const def = BUILDINGS[typeId];
  if (!slot || !def) return null;
  if (getBuildingAtSlot(state, slotId)) return null;

  const cost = Math.round(def.cost * (1 - state.charter.buildDiscount));
  if (state.cash < cost) return null;

  state.cash -= cost;
  state.dailyNet -= cost;
  state.monthStats.expConstruction += cost;

  const building = {
    id: state.nextEntityId++,
    slotId,
    typeId,
    level: 1,
    builtMonth: state.month,
    builtDay: state.day,
  };
  state.buildings.push(building);
  rebalanceStaffPost(state, building);
  recomputeThermalNetwork(state);

  if (!silent) {
    appendLedgerEntry(state, `Built ${def.name}`, -cost);
    emitPopup(state, slotId, `${def.name} Lv1`, 'pos');
  }
  return building;
}

export function upgradeBuilding(state, slotId, silent = false) {
  const bld = getBuildingAtSlot(state, slotId);
  if (!bld || bld.level >= 3) return false;
  const def = BUILDINGS[bld.typeId];
  const cost = Math.round(def.cost * (bld.level === 1 ? 0.85 : 1.35) * (1 - state.charter.buildDiscount));
  if (state.cash < cost) return false;

  state.cash -= cost;
  state.dailyNet -= cost;
  state.monthStats.expConstruction += cost;
  bld.level += 1;
  recomputeThermalNetwork(state);

  if (!silent) {
    appendLedgerEntry(state, `${def.name} -> Lv${bld.level}`, -cost);
    emitPopup(state, slotId, `UPGRADE Lv${bld.level}!`, 'vip');
  }
  return true;
}

export function demolishBuilding(state, slotId) {
  const idx = state.buildings.findIndex((b) => b.slotId === slotId);
  if (idx === -1) return false;
  const bld = state.buildings[idx];
  const def = BUILDINGS[bld.typeId];
  const refund = Math.round(def.cost * 0.45);
  state.buildings.splice(idx, 1);
  state.cash += refund;
  state.dailyNet += refund;
  if (state.selectedSlotId === slotId) state.selectedSlotId = null;
  recomputeThermalNetwork(state);
  appendLedgerEntry(state, `Cleared ${def.name}`, refund);
  return true;
}

export function adjustCategoryPrice(state, typeId, delta) {
  const def = BUILDINGS[typeId];
  if (!def || def.basePrice <= 0) return false;
  const cur = state.categoryPrices[typeId] ?? def.basePrice;
  const next = Math.max(def.minPrice, Math.min(def.maxPrice, cur + delta));
  state.categoryPrices[typeId] = next;
  return true;
}

function advanceOneDay(state, openProfitModal = true) {
  const mods = computeStaffModifiers(state);
  const season = getSeasonForMonth(state.month);
  let upkeepTotal = 0;

  for (const b of state.buildings) {
    const def = BUILDINGS[b.typeId];
    if (!def) continue;
    upkeepTotal += Math.round(def.upkeep * (1 + (b.level - 1) * 0.25) * state.charter.upkeepMult);
  }

  const wagesTotal = Math.round(mods.dailyWages);
  const fuelTotal = Math.round(state.thermal.fuelDaily);
  const dailyExpense = upkeepTotal + wagesTotal + fuelTotal;

  state.cash -= dailyExpense;
  state.dailyNet -= dailyExpense;
  state.monthStats.expUpkeep += upkeepTotal;
  state.monthStats.expWages += wagesTotal;
  state.monthStats.expThermal += fuelTotal;

  if (countBuiltByType(state, 'herbal_glasshouse') > 0) {
    state.stock.herbs = Math.min(120, state.stock.herbs + 3.2);
  }

  recomputeThermalNetwork(state);
  const gondolas = countBuiltByType(state, 'gondola_depot');
  const waveSize = Math.min(5, Math.max(2, Math.round((2 + gondolas * 1.1) * season.demandMult)));
  spawnGuestWave(state, waveSize);

  state.dailyNet = Math.round(state.dailyNet * 0.35);

  if (state.cash < BANKRUPTCY_FLOOR) {
    state.mode = 'bankrupt';
    state.activeModal = 'bankrupt';
    return;
  }

  if (state.day >= DAYS_PER_MONTH) {
    closeMonthStatement(state);
    refreshApplicants(state, 3);
    if (openProfitModal) {
      state.activeModal = 'profit';
    }
  } else {
    state.day += 1;
  }
}

export function stepVisualParticles(state, dt) {
  state.simTime += dt;
  state.gondolaPhase = (state.gondolaPhase + dt * 0.13) % 1;

  for (let i = state.coinArcs.length - 1; i >= 0; i -= 1) {
    const c = state.coinArcs[i];
    c.t += dt;
    if (c.t >= c.duration) state.coinArcs.splice(i, 1);
  }

  for (let i = state.popups.length - 1; i >= 0; i -= 1) {
    const p = state.popups[i];
    p.age += dt;
    if (p.age >= p.ttl) state.popups.splice(i, 1);
  }

  if (state.steamPuffs.length < 30 && state.rng() < dt * 11) {
    const steamBlds = state.buildings.filter((b) => b.typeId === 'hinoki_bath' || b.typeId === 'geyser_valve' || b.typeId === 'bamboo_spa');
    if (steamBlds.length > 0) {
      const pick = steamBlds[Math.floor(state.rng() * steamBlds.length)];
      const slot = TERRACE_SLOTS[pick.slotId];
      if (slot) {
        state.steamPuffs.push({
          col: slot.col + randRange(state.rng, -0.2, 0.2),
          row: slot.row + randRange(state.rng, -0.2, 0.2),
          elev: slot.elev,
          age: 0,
          ttl: randRange(state.rng, 1.4, 2.3),
          vx: randRange(state.rng, -8, 12),
          vy: randRange(state.rng, -24, -36),
          r: randRange(state.rng, 7, 14),
        });
      }
    }
  }

  for (let i = state.steamPuffs.length - 1; i >= 0; i -= 1) {
    const s = state.steamPuffs[i];
    s.age += dt;
    if (s.age >= s.ttl) state.steamPuffs.splice(i, 1);
  }

  const season = getSeasonForMonth(state.month);
  if (state.leaves.length < 28 && state.rng() < dt * 9) {
    state.leaves.push({
      x: randRange(state.rng, 60, 1180),
      y: randRange(state.rng, 40, 260),
      vx: randRange(state.rng, 18, 42),
      vy: season.isCold ? randRange(state.rng, 40, 75) : randRange(state.rng, 18, 34),
      size: randRange(state.rng, 3, 6),
      phase: state.rng() * Math.PI * 2,
      isSnow: season.isCold,
      age: 0,
      ttl: 5.5,
    });
  }

  for (let i = state.leaves.length - 1; i >= 0; i -= 1) {
    const l = state.leaves[i];
    l.age += dt;
    l.x += l.vx * dt + Math.sin(l.age * 3 + l.phase) * 14 * dt;
    l.y += l.vy * dt;
    if (l.age >= l.ttl || l.y > 700) state.leaves.splice(i, 1);
  }
}

export function stepSimulation(state, dt, options = {}) {
  const { openProfitModal = true, audioHook = null } = options;
  stepVisualParticles(state, dt);

  if (state.mode !== 'play' || state.paused || state.activeModal) {
    return;
  }

  const scaledDt = dt * state.speed;
  stepStaffActors(state, scaledDt);
  stepGuests(state, scaledDt, audioHook);

  const prevWave = Math.floor(state.dayClock / 4.0);
  state.dayClock += scaledDt;
  const nextWave = Math.floor(state.dayClock / 4.0);
  if (nextWave > prevWave) {
    const gondolas = countBuiltByType(state, 'gondola_depot');
    const season = getSeasonForMonth(state.month);
    const waveSize = Math.min(4, Math.max(1, Math.round((1.0 + state.buildings.length * 0.14 + gondolas * 0.8) * season.demandMult)));
    spawnGuestWave(state, waveSize);
  }

  while (state.dayClock >= DAY_DURATION_SEC) {
    state.dayClock -= DAY_DURATION_SEC;
    advanceOneDay(state, openProfitModal);
    if (state.activeModal || state.mode !== 'play') break;
  }
}
