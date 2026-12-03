import { BUILDINGS, TERRACE_SLOTS, VALVE_MODES } from './config.js';
import { appendLedgerEntry, getSeasonForMonth } from './state.js';
import { computeStaffModifiers } from './staff.js';

export function recomputeThermalNetwork(state) {
  const season = getSeasonForMonth(state.month);
  const valve = VALVE_MODES[state.valveMode] || VALVE_MODES.balanced;
  const mods = computeStaffModifiers(state);

  let pumpOutput = 74;
  let heatDemand = season.chillC * (0.85 + state.buildings.length * 0.14);

  for (const b of state.buildings) {
    const def = BUILDINGS[b.typeId];
    const slot = TERRACE_SLOTS[b.slotId];
    if (!def || !slot) continue;
    if (def.heatGen > 0) {
      const levelMult = 1 + (b.level - 1) * 0.62;
      pumpOutput += def.heatGen * levelMult * (1 + slot.heatBonus);
    }
    if (def.heatLoad > 0) {
      heatDemand += def.heatLoad * (1 + (b.level - 1) * 0.32);
    }
  }

  pumpOutput += mods.heatBonus;
  const effectiveSupply = pumpOutput * valve.pressureMult;
  const ratio = effectiveSupply / Math.max(25, heatDemand);
  const pressurePct = Math.round(Math.max(18, Math.min(100, ratio * 76)));

  const baseHeat = 24 + Math.min(40, ratio * 26) - season.chillC * 0.34 + mods.tempBonusC;
  const upper = Math.round(Math.max(16, Math.min(64, baseHeat + 7)));
  const mid = Math.round(Math.max(14, Math.min(60, baseHeat + 2)));
  const lower = Math.round(Math.max(12, Math.min(58, baseHeat - 3)));

  let status = 'OPTIMAL';
  if (mid < 38 || pressurePct < 58) {
    status = 'COLD';
  } else if (mid < 46 || pressurePct < 78) {
    status = 'STRAINED';
  }

  state.thermal = {
    sourceOutput: Math.round(effectiveSupply),
    demandLoad: Math.round(heatDemand),
    pressurePct,
    terraceTemp: { upper, mid, lower },
    status,
    fuelDaily: valve.fuelCost,
  };
  return state.thermal;
}

export function getSlotTemperatureC(state, slotId) {
  const slot = TERRACE_SLOTS[slotId];
  if (!slot) return state.thermal.terraceTemp.mid;
  return state.thermal.terraceTemp[slot.tier] ?? state.thermal.terraceTemp.mid;
}

export function cycleValveMode(state) {
  const order = ['eco', 'balanced', 'surge'];
  const idx = order.indexOf(state.valveMode);
  state.valveMode = order[(idx + 1) % order.length];
  recomputeThermalNetwork(state);
  appendLedgerEntry(state, `Valve -> ${state.valveMode.toUpperCase()}`, 0);
  return state.valveMode;
}
