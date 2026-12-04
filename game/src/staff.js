import { STAFF_NAMES, STAFF_ROLES, STAFF_TRAITS, TERRACE_SLOTS } from './config.js';
import { pickOne } from './random.js';
import { appendLedgerEntry } from './state.js';

const ROLE_POSTS = {
  bathmaster: ['hinoki_bath', 'geyser_valve', 'bamboo_spa'],
  tea_artisan: ['matcha_pavilion', 'maple_shrine'],
  head_chef: ['izakaya_hearth'],
  concierge: ['ryokan_inn', 'gondola_depot'],
  botanist: ['herbal_glasshouse', 'bamboo_spa'],
};

export function refreshApplicants(state, count = 3) {
  const taken = new Set(state.staff.map((s) => s.name));
  const hiredRoles = new Set(state.staff.map((s) => s.roleId));
  const usedRoles = new Set();
  const roleKeys = Object.keys(STAFF_ROLES);
  state.applicants = [];

  for (let i = 0; i < count; i += 1) {
    const availableNames = STAFF_NAMES.filter((n) => !taken.has(n));
    const chosenName = availableNames.length > 0 ? pickOne(state.rng, availableNames) : `Artisan #${state.nextEntityId}`;
    taken.add(chosenName);

    const unhiredRoles = roleKeys.filter((r) => !usedRoles.has(r) && !hiredRoles.has(r));
    const openRoles = unhiredRoles.length > 0 ? unhiredRoles : roleKeys.filter((r) => !usedRoles.has(r));
    const rolePool = openRoles.length > 0 ? openRoles : roleKeys;
    const roleId = rolePool[(i + state.month) % rolePool.length];
    usedRoles.add(roleId);
    const role = STAFF_ROLES[roleId];
    const trait = pickOne(state.rng, STAFF_TRAITS);

    state.applicants.push({
      id: state.nextEntityId++,
      name: chosenName,
      roleId,
      trait,
      level: 1,
      hireFee: role.hireFee,
      wage: role.wage,
      assignedSlotId: null,
      x: 420 + i * 70,
      y: 440,
      walkPhase: i * 1.3,
    });
  }
}

export function hireApplicant(state, applicantId, silent = false) {
  const idx = state.applicants.findIndex((a) => a.id === applicantId);
  if (idx === -1) return null;
  const candidate = state.applicants[idx];
  if (state.cash < candidate.hireFee) return null;

  state.cash -= candidate.hireFee;
  state.dailyNet -= candidate.hireFee;
  state.monthStats.expWages += candidate.hireFee;

  const built = state.buildings;
  const busySlots = new Set(state.staff.map((s) => s.assignedSlotId));
  const preferredTypes = ROLE_POSTS[candidate.roleId] || [];
  const matchedFree = built.find((b) => preferredTypes.includes(b.typeId) && !busySlots.has(b.slotId));
  const matchedAny = built.find((b) => preferredTypes.includes(b.typeId));
  const freeAny = built.find((b) => !busySlots.has(b.slotId));
  const autoSlot =
    matchedFree?.slotId ??
    matchedAny?.slotId ??
    freeAny?.slotId ??
    (built.length > 0 ? built[state.staff.length % built.length].slotId : null);
  const hired = {
    ...candidate,
    assignedSlotId: autoSlot,
  };

  state.staff.push(hired);
  state.applicants.splice(idx, 1);
  if (!silent) {
    appendLedgerEntry(state, `Hired ${hired.name.split(' ')[0]}`, -hired.hireFee);
  }
  return hired;
}

export function trainStaffMember(state, staffId, silent = false) {
  const member = state.staff.find((s) => s.id === staffId);
  if (!member || member.level >= 3) return false;
  const cost = member.level === 1 ? 140 : 220;
  if (state.cash < cost) return false;

  state.cash -= cost;
  state.dailyNet -= cost;
  state.monthStats.expWages += cost;
  member.level += 1;
  member.wage += 6;
  if (!silent) {
    appendLedgerEntry(state, `Trained ${member.name.split(' ')[0]} Lv${member.level}`, -cost);
  }
  return true;
}

export function assignStaffToSlot(state, staffId, slotId) {
  const member = state.staff.find((s) => s.id === staffId);
  if (!member) return false;
  member.assignedSlotId = slotId;
  return true;
}

export function rebalanceStaffPost(state, building) {
  if (!building) return;
  if (state.staff.some((s) => s.assignedSlotId === building.slotId)) return;
  const mover = state.staff.find((s) => {
    const prefs = ROLE_POSTS[s.roleId] || [];
    if (!prefs.includes(building.typeId)) return false;
    const curBld = state.buildings.find((b) => b.slotId === s.assignedSlotId);
    return !curBld || !prefs.includes(curBld.typeId);
  });
  if (mover) {
    mover.assignedSlotId = building.slotId;
  }
}

export function computeStaffModifiers(state) {
  const mods = {
    heatBonus: 0,
    tempBonusC: 0,
    tipBonus: 0,
    diningBonus: 0,
    vipFlowBonus: 0,
    herbSave: 0,
    dailyWages: 0,
  };

  for (const s of state.staff) {
    mods.dailyWages += s.wage;
    const power = (1 + (s.level - 1) * 0.45) * (s.trait ? s.trait.mult : 1.0);
    if (s.roleId === 'bathmaster') {
      mods.heatBonus += 14 * power;
      mods.tempBonusC += 3.2 * power;
    } else if (s.roleId === 'tea_artisan') {
      mods.tipBonus += 0.16 * power;
    } else if (s.roleId === 'head_chef') {
      mods.diningBonus += 0.22 * power;
    } else if (s.roleId === 'concierge') {
      mods.vipFlowBonus += 0.18 * power;
    } else if (s.roleId === 'botanist') {
      mods.herbSave += 0.22 * power;
    }
  }
  return mods;
}

export function stepStaffActors(state, dt) {
  for (const s of state.staff) {
    s.walkPhase += dt * 2.2;
    if (s.assignedSlotId !== null) {
      const slot = TERRACE_SLOTS[s.assignedSlotId];
      if (slot) {
        s.slotId = slot.id;
      }
    }
  }
}
