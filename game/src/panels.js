import { BUILDINGS, CHARTERS, GUEST_COHORTS, STAFF_ROLES } from './config.js';
import { diagnoseAvoidableLoss } from './economy.js';
import { getSeasonForMonth } from './state.js';

function rolePortraitSvg(roleId) {
  if (roleId === 'bathmaster') {
    return `<svg viewBox="0 0 36 36"><rect x="7" y="14" width="22" height="15" rx="4" fill="#0e1724"/><path d="M12 12c0-3 3-3 3-6M20 12c0-3 3-3 3-6" stroke="#0e1724" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="18" cy="21" r="4" fill="#2ec4b6"/></svg>`;
  }
  if (roleId === 'tea_artisan') {
    return `<svg viewBox="0 0 36 36"><path d="M8 16h20l-3 11H11z" fill="#0e1724"/><path d="M14 13c0-2 2-3 2-5M21 13c0-2 2-3 2-5" stroke="#0e1724" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="18" cy="21" r="3.5" fill="#f4d58d"/></svg>`;
  }
  if (roleId === 'head_chef') {
    return `<svg viewBox="0 0 36 36"><path d="M10 17c-2-5 2-10 8-10s10 5 8 10v10H10z" fill="#0e1724"/><rect x="12" y="21" width="12" height="3.5" fill="#e76f51"/></svg>`;
  }
  if (roleId === 'concierge') {
    return `<svg viewBox="0 0 36 36"><circle cx="14" cy="18" r="6" stroke="#0e1724" stroke-width="3" fill="none"/><path d="M20 18h10M26 18v5M30 18v5" stroke="#0e1724" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  return `<svg viewBox="0 0 36 36"><path d="M18 7c8 4 10 12 4 20-8-2-12-10-4-20z" fill="#0e1724"/><path d="M18 11v18" stroke="#3dd598" stroke-width="2.4" stroke-linecap="round"/></svg>`;
}

function renderTitleOverlay(state) {
  const shortPerks = {
    heritage: '+15% TIP GOODWILL',
    volcanic: 'HIGH CAPITAL START',
    alpine: '-15% BUILD COST',
  };
  const cards = Object.values(CHARTERS)
    .map((c) => {
      const active = state.charterId === c.id ? ' selected' : '';
      return `
        <button class="charter-box${active}" data-action="pick-charter" data-charter="${c.id}">
          <div class="charter-name">${c.name}</div>
          <div class="charter-cash">$${c.cash.toLocaleString()}</div>
          <div class="charter-perk">${shortPerks[c.id] || c.perk}</div>
        </button>
      `;
    })
    .join('');

  return `
    <div class="title-showcase">
      <div class="title-crest">
        <div class="title-eyebrow">GEOTHERMAL ONSEN TYCOON</div>
        <h1 class="title-h1">YUGEN TERRACE</h1>
        <p class="title-sub">3 Volcanic Terraces · Live Thermal Pipes · Alpine Gondola</p>
      </div>
      <div class="title-bottom-bar">
        <div class="charter-grid">${cards}</div>
        <button class="cta-hero" data-action="start-game">OPEN RESORT →</button>
      </div>
    </div>
  `;
}

function renderCrewAndPricingModal(state) {
  const shortBoost = {
    bathmaster: '+14°C THERMAL VALVE',
    tea_artisan: '+18% TEA & SHRINE',
    head_chef: '+20% IZAKAYA YIELD',
    concierge: '+15% RYOKAN & VIP',
    botanist: '-25% HERB BURN',
  };

  const staffHtml = state.staff
    .map((s) => {
      const role = STAFF_ROLES[s.roleId] || STAFF_ROLES.bathmaster;
      const stars = '★'.repeat(s.level) + '☆'.repeat(3 - s.level);
      const trainCost = s.level === 1 ? 140 : 220;
      const bld = state.buildings.find((b) => b.slotId === s.assignedSlotId);
      const postLabel = bld ? BUILDINGS[bld.typeId]?.name || 'Resort' : 'Roaming';
      return `
        <div class="staff-card">
          <div class="staff-avatar" style="background:${role.color}">${rolePortraitSvg(s.roleId)}</div>
          <div style="min-width:0">
            <div class="staff-name">${s.name}<span class="staff-wage">$${s.wage}/d · ${postLabel}</span></div>
            <div class="staff-role">${role.title.toUpperCase()} · ${shortBoost[s.roleId] || role.boost}</div>
          </div>
          <div class="staff-actions">
            <span class="big-stars">${stars}</span>
            ${
              s.level < 3
                ? `<button class="pill-action" data-action="train-staff" data-staff="${s.id}">TRAIN $${trainCost}</button>`
                : `<span class="modal-badge">MAX LV3</span>`
            }
          </div>
        </div>
      `;
    })
    .join('');

  const applicantsHtml = state.applicants
    .slice(0, 2)
    .map((a) => {
      const role = STAFF_ROLES[a.roleId] || STAFF_ROLES.bathmaster;
      return `
        <div class="hire-card">
          <div style="display:flex;align-items:center;gap:8px;min-width:0">
            <div class="staff-avatar" style="width:36px;height:36px;background:${role.color}">${rolePortraitSvg(a.roleId)}</div>
            <div style="min-width:0">
              <div class="staff-name" style="font-size:15px">${a.name}</div>
              <div class="staff-role" style="font-size:12px">${role.title.toUpperCase()} · $${a.wage}/d</div>
            </div>
          </div>
          <button class="pill-action" data-action="hire-applicant" data-applicant="${a.id}">HIRE $${a.hireFee}</button>
        </div>
      `;
    })
    .join('');

  const cohortScores = [
    { c: GUEST_COHORTS.vips, ink: '#92400e', fill: '#d97706', pct: Math.min(98, Math.round(state.reputation + 10)), avg: '$124' },
    { c: GUEST_COHORTS.couples, ink: '#c2410c', fill: '#ea580c', pct: Math.min(96, Math.round(state.reputation + 6)), avg: '$78' },
    { c: GUEST_COHORTS.critics, ink: '#0369a1', fill: '#0284c7', pct: Math.min(95, Math.round(state.thermal.pressurePct * 0.9)), avg: '$62' },
    { c: GUEST_COHORTS.hikers, ink: '#047857', fill: '#059669', pct: Math.min(97, Math.round(78 + state.buildings.length * 1.4)), avg: '$44' },
  ];

  const cohortHtml = cohortScores
    .map(
      (row) => `
      <div class="cohort-row">
        <div class="cohort-top">
          <span style="color:${row.ink}">${row.c.name}</span>
          <span>${row.pct}% HAPPY · ${row.avg} AVG</span>
        </div>
        <div class="cohort-track">
          <div class="cohort-fill" style="width:${row.pct}%;background:${row.fill}"></div>
        </div>
      </div>
    `,
    )
    .join('');

  const priceCats = ['hinoki_bath', 'matcha_pavilion', 'izakaya_hearth', 'bamboo_spa', 'herbal_glasshouse', 'ryokan_inn'];
  const priceHtml = priceCats
    .map((id) => {
      const def = BUILDINGS[id];
      const val = state.categoryPrices[id] ?? def.basePrice;
      return `
        <div class="price-tile">
          <div class="price-cat">${def.name.toUpperCase()}</div>
          <div class="price-val">$${val}</div>
          <div class="price-btns">
            <button data-action="price-step" data-cat="${id}" data-delta="-2">−</button>
            <button data-action="price-step" data-cat="${id}" data-delta="2">+</button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="modal-card">
      <div class="modal-head">
        <span class="modal-title">ARTISAN CREW, GUEST COHORTS & PRICING</span>
        <span class="modal-badge">THERMAL ${state.thermal.terraceTemp.mid}°C · REP ★ ${Math.round(state.reputation)}</span>
        <button class="close-btn" data-action="close-modal">RESUME [ESC]</button>
      </div>
      <div class="crew-grid">
        <div class="panel-block">
          <div class="block-heading">ACTIVE ARTISAN ROSTER (${state.staff.length}) & HIRING DOCK</div>
          <div class="staff-cards">${staffHtml || '<div class="staff-role">Hire specialists below to power thermal & hospitality yields.</div>'}</div>
          <div class="hire-row">${applicantsHtml}</div>
        </div>
        <div class="panel-block">
          <div class="block-heading">GUEST COHORT PULSE (LIVE DEMAND)</div>
          <div class="cohort-bars">${cohortHtml}</div>
          <div class="block-heading" style="margin-top:4px">CATEGORY TICKET PRICING</div>
          <div class="price-matrix">${priceHtml}</div>
        </div>
      </div>
    </div>
  `;
}

function buildSvgProfitChart(history) {
  const rows = history.length > 0 ? history.slice(-4) : [{ month: 1, netProfit: 0, avoidableDrag: 0 }];
  const maxAbs = Math.max(2000, ...rows.map((r) => Math.abs(r.netProfit)));
  const w = 600;
  const h = 210;
  const zeroY = 128;
  const scale = 86 / maxAbs;
  const stepX = w / Math.max(1, rows.length);

  const bars = rows
    .map((r, i) => {
      const cx = Math.round(stepX * (i + 0.5));
      const barW = 94;
      const barH = Math.max(14, Math.round(Math.abs(r.netProfit) * scale));
      const pos = r.netProfit >= 0;
      const y = pos ? zeroY - barH : zeroY;
      const fill = pos ? (i === rows.length - 1 ? '#059669' : '#0d9488') : '#dc2626';
      const label = `${pos ? '+' : '-'}$${Math.abs(r.netProfit).toLocaleString()}`;
      const labelY = pos ? y - 10 : y + barH + 22;

      return `
        <g>
          <rect x="${cx - barW / 2}" y="${y}" width="${barW}" height="${barH}" rx="8" fill="${fill}" />
          <text x="${cx}" y="${labelY}" text-anchor="middle" fill="${pos ? '#047857' : '#be123c'}" font-size="23" font-weight="900">${label}</text>
          <text x="${cx}" y="${h - 8}" text-anchor="middle" fill="#1e293b" font-size="18" font-weight="900">M${r.month}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:192px;background:#fffaf0;border-radius:12px;border:1.5px solid rgba(168,118,52,0.45)">
      <line x1="20" y1="${zeroY}" x2="${w - 20}" y2="${zeroY}" stroke="#475569" stroke-width="2" stroke-dasharray="6 4"/>
      ${bars}
    </svg>
  `;
}

function renderProfitLossModal(state) {
  const latest =
    state.history[state.history.length - 1] || {
      month: state.month,
      seasonName: getSeasonForMonth(state.month).name,
      revBaths: Math.round(state.monthStats.revBaths),
      revHospitality: Math.round(state.monthStats.revHospitality),
      revLodging: Math.round(state.monthStats.revLodging),
      revTips: Math.round(state.monthStats.revTips),
      expUpkeep: Math.round(state.monthStats.expUpkeep),
      expWages: Math.round(state.monthStats.expWages),
      expStock: Math.round(state.monthStats.expStock),
      expThermal: Math.round(state.monthStats.expThermal),
      totalRev: Math.round(
        state.monthStats.revBaths + state.monthStats.revHospitality + state.monthStats.revLodging + state.monthStats.revTips,
      ),
      totalOpex: Math.round(
        state.monthStats.expUpkeep + state.monthStats.expWages + state.monthStats.expStock + state.monthStats.expThermal,
      ),
      netProfit: Math.round(
        state.monthStats.revBaths +
          state.monthStats.revHospitality +
          state.monthStats.revLodging +
          state.monthStats.revTips -
          (state.monthStats.expUpkeep + state.monthStats.expWages + state.monthStats.expStock + state.monthStats.expThermal),
      ),
    };

  const diag = diagnoseAvoidableLoss(state.history);
  const nextSeason = getSeasonForMonth(state.month);
  const netPos = latest.netProfit >= 0;

  return `
    <div class="modal-card">
      <div class="modal-head">
        <span class="modal-title">MONTH ${latest.month} P&L STATEMENT · ${latest.seasonName}</span>
        <span class="modal-badge">TREASURY $${Math.round(state.cash).toLocaleString()}</span>
        <button class="close-btn" data-action="close-modal">CLOSE [ESC]</button>
      </div>

      <div class="kpi-strip-big">
        <div class="kpi-hero pos">
          <div class="kpi-label">MONTHLY REVENUE</div>
          <div class="kpi-number pos">+$${latest.totalRev.toLocaleString()}</div>
        </div>
        <div class="kpi-hero neg">
          <div class="kpi-label">OPERATING EXPENSES</div>
          <div class="kpi-number neg">-$${latest.totalOpex.toLocaleString()}</div>
        </div>
        <div class="kpi-hero ${netPos ? 'pos' : 'neg'}">
          <div class="kpi-label">NET OPERATING PROFIT</div>
          <div class="kpi-number ${netPos ? 'pos' : 'neg'}">${netPos ? '+' : '-'}$${Math.abs(latest.netProfit).toLocaleString()}</div>
        </div>
      </div>

      <div class="pnl-body">
        <div class="panel-block">
          <div class="block-heading">MULTI-MONTH P&L TRAJECTORY</div>
          ${buildSvgProfitChart(state.history)}
          <div class="avoidable-callout">
            <div class="avoidable-head">⚠ AVOIDABLE LOSS AUDIT: $${diag.avoidableTotal.toLocaleString()}</div>
            <div class="avoidable-big">${diag.headline}</div>
            <div class="avoidable-fix">✓ ${diag.fixLine}</div>
          </div>
        </div>

        <div class="panel-block" style="justify-content:space-between">
          <div>
            <div class="block-heading" style="margin-bottom:8px">ITEMIZED M${latest.month} LEDGER</div>
            <div class="breakdown-list">
              <div class="breakdown-row"><span>Baths & Wellness</span><span style="color:var(--emerald)">+$${latest.revBaths.toLocaleString()}</span></div>
              <div class="breakdown-row"><span>Tea, Dining & Tips</span><span style="color:var(--emerald)">+$${(latest.revHospitality + latest.revTips).toLocaleString()}</span></div>
              <div class="breakdown-row"><span>Ryokan Lodging</span><span style="color:var(--emerald)">+$${latest.revLodging.toLocaleString()}</span></div>
              <div class="breakdown-row"><span>Staff Wages & Crates</span><span style="color:var(--crimson)">-$${(latest.expWages + latest.expStock).toLocaleString()}</span></div>
              <div class="breakdown-row"><span>Upkeep & Valve Fuel</span><span style="color:var(--crimson)">-$${(latest.expUpkeep + latest.expThermal).toLocaleString()}</span></div>
            </div>
          </div>
          <div class="forecast-box">
            NEXT: <strong>${nextSeason.name}</strong> (+${Math.round((nextSeason.demandMult - 1) * 100)}% DEMAND)
          </div>
          <button class="next-month-btn" data-action="close-modal">START MONTH ${state.month} →</button>
        </div>
      </div>
    </div>
  `;
}

function renderBankruptModal(state) {
  return `
    <div class="title-card" style="width:min(680px,90vw)">
      <div class="title-eyebrow" style="border-color:var(--crimson);color:#ff8fa8">INSOLVENCY NOTICE</div>
      <h2 class="title-h1" style="font-size:48px;color:var(--crimson)">RESORT BANKRUPT</h2>
      <p class="title-sub">Cash fell to $${Math.round(state.cash).toLocaleString()} in Month ${state.month}. Rebalance thermal valves & pricing earlier.</p>
      <button class="cta-hero" data-action="restart-title">NEW RESORT CHARTER →</button>
    </div>
  `;
}

export function renderModal(state, overlayEl) {
  if (state.mode === 'title') {
    overlayEl.classList.remove('hidden');
    overlayEl.classList.add('title-mode');
    overlayEl.innerHTML = renderTitleOverlay(state);
    return;
  }
  overlayEl.classList.remove('title-mode');
  if (state.mode === 'bankrupt' || state.activeModal === 'bankrupt') {
    overlayEl.classList.remove('hidden');
    overlayEl.innerHTML = renderBankruptModal(state);
    return;
  }
  if (state.activeModal === 'crew') {
    overlayEl.classList.remove('hidden');
    overlayEl.innerHTML = renderCrewAndPricingModal(state);
    return;
  }
  if (state.activeModal === 'profit') {
    overlayEl.classList.remove('hidden');
    overlayEl.innerHTML = renderProfitLossModal(state);
    return;
  }
  overlayEl.classList.add('hidden');
  overlayEl.innerHTML = '';
}
