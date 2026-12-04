import { BUILDING_ORDER, BUILDINGS, STOCK_CATALOG, TERRACE_SLOTS } from './config.js';
import { getBuildingAtSlot, getSeasonForMonth } from './state.js';
import { getSlotTemperatureC } from './thermal.js';

function buildingIconSvg(typeId) {
  const c = BUILDINGS[typeId]?.accent || '#f4d58d';
  const b = BUILDINGS[typeId]?.color || '#e76f51';
  if (typeId === 'hinoki_bath') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><polygon points="6,16 16,6 26,16" fill="${b}"/><ellipse cx="16" cy="23" rx="11" ry="5" fill="${c}"/><path d="M12 15c0-3 3-3 3-6M18 15c0-3 3-3 3-6" stroke="#fff" stroke-width="1.6" fill="none"/></svg>`;
  }
  if (typeId === 'matcha_pavilion') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><polygon points="4,15 16,5 28,15" fill="${b}"/><polygon points="8,10 16,3 24,10" fill="${c}"/><rect x="10" y="15" width="12" height="11" fill="#e9d8b4"/></svg>`;
  }
  if (typeId === 'izakaya_hearth') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><rect x="6" y="13" width="20" height="14" fill="${b}"/><polygon points="4,13 16,5 28,13" fill="#6d232c"/><rect x="11" y="17" width="10" height="7" fill="${c}"/></svg>`;
  }
  if (typeId === 'geyser_valve') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><rect x="8" y="12" width="16" height="15" rx="3" fill="${b}"/><circle cx="16" cy="19" r="5" stroke="#101826" stroke-width="2" fill="${c}"/><rect x="21" y="5" width="4" height="10" fill="#f4d58d"/></svg>`;
  }
  if (typeId === 'bamboo_spa') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><path d="M7 27V7M11 27V9" stroke="${b}" stroke-width="2.5"/><polygon points="12,15 21,8 29,15" fill="${b}"/><rect x="14" y="15" width="12" height="11" fill="#396344"/></svg>`;
  }
  if (typeId === 'herbal_glasshouse') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><path d="M6 26V14L16 6l10 8v12z" fill="rgba(149,213,178,0.45)" stroke="${c}" stroke-width="2"/><circle cx="13" cy="20" r="3" fill="#f3a738"/><circle cx="20" cy="18" r="2.5" fill="#f3a738"/></svg>`;
  }
  if (typeId === 'gondola_depot') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><line x1="2" y1="20" x2="30" y2="8" stroke="#9bb2c9" stroke-width="2"/><rect x="10" y="14" width="13" height="10" rx="2" fill="${b}"/><rect x="13" y="16" width="7" height="5" fill="${c}"/></svg>`;
  }
  if (typeId === 'maple_shrine') {
    return `<svg class="build-icon" viewBox="0 0 32 32"><rect x="6" y="8" width="20" height="3.5" fill="${b}"/><rect x="9" y="11" width="3" height="16" fill="${b}"/><rect x="20" y="11" width="3" height="16" fill="${b}"/><circle cx="23" cy="12" r="5" fill="${c}"/></svg>`;
  }
  return `<svg class="build-icon" viewBox="0 0 32 32"><polygon points="6,11 16,4 26,11" fill="#3d5878"/><rect x="8" y="11" width="16" height="6" fill="#8c5e3f"/><polygon points="4,18 16,12 28,18" fill="#2b3e56"/><rect x="6" y="18" width="20" height="9" fill="#6c4830"/><rect x="11" y="20" width="4" height="4" fill="${b}"/></svg>`;
}

export function renderHud(state, els) {
  const isTitle = state.mode === 'title';
  els.topStrip.classList.toggle('hidden', isTitle);
  els.liveLedger.classList.toggle('hidden', isTitle);
  els.buildDock.classList.toggle('hidden', isTitle);
  if (isTitle) {
    els.slotInspector.classList.add('hidden');
    return;
  }

  const season = getSeasonForMonth(state.month);
  const cashClass = state.cash < 0 ? 'cash-val neg' : 'cash-val';
  const netSign = state.dailyNet >= 0 ? '+' : '-';
  const netText = `${netSign}$${Math.abs(Math.round(state.dailyNet)).toLocaleString()}/d`;
  const tempMid = state.thermal.terraceTemp.mid;
  const thermalCls =
    state.thermal.status === 'COLD' ? 'thermal-btn cold' : state.thermal.status === 'STRAINED' ? 'thermal-btn strained' : 'thermal-btn';

  const stockHtml = Object.entries(STOCK_CATALOG)
    .map(([key, spec]) => {
      const val = Math.round(state.stock[key]);
      const pct = Math.max(0, Math.min(100, Math.round((val / spec.max) * 100)));
      const lowCls = pct < 26 ? ' low' : '';
      return `
        <button class="stock-btn${lowCls}" data-action="restock" data-stock="${key}" title="Restock ${spec.label} ($${spec.crateCost}) [${spec.hotkey}]">
          <div class="stock-top"><span>${spec.label}</span><span>${pct}%</span></div>
          <div class="stock-bar"><div class="stock-fill${lowCls}" style="width:${pct}%"></div></div>
          <div class="stock-cost">+$${spec.crateCost} [${spec.hotkey}]</div>
        </button>`;
    })
    .join('');

  els.topStrip.innerHTML = `
    <div class="strip-group">
      <div class="brand-pill">
        <div class="brand-badge">湯</div>
        <div>
          <div class="brand-name">YUGEN TERRACE</div>
          <div class="brand-sub">${state.charter.name}</div>
        </div>
      </div>
      <div class="kpi-pill cash-pill">
        <span class="${cashClass}">$${Math.round(state.cash).toLocaleString()}</span>
        <span class="cash-rate">${netText}</span>
      </div>
      <div class="kpi-pill date-pill">
        <span>M${state.month} D${state.day}</span>
        <span class="season-tag${season.isCold ? ' cold' : ''}">${season.short}</span>
      </div>
    </div>
    <div class="strip-group">
      ${stockHtml}
      <button class="${thermalCls}" data-action="cycle-valve" title="Cycle Thermal Valve Mode (ECO / BALANCED / SURGE) [V]">
        <span class="thermal-dot"></span>
        <span>${tempMid}°C · ${state.valveMode.toUpperCase()}</span>
      </button>
      <div class="kpi-pill rep-pill">★ ${Math.round(state.reputation)}</div>
    </div>
    <div class="strip-group">
      <button class="ctrl-btn${state.paused ? ' active' : ''}" data-action="toggle-pause">||</button>
      <button class="ctrl-btn${!state.paused && state.speed === 1 ? ' active' : ''}" data-action="speed" data-speed="1">1x</button>
      <button class="ctrl-btn${!state.paused && state.speed === 2 ? ' active' : ''}" data-action="speed" data-speed="2">2x</button>
      <button class="ctrl-btn${!state.paused && state.speed === 4 ? ' active' : ''}" data-action="speed" data-speed="4">4x</button>
      <button class="ctrl-btn primary" data-action="open-modal" data-modal="crew">Crew [C]</button>
      <button class="ctrl-btn" data-action="open-modal" data-modal="profit">P&L [P]</button>
      <button class="ctrl-btn" data-action="toggle-mute">${state.muted ? 'Mute' : 'SFX'}</button>
    </div>
  `;

  // Compact Live Ledger
  const ledgerRows =
    state.ledger.length > 0
      ? state.ledger
          .map((row) => {
            const cls = row.amount > 0 ? 'pos' : row.amount < 0 ? 'neg' : '';
            const amt =
              row.amount === 0
                ? 'VALVE'
                : `${row.amount > 0 ? '+' : '-'}$${Math.abs(Math.round(row.amount)).toLocaleString()}`;
            return `<div class="ledger-row"><span class="ledger-label">${row.label}</span><span class="ledger-amt ${cls}">${amt}</span></div>`;
          })
          .join('')
      : `<div class="ledger-row"><span class="ledger-label">Gondola arriving...</span><span class="ledger-amt">READY</span></div>`;

  els.liveLedger.innerHTML = `
    <div class="ledger-head">
      <span class="ledger-title">LIVE LEDGER</span>
      <span class="ledger-sub">${state.buildings.length}/15 PLOTS</span>
    </div>
    <div class="ledger-list">${ledgerRows}</div>
    <div class="ledger-foot">
      <span>Staff ${state.staff.length} · Thermal ${state.thermal.status}</span>
      <button class="loan-btn" data-action="loan" ${state.loanTaken >= 2 ? 'disabled' : ''}>+$500 Loan</button>
    </div>
  `;

  // Bottom 9-card Build Dock
  els.buildDock.innerHTML = BUILDING_ORDER.map((id, i) => {
    const def = BUILDINGS[id];
    const cost = Math.round(def.cost * (1 - state.charter.buildDiscount));
    const sel = state.selectedTool === id ? ' selected' : '';
    const poor = state.cash < cost ? ' unaffordable' : '';
    return `
      <button class="build-card${sel}${poor}" data-action="select-tool" data-tool="${id}">
        <div class="build-card-top">
          <span class="build-key">${i + 1}</span>
          ${buildingIconSvg(id)}
          <span class="build-cost">$${cost}</span>
        </div>
        <div class="build-name">${def.name}</div>
        <div class="build-tag">${def.tag}</div>
      </button>
    `;
  }).join('');

  // Floating Slot Inspector if a built plot is selected
  const bld = state.selectedSlotId !== null ? getBuildingAtSlot(state, state.selectedSlotId) : null;
  if (!bld || state.activeModal) {
    els.slotInspector.classList.add('hidden');
  } else {
    const def = BUILDINGS[bld.typeId];
    const slot = TERRACE_SLOTS[bld.slotId];
    const temp = getSlotTemperatureC(state, bld.slotId);
    const upCost = Math.round(def.cost * (bld.level === 1 ? 0.85 : 1.35) * (1 - state.charter.buildDiscount));
    const curPrice = state.categoryPrices[bld.typeId] ?? 0;
    const assigned = state.staff.find((s) => s.assignedSlotId === bld.slotId);

    els.slotInspector.classList.remove('hidden');
    els.slotInspector.innerHTML = `
      <div class="insp-head">
        <span class="insp-title">${def.name} · Lv${bld.level}</span>
        <button class="insp-close" data-action="close-inspector">×</button>
      </div>
      <div class="insp-meta">${slot.tier.toUpperCase()} CLIFF · ${slot.bonusLabel}</div>
      <div class="insp-stats">
        <div class="insp-stat"><span>Water Temp</span><strong>${temp}°C</strong></div>
        <div class="insp-stat"><span>Ticket Price</span><strong>${def.basePrice > 0 ? `$${curPrice}` : 'INFRA'}</strong></div>
        <div class="insp-stat"><span>Daily Upkeep</span><strong>$${Math.round(def.upkeep * (1 + (bld.level - 1) * 0.25))}</strong></div>
        <div class="insp-stat"><span>Assigned</span><strong>${assigned ? assigned.name.split(' ')[0] : 'Unassigned'}</strong></div>
      </div>
      <div class="insp-actions">
        ${
          bld.level < 3
            ? `<button class="insp-btn upgrade" data-action="upgrade-slot" data-slot="${bld.slotId}">Upgrade Lv${bld.level + 1} ($${upCost})</button>`
            : `<div class="insp-stat" style="text-align:center"><strong>MAX TIER LANDMARK</strong></div>`
        }
        ${
          def.basePrice > 0
            ? `<div class="insp-row">
                <button class="insp-btn" data-action="price-step" data-cat="${bld.typeId}" data-delta="-2">Price -$2</button>
                <button class="insp-btn" data-action="price-step" data-cat="${bld.typeId}" data-delta="2">Price +$2</button>
              </div>`
            : ''
        }
        <button class="insp-btn danger" data-action="demolish-slot" data-slot="${bld.slotId}">Clear Plot (+$${Math.round(def.cost * 0.45)})</button>
      </div>
    `;
  }
}
