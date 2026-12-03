import { BUILDINGS, STOCK_CATALOG, TERRACE_SLOTS } from './config.js';
import { appendLedgerEntry, createEmptyMonthStats, getSeasonForMonth } from './state.js';
import { getSlotTemperatureC } from './thermal.js';

export function computeAdjacencySynergy(state, slotId) {
  const host = state.buildings.find((b) => b.slotId === slotId);
  const hostSlot = TERRACE_SLOTS[slotId];
  if (!host || !hostSlot) return 1.0;

  let mult = 1.0 + hostSlot.tipBonus;
  for (const other of state.buildings) {
    if (other.slotId === slotId) continue;
    const otherSlot = TERRACE_SLOTS[other.slotId];
    if (!otherSlot) continue;
    const dist = Math.hypot(hostSlot.col - otherSlot.col, hostSlot.row - otherSlot.row);
    if (dist > 2.25) continue;

    if (other.typeId === 'maple_shrine') {
      mult += 0.22 * (1 + (other.level - 1) * 0.28);
    }
    if ((host.typeId === 'hinoki_bath' || host.typeId === 'bamboo_spa') && other.typeId === 'matcha_pavilion') {
      mult += 0.16;
    }
    if (host.typeId === 'ryokan_inn' && (other.typeId === 'hinoki_bath' || other.typeId === 'bamboo_spa')) {
      mult += 0.20;
    }
    if (other.typeId === 'gondola_depot' && hostSlot.elev <= 1) {
      mult += 0.14;
    }
  }
  return mult;
}

export function restockInventory(state, stockKey, silent = false) {
  const spec = STOCK_CATALOG[stockKey];
  if (!spec) return false;
  if (state.cash < spec.crateCost) return false;
  if (state.stock[stockKey] >= spec.max) return false;

  state.cash -= spec.crateCost;
  state.dailyNet -= spec.crateCost;
  state.monthStats.expStock += spec.crateCost;
  state.stock[stockKey] = Math.min(spec.max, state.stock[stockKey] + spec.crateAmount);
  if (!silent) {
    appendLedgerEntry(state, `Restock ${spec.label}`, -spec.crateCost);
  }
  return true;
}

export function takeEmergencyLoan(state) {
  if (state.loanTaken >= 2) return false;
  state.loanTaken += 1;
  state.cash += 500;
  state.dailyNet += 500;
  appendLedgerEntry(state, 'Valley Credit Loan', 500);
  return true;
}

export function evaluatePriceTolerance(state, building, cohort) {
  const def = BUILDINGS[building.typeId];
  if (!def || def.basePrice <= 0) return { accepted: true, price: 0, fairCap: 0, warmFactor: 1.0 };

  const price = state.categoryPrices[building.typeId] ?? def.basePrice;
  const season = getSeasonForMonth(state.month);
  const slot = TERRACE_SLOTS[building.slotId];
  const repFactor = 0.78 + (state.reputation / 100) * 0.45;
  const levelPremium = 1 + (building.level - 1) * 0.26;
  const synergy = computeAdjacencySynergy(state, building.slotId);
  const tempC = getSlotTemperatureC(state, building.slotId);

  let warmFactor = 1.0;
  if (def.needsWarmth && tempC < 38) {
    warmFactor = tempC < 30 ? 0.25 : 0.48;
  } else if (def.needsWarmth && tempC >= 50) {
    warmFactor = 1.15;
  }

  const fairCap =
    def.basePrice *
    cohort.budgetMult *
    cohort.tolerance *
    repFactor *
    levelPremium *
    (1 + (slot ? slot.tipBonus : 0) * 0.5) *
    (season.isCold ? 0.94 : 1.05);

  const ratio = price / Math.max(8, fairCap);
  let acceptProb = 1.0;
  if (ratio > 1.05) {
    acceptProb = Math.max(0.03, 1.0 - (ratio - 1.05) * 2.2);
  }

  const accepted = state.rng() < acceptProb;
  return {
    accepted,
    price,
    fairCap,
    warmFactor,
    synergy,
    tempC,
  };
}

export function closeMonthStatement(state) {
  const ms = state.monthStats;
  const totalRev = Math.round(ms.revBaths + ms.revHospitality + ms.revLodging + ms.revTips);
  const totalOpex = Math.round(ms.expUpkeep + ms.expWages + ms.expStock + ms.expThermal);
  const netOperating = totalRev - totalOpex;
  const avoidableDrag = Math.round(ms.walkoutsPrice + ms.walkoutsCold + ms.coldPenalties);

  const record = {
    month: ms.month,
    seasonName: ms.seasonName,
    revBaths: Math.round(ms.revBaths),
    revHospitality: Math.round(ms.revHospitality),
    revLodging: Math.round(ms.revLodging),
    revTips: Math.round(ms.revTips),
    expUpkeep: Math.round(ms.expUpkeep),
    expWages: Math.round(ms.expWages),
    expStock: Math.round(ms.expStock),
    expThermal: Math.round(ms.expThermal),
    expConstruction: Math.round(ms.expConstruction),
    totalRev,
    totalOpex,
    netProfit: netOperating,
    avoidableDrag,
    walkoutsPrice: Math.round(ms.walkoutsPrice),
    walkoutsCold: Math.round(ms.walkoutsCold),
    coldPenalties: Math.round(ms.coldPenalties),
    guestsServed: ms.guestsServed,
    guestsLost: ms.guestsLost,
    hadValveShortfall: ms.hadValveShortfall,
    overpricedCount: ms.overpricedCount,
  };

  state.history.push(record);
  state.month += 1;
  state.day = 1;
  state.monthStats = createEmptyMonthStats(state.month);
  return record;
}

export function diagnoseAvoidableLoss(history) {
  if (!history || history.length === 0) {
    return {
      hasAlert: false,
      month: 0,
      netLoss: 0,
      avoidableTotal: 0,
      headline: 'OPERATIONS NOMINAL',
      fixLine: 'Keep Valve Pumps ahead of winter expansion.',
    };
  }

  let worst = history[0];
  for (const r of history) {
    if (r.netProfit < worst.netProfit || (r.netProfit === worst.netProfit && r.avoidableDrag > worst.avoidableDrag)) {
      worst = r;
    }
  }

  const latest = history[history.length - 1];
  const turnedAround = worst.netProfit < 0 && latest.netProfit > 0 && latest.month > worst.month;

  const causes = [];
  if (worst.walkoutsCold + worst.coldPenalties > 120 || worst.hadValveShortfall) {
    causes.push(`<span style="white-space:nowrap">COLD -$${(worst.walkoutsCold + worst.coldPenalties).toLocaleString()}</span>`);
  }
  if (worst.walkoutsPrice > 120) {
    causes.push(`<span style="white-space:nowrap">WALKOUTS -$${worst.walkoutsPrice.toLocaleString()}</span>`);
  }
  if (causes.length === 0) {
    causes.push(`<span style="white-space:nowrap">MISSED -$${worst.avoidableDrag.toLocaleString()}</span>`);
  }

  return {
    hasAlert: worst.avoidableDrag > 150 || worst.netProfit < 0,
    month: worst.month,
    netLoss: worst.netProfit,
    avoidableTotal: worst.avoidableDrag,
    headline: `M${worst.month} BLIZZARD: ${causes.join(' · ')}`,
    fixLine: turnedAround
      ? `FIXED IN M${latest.month}: VALVE LV3 + FAIR PRICE → +$${latest.netProfit.toLocaleString()}`
      : 'BUILD VALVE PUMP + CUT EXCESSIVE BATH PRICES',
  };
}
