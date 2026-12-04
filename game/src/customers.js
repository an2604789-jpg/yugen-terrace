import { BUILDINGS, GUEST_COHORTS, TERRACE_SLOTS } from './config.js';
import { evaluatePriceTolerance } from './economy.js';
import { pickOne, pickWeighted, randRange } from './random.js';
import { computeStaffModifiers } from './staff.js';
import { appendLedgerEntry, countBuiltByType, getSeasonForMonth } from './state.js';

export function pickGuestCohort(state) {
  const season = getSeasonForMonth(state.month);
  const shrines = countBuiltByType(state, 'maple_shrine');
  const mods = computeStaffModifiers(state);
  const vipWeight = Math.min(0.45, season.vipShare + shrines * 0.06 + mods.vipFlowBonus * 0.25);

  const entries = [
    { item: GUEST_COHORTS.vips, weight: vipWeight },
    { item: GUEST_COHORTS.couples, weight: 0.32 },
    { item: GUEST_COHORTS.critics, weight: 0.22 },
    { item: GUEST_COHORTS.hikers, weight: Math.max(0.18, 0.48 - vipWeight) },
  ];
  return pickWeighted(state.rng, entries, (e) => e.weight).item;
}

export function spawnGuestWave(state, maxCount = 3) {
  const activeBuilt = state.buildings.filter((b) => BUILDINGS[b.typeId]?.basePrice > 0);
  if (activeBuilt.length === 0) return;

  for (let i = 0; i < maxCount; i += 1) {
    if (state.guests.length >= 26) break;
    const cohort = pickGuestCohort(state);
    const firstBld = pickWeighted(state.rng, activeBuilt, (b) => {
      const slot = TERRACE_SLOTS[b.slotId];
      const tierBias = slot?.elev === 0 ? 1.55 : slot?.elev === 1 ? 1.15 : 0.9;
      return tierBias * (cohort.favorites.includes(b.typeId) ? 2.6 : 1.0);
    });
    const slot = TERRACE_SLOTS[firstBld.slotId];
    if (!slot) continue;

    state.guests.push({
      id: state.nextEntityId++,
      cohortId: cohort.id,
      col: 2.35 + (state.rng() - 0.5) * 0.5,
      row: 5.55 + (state.rng() - 0.5) * 0.4,
      elev: 0,
      targetSlotId: firstBld.slotId,
      targetCol: slot.col + (state.rng() - 0.5) * 0.24,
      targetRow: slot.row + (state.rng() - 0.5) * 0.24,
      targetElev: slot.elev,
      visitsLeft: 1,
      dwellTimer: 0,
      serving: false,
      bounce: state.rng() * Math.PI * 2,
      queueIndex: i,
    });
  }
}

export function emitCoinArc(state, slotId, amount, isVip) {
  const slot = TERRACE_SLOTS[slotId];
  if (!slot) return;
  const count = amount >= 95 ? 2 : 1;
  for (let i = 0; i < count; i += 1) {
    const side = (state.nextEntityId + i) % 2 === 0 ? 1 : -1;
    state.coinArcs.push({
      id: state.nextEntityId++,
      col: slot.col + side * 0.16,
      row: slot.row,
      elev: slot.elev,
      t: -i * 0.18,
      duration: 0.95,
      driftX: side * randRange(state.rng, 32, 58),
      peakY: randRange(state.rng, 72, 108),
      isVip,
    });
  }
  if (state.coinArcs.length > 10) {
    state.coinArcs.splice(0, state.coinArcs.length - 10);
  }
}

export function emitPopup(state, slotId, text, tone = 'pos') {
  const slot = TERRACE_SLOTS[slotId];
  if (!slot) return;
  const recentSameOrNeighbor = state.popups.find((p) => {
    const ps = TERRACE_SLOTS[p.slotId];
    if (!ps) return false;
    return p.age < 0.7 && Math.hypot(ps.col - slot.col, ps.row - slot.row) < 1.85;
  });
  if (recentSameOrNeighbor) return;

  state.popups.push({
    id: state.nextEntityId++,
    slotId,
    col: slot.col,
    row: slot.row,
    elev: slot.elev,
    text,
    tone,
    age: 0,
    ttl: 1.45,
  });
  if (state.popups.length > 5) {
    state.popups.shift();
  }
}

export function resolveGuestTransaction(state, guest, building, audioHook = null) {
  const def = BUILDINGS[building.typeId];
  const cohort = GUEST_COHORTS[guest.cohortId] || GUEST_COHORTS.hikers;
  if (!def || def.basePrice <= 0) return;

  const mods = computeStaffModifiers(state);
  const season = getSeasonForMonth(state.month);
  const evalRes = evaluatePriceTolerance(state, building, cohort);

  if (!evalRes.accepted) {
    state.monthStats.guestsLost += 1;
    state.monthStats.walkoutsPrice += evalRes.price;
    state.monthStats.overpricedCount += 1;
    state.reputation = Math.max(12, state.reputation - 0.55);
    emitPopup(state, building.slotId, 'PRICE HIGH!', 'neg');
    return;
  }

  const outOfStock =
    (def.stockUse.herbs > 0 && state.stock.herbs <= 2) ||
    (def.stockUse.matcha > 0 && state.stock.matcha <= 2) ||
    (def.stockUse.linens > 0 && state.stock.linens <= 2);

  if (outOfStock) {
    state.monthStats.guestsLost += 1;
    state.monthStats.walkoutsPrice += evalRes.price * 0.6;
    state.reputation = Math.max(12, state.reputation - 0.5);
    emitPopup(state, building.slotId, 'NO STOCK!', 'neg');
    return;
  }

  if (def.needsWarmth && evalRes.tempC < 38) {
    state.monthStats.hadValveShortfall = true;
    state.monthStats.walkoutsCold += evalRes.price;
    state.monthStats.coldPenalties += 18;
    state.monthStats.guestsLost += 1;
    state.cash -= 18;
    state.dailyNet -= 18;
    state.monthStats.expUpkeep += 18;
    state.reputation = Math.max(10, state.reputation - 1.2);
    emitPopup(state, building.slotId, 'COLD BATH!', 'cold');
    return;
  }

  const assignedBonus = state.staff.some((s) => s.assignedSlotId === building.slotId) ? 1.14 : 1.0;
  const chefMult = building.typeId === 'izakaya_hearth' ? 1 + mods.diningBonus : 1.0;
  const tierMult = 1 + (building.level - 1) * 0.34;
  const favMult = cohort.favorites.includes(building.typeId) ? 1.16 : 1.0;
  const gross = Math.round(evalRes.price * tierMult * evalRes.synergy * favMult * assignedBonus * chefMult);

  const tipRate = Math.max(0, season.tipBonus + state.charter.tipBonus + mods.tipBonus);
  const tip = Math.round(gross * tipRate * 0.35);
  const totalEarned = gross + tip;

  state.cash += totalEarned;
  state.dailyNet += totalEarned;
  state.monthStats.guestsServed += 1;

  if (building.typeId === 'hinoki_bath' || building.typeId === 'bamboo_spa') {
    state.monthStats.revBaths += gross;
  } else if (building.typeId === 'ryokan_inn') {
    state.monthStats.revLodging += gross;
  } else {
    state.monthStats.revHospitality += gross;
  }
  state.monthStats.revTips += tip;

  const herbSave = Math.max(0.45, 1 - mods.herbSave);
  const glasshouseBonus = countBuiltByType(state, 'herbal_glasshouse') > 0 ? 0.78 : 1.0;
  state.stock.herbs = Math.max(0, Math.min(120, state.stock.herbs - def.stockUse.herbs * 0.42 * herbSave * glasshouseBonus));
  state.stock.matcha = Math.max(0, state.stock.matcha - Math.max(0, def.stockUse.matcha) * 0.42);
  state.stock.linens = Math.max(0, state.stock.linens - Math.max(0, def.stockUse.linens) * 0.38);

  state.reputation = Math.min(99, state.reputation + def.repGain * 0.42);

  emitCoinArc(state, building.slotId, totalEarned, cohort.id === 'vips');
  const tag = cohort.id === 'vips' ? ' VIP!' : tip >= 12 ? ' TIP!' : '';
  emitPopup(state, building.slotId, `+$${totalEarned}${tag}`, cohort.id === 'vips' ? 'vip' : 'pos');
  const ledgerLabel = `${def.name} (${cohort.id.toUpperCase()})`;
  if (state.nextEntityId % 3 === 0 && state.ledger[0]?.label !== ledgerLabel) {
    appendLedgerEntry(state, ledgerLabel, totalEarned);
  }
  if (audioHook) audioHook('coin');
}

export function stepGuests(state, dt, audioHook = null) {
  for (let i = state.guests.length - 1; i >= 0; i -= 1) {
    const g = state.guests[i];
    g.bounce += dt * 7.2;

    if (g.serving) {
      g.dwellTimer -= dt;
      if (g.dwellTimer <= 0) {
        g.serving = false;
        const nextPools = state.buildings.filter((b) => BUILDINGS[b.typeId]?.basePrice > 0 && b.slotId !== g.targetSlotId);
        if (g.visitsLeft > 0 && nextPools.length > 0) {
          g.visitsLeft -= 1;
          const cohort = GUEST_COHORTS[g.cohortId] || GUEST_COHORTS.hikers;
          const pick = pickOne(state.rng, nextPools);
          const nextSlot = TERRACE_SLOTS[pick.slotId];
          g.targetSlotId = pick.slotId;
          g.targetCol = nextSlot.col + (state.rng() - 0.5) * 0.25;
          g.targetRow = nextSlot.row + (state.rng() - 0.5) * 0.25;
          g.targetElev = nextSlot.elev;
          if (!cohort) continue;
        } else {
          state.guests.splice(i, 1);
          continue;
        }
      }
      continue;
    }

    const dx = g.targetCol - g.col;
    const dy = g.targetRow - g.row;
    const dist = Math.hypot(dx, dy);
    const speed = 1.45;
    const step = speed * dt;
    if (dist <= Math.max(0.14, step)) {
      g.col = g.targetCol;
      g.row = g.targetRow;
      g.elev = g.targetElev;
      g.serving = true;
      g.dwellTimer = 2.6;
      const bld = state.buildings.find((b) => b.slotId === g.targetSlotId);
      if (bld) {
        resolveGuestTransaction(state, g, bld, audioHook);
      }
    } else {
      g.col += (dx / dist) * speed * dt;
      g.row += (dy / dist) * speed * dt;
      g.elev += (g.targetElev - g.elev) * Math.min(1, dt * 4.5);
    }
  }
}
