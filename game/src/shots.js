import { TERRACE_SLOTS } from './config.js';
import { emitCoinArc, emitPopup, spawnGuestWave } from './customers.js';
import { restockInventory, takeEmergencyLoan } from './economy.js';
import { constructBuilding, startNewGame, stepSimulation, upgradeBuilding } from './simulation.js';
import { hireApplicant, trainStaffMember } from './staff.js';
import { getBuildingAtSlot } from './state.js';

function autoRestockIfNeeded(state) {
  if (state.stock.herbs < 38) restockInventory(state, 'herbs', true);
  if (state.stock.matcha < 38) restockInventory(state, 'matcha', true);
  if (state.stock.linens < 38) restockInventory(state, 'linens', true);
}

function advanceDaysReal(state, targetMonth, targetDay, perStepHook = null) {
  let guard = 0;
  while ((state.month < targetMonth || (state.month === targetMonth && state.day < targetDay)) && guard < 1200) {
    guard += 1;
    stepSimulation(state, 0.25, { openProfitModal: false });
    autoRestockIfNeeded(state);
    if (state.cash < 200 && state.loanTaken < 2) {
      takeEmergencyLoan(state);
    }
    if (perStepHook) perStepHook(state);
    if (state.mode !== 'play') break;
  }
}

export function buildShotState(shotName = 'gameplay', seed = 11) {
  const state = startNewGame('heritage', seed);

  if (shotName === 'title') {
    state.cash = 4200;
    constructBuilding(state, 10, 'gondola_depot', true);
    constructBuilding(state, 6, 'matcha_pavilion', true);
    constructBuilding(state, 9, 'ryokan_inn', true);
    constructBuilding(state, 2, 'geyser_valve', true);
    constructBuilding(state, 8, 'maple_shrine', true);
    upgradeBuilding(state, 9, true);
    upgradeBuilding(state, 9, true);
    upgradeBuilding(state, 2, true);
    state.gondolaPhase = 0.25;
    spawnGuestWave(state, 5);
    for (let i = 0; i < 6; i += 1) stepSimulation(state, 0.25, { openProfitModal: false });
    state.mode = 'title';
    state.activeModal = null;
    return state;
  }

  // Month 1 (Spring): healthy profit foundation (~$1,600-$2,400 net)
  constructBuilding(state, 13, 'izakaya_hearth', true);
  constructBuilding(state, 12, 'hinoki_bath', true);
  if (state.applicants[0]) hireApplicant(state, state.applicants[0].id, true);
  if (state.applicants[0]) hireApplicant(state, state.applicants[0].id, true);
  advanceDaysReal(state, 2, 1);

  // Month 2 (Winter Blizzard): expand baths without Valve Pump & raise prices greedily -> avoidable M2 loss!
  state.valveMode = 'eco';
  constructBuilding(state, 8, 'bamboo_spa', true);
  constructBuilding(state, 9, 'ryokan_inn', true);
  state.categoryPrices.hinoki_bath = 54;
  state.categoryPrices.matcha_pavilion = 44;
  state.categoryPrices.izakaya_hearth = 66;
  state.categoryPrices.bamboo_spa = 84;
  state.categoryPrices.ryokan_inn = 145;
  advanceDaysReal(state, 3, 1);

  // Month 3 (Sakura Turnaround): fix prices + build Valve Pump immediately, then add synergy landmarks as cash rolls in
  state.valveMode = 'balanced';
  state.categoryPrices.hinoki_bath = 28;
  state.categoryPrices.matcha_pavilion = 24;
  state.categoryPrices.izakaya_hearth = 36;
  state.categoryPrices.bamboo_spa = 48;
  state.categoryPrices.herbal_glasshouse = 32;
  state.categoryPrices.gondola_depot = 22;
  state.categoryPrices.maple_shrine = 28;
  state.categoryPrices.ryokan_inn = 84;

  const m3BuildOrder = [
    { slot: 2, type: 'geyser_valve', minCash: 380 },
    { slot: 2, upgradeTo: 2, minCash: 340 },
    { slot: 2, upgradeTo: 3, minCash: 520 },
    { slot: 0, type: 'herbal_glasshouse', minCash: 500 },
    { slot: 10, type: 'gondola_depot', minCash: 520 },
    { slot: 6, type: 'maple_shrine', minCash: 580 },
    { slot: 5, upgradeTo: 2, minCash: 360 },
    { slot: 9, upgradeTo: 2, minCash: 680 },
  ];

  advanceDaysReal(state, 4, 1, (s) => {
    for (const step of m3BuildOrder) {
      if (step.type && !getBuildingAtSlot(s, step.slot) && s.cash >= step.minCash) {
        constructBuilding(s, step.slot, step.type, true);
      } else if (step.upgradeTo) {
        const b = getBuildingAtSlot(s, step.slot);
        if (b && b.level < step.upgradeTo && s.cash >= step.minCash) {
          upgradeBuilding(s, step.slot, true);
        }
      }
    }
    if (s.staff.length < 5 && s.applicants[0] && s.cash >= 340) {
      hireApplicant(s, s.applicants[0].id, true);
    }
  });

  for (const m of state.staff.slice(0, 3)) {
    trainStaffMember(state, m.id, true);
  }

  if (shotName === 'profit') {
    state.activeModal = 'profit';
    return state;
  }

  // Month 4 (Autumn Maple): upgrade landmark & spread distinct building silhouettes across 10/15 plots (5 open +BUILD)
  advanceDaysReal(state, 4, 6, (s) => {
    if (!getBuildingAtSlot(s, 1) && s.cash >= 320) constructBuilding(s, 1, 'bamboo_spa', true);
    const ryokan = getBuildingAtSlot(s, 9);
    if (ryokan && ryokan.level < 3 && s.cash >= 850) upgradeBuilding(s, 9, true);
    const shrine = getBuildingAtSlot(s, 6);
    if (shrine && shrine.level < 2 && s.cash >= 520) upgradeBuilding(s, 6, true);
    const tea = getBuildingAtSlot(s, 11);
    if (tea && tea.level < 2 && s.cash >= 300) upgradeBuilding(s, 11, true);
    const depot = getBuildingAtSlot(s, 10);
    if (depot && depot.typeId === 'gondola_depot' && depot.level < 2 && s.cash >= 480) upgradeBuilding(s, 10, true);
  });

  state.reputation = Math.max(state.reputation, 86);
  state.cash = Math.min(state.cash, 6480);

  if (shotName === 'crew') {
    state.activeModal = 'crew';
    return state;
  }

  // Stage lively balanced motion with dramatic airborne gold coins and non-overlapping popups
  state.gondolaPhase = 0.28;
  spawnGuestWave(state, 5);
  for (let i = 0; i < 6; i += 1) {
    stepSimulation(state, 0.25, { openProfitModal: false });
  }
  const bridgeStrollers = [
    { cohortId: 'vips', col: 4.58, row: 5.28, elev: 0.22, targetSlotId: 14, bounce: 0.7 },
    { cohortId: 'couples', col: 3.80, row: 4.05, elev: 0.50, targetSlotId: 9, bounce: 1.9 },
    { cohortId: 'hikers', col: 5.05, row: 3.62, elev: 0, targetSlotId: 12, bounce: 2.6 },
    { cohortId: 'critics', col: 3.92, row: 2.38, elev: 1, targetSlotId: 6, bounce: 1.1 },
    { cohortId: 'couples', col: 2.30, row: 2.35, elev: 1.50, targetSlotId: 2, bounce: 3.2 },
  ];
  for (const w of bridgeStrollers) {
    const tSlot = TERRACE_SLOTS[w.targetSlotId] || { col: w.col, row: w.row, elev: w.elev };
    state.guests.push({
      id: state.nextEntityId++,
      cohortId: w.cohortId,
      col: w.col,
      row: w.row,
      elev: w.elev,
      targetSlotId: w.targetSlotId,
      targetCol: tSlot.col,
      targetRow: tSlot.row,
      targetElev: tSlot.elev,
      visitsLeft: 0,
      dwellTimer: 0,
      serving: false,
      bounce: w.bounce,
      queueIndex: 0,
    });
  }
  state.coinArcs = [
    { id: 9101, col: 2.5, row: 0.5, elev: 2, t: 0.45, duration: 0.95, driftX: 46, peakY: 66, isVip: true },
    { id: 9102, col: 3.3, row: 3.4, elev: 1, t: 0.65, duration: 0.95, driftX: 74, peakY: 122, isVip: true },
    { id: 9103, col: 3.3, row: 1.9, elev: 1, t: 0.35, duration: 0.95, driftX: -52, peakY: 82, isVip: false },
    { id: 9104, col: 4.3, row: 4.2, elev: 0, t: 0.38, duration: 0.95, driftX: 52, peakY: 82, isVip: false },
    { id: 9105, col: 1.1, row: 4.3, elev: 1, t: 0.46, duration: 0.95, driftX: -54, peakY: 84, isVip: false },
  ];
  state.popups = [];
  emitPopup(state, 9, '+$128 VIP!', 'vip');
  emitPopup(state, 12, '+$74 TIP!', 'pos');
  emitPopup(state, 13, '+$56', 'pos');
  return state;
}
