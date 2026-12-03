import { GUEST_COHORTS, STAFF_ROLES, TERRACE_SLOTS } from './config.js';
import { isoToScreen, sortDepth } from './iso-math.js';

function drawPersonSprite(ctx, x, y, options) {
  const { coat, headColor, hat, isVip, badge } = options;
  ctx.save();

  // VIP golden aura ring on ground
  if (isVip) {
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Contact shadow
  ctx.fillStyle = 'rgba(5, 10, 18, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Robe / coat body
  ctx.fillStyle = coat;
  ctx.strokeStyle = '#0e1622';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x - 5.5, y);
  ctx.lineTo(x + 5.5, y);
  ctx.lineTo(x + 3.8, y - 12);
  ctx.lineTo(x - 3.8, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = headColor;
  ctx.beginPath();
  ctx.arc(x, y - 15.5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Distinct silhouette props per guest archetype & staff
  if (hat === 'crown') {
    // VIP golden silk parasol overhead + bright sash
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x + 4, y - 22, 8.5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 22);
    ctx.lineTo(x + 4, y - 9);
    ctx.stroke();
  } else if (hat === 'kimono') {
    // Couple glowing warm amber paper lantern
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 3, y - 8, 6, 2.5);
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.arc(x + 6, y - 10, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (hat === 'beanie') {
    // Mountain hiker tan backpack & orange knit cap
    ctx.fillStyle = '#c89f68';
    ctx.fillRect(x - 7.5, y - 11, 3.5, 8);
    ctx.fillStyle = '#e76f51';
    ctx.fillRect(x - 3.8, y - 20, 7.6, 3.2);
  } else if (hat === 'staff') {
    // Artisan crisp white apron & role headband + held lantern
    ctx.fillStyle = '#f8f3e8';
    ctx.fillRect(x - 3, y - 10, 6, 9);
    ctx.fillStyle = badge || '#2ec4b6';
    ctx.beginPath();
    ctx.roundRect(x - 5.2, y - 21.5, 10.4, 3.8, 1.5);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGuestsAndStaff(ctx, state) {
  const drawables = [];

  for (const g of state.guests) {
    const cohort = GUEST_COHORTS[g.cohortId] || GUEST_COHORTS.hikers;
    const p = isoToScreen(g.col, g.row, g.elev);
    const hop = Math.abs(Math.sin(g.bounce)) * 2.5;
    drawables.push({
      depth: sortDepth(g.col, g.row, g.elev) + 0.01,
      draw: () =>
        drawPersonSprite(ctx, p.x, p.y - hop, {
          coat: cohort.coat,
          headColor: '#f5d0b5',
          hat: cohort.hat,
          isVip: cohort.id === 'vips',
        }),
    });
  }

  for (let idx = 0; idx < state.staff.length; idx += 1) {
    const s = state.staff[idx];
    const slot = TERRACE_SLOTS[s.assignedSlotId ?? idx % TERRACE_SLOTS.length];
    if (!slot) continue;
    const orbit = 0.28;
    const col = slot.col + Math.cos(s.walkPhase) * orbit;
    const row = slot.row + Math.sin(s.walkPhase) * orbit;
    const p = isoToScreen(col, row, slot.elev);
    const role = STAFF_ROLES[s.roleId] || STAFF_ROLES.bathmaster;

    drawables.push({
      depth: sortDepth(col, row, slot.elev) + 0.02,
      draw: () =>
        drawPersonSprite(ctx, p.x, p.y, {
          coat: '#1c2d42',
          headColor: '#f7d9c4',
          hat: 'staff',
          badge: role.color,
        }),
    });
  }

  drawables.sort((a, b) => a.depth - b.depth);
  for (const item of drawables) item.draw();
}

export function drawParabolicCoins(ctx, state) {
  for (const c of state.coinArcs) {
    if (c.t < 0) continue;
    const u = Math.min(1, c.t / c.duration);
    const base = isoToScreen(c.col, c.row, c.elev);

    // High sweeping quadratic Bezier arc into clear twilight sky above rooftops
    const p0x = base.x;
    const p0y = base.y - 42;
    const p1x = base.x + c.driftX * 0.55;
    const p1y = base.y - 44 - c.peakY;
    const p2x = base.x + c.driftX;
    const p2y = base.y - 94;

    const inv = 1 - u;
    const x = inv * inv * p0x + 2 * inv * u * p1x + u * u * p2x;
    const y = inv * inv * p0y + 2 * inv * u * p1y + u * u * p2y;

    const alpha = u > 0.82 ? 1 - (u - 0.82) / 0.18 : 1;
    const radius = c.isVip ? 11.5 : 10;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);

    // Luminous golden arc trail
    for (let k = 1; k <= 4; k += 1) {
      const tu = Math.max(0, u - k * 0.055);
      const ti = 1 - tu;
      const tx = ti * ti * p0x + 2 * ti * tu * p1x + tu * tu * p2x;
      const ty = ti * ti * p0y + 2 * ti * tu * p1y + tu * tu * p2y;
      ctx.fillStyle = `rgba(255, 209, 102, ${0.75 - k * 0.15})`;
      ctx.beginPath();
      ctx.arc(tx, ty, 4.2 - k * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft coin outer glow
    ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
    ctx.fill();

    // Crisp embossed gold coin with '$'
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#6e4107';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3d2202';
    ctx.font = `950 ${c.isVip ? 13 : 11.5}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', x, y + 0.5);
    ctx.restore();
  }
}

export function drawPopupsAndAtmosphere(ctx, state) {
  // Multi-layered curling thermal vapor plumes rising smoothly over baths & wellhead
  for (const s of state.steamPuffs) {
    const p = isoToScreen(s.col, s.row, s.elev);
    const u = s.age / s.ttl;
    const alpha = Math.sin(u * Math.PI) * 0.28;
    const sx = p.x + s.vx * u + Math.sin(u * 5 + s.r) * 4;
    const sy = p.y - 16 + s.vy * u;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = '#e0fbfc';
    ctx.beginPath();
    ctx.arc(sx, sy, s.r * (0.75 + u * 0.85), 0, Math.PI * 2);
    ctx.arc(sx + 5, sy - 4, s.r * (0.5 + u * 0.55), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Drifting maple leaves or winter snowflakes + gentle twilight firefly motes
  for (const l of state.leaves) {
    const alpha = Math.min(1, 1 - l.age / l.ttl) * 0.85;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = l.isSnow ? '#dff6ff' : l.size > 4.4 ? '#e63946' : '#f3a738';
    ctx.beginPath();
    ctx.ellipse(l.x, l.y, l.size, l.isSnow ? l.size : l.size * 0.55, l.age * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft warm firefly / lantern motes around terraces
  if (state.month !== 2) {
    ctx.save();
    for (let i = 0; i < 8; i += 1) {
      const fx = 280 + ((i * 113 + Math.floor(state.simTime * 16 + i * 29)) % 680);
      const fy = 210 + Math.sin(state.simTime * 1.7 + i * 1.4) * 32 + (i % 3) * 95;
      const pulse = 0.35 + 0.55 * Math.abs(Math.sin(state.simTime * 2.5 + i));
      ctx.fillStyle = `rgba(255, 224, 130, ${pulse})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Crisp transaction popups cleanly elevated above upgraded roof crests
  for (const pop of state.popups) {
    const p = isoToScreen(pop.col, pop.row, pop.elev);
    const bld = state.buildings.find((b) => b.slotId === pop.slotId);
    const clearance =
      bld?.typeId === 'ryokan_inn' ? 88 + bld.level * 22 : 70 + ((bld?.level || 1) - 1) * 8;
    const u = pop.age / pop.ttl;
    const y = p.y - clearance - u * 22;
    const alpha = u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.font = '900 12.5px "Segoe UI", sans-serif';
    const w = Math.max(54, ctx.measureText(pop.text).width + 14);

    ctx.fillStyle = 'rgba(11, 18, 30, 0.9)';
    ctx.strokeStyle =
      pop.tone === 'vip' ? '#ffd166' : pop.tone === 'cold' ? '#6ccff6' : pop.tone === 'neg' ? '#ef476f' : '#3dd598';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(p.x - w * 0.5, y - 10, w, 20, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle =
      pop.tone === 'vip' ? '#ffd166' : pop.tone === 'cold' ? '#9be3ff' : pop.tone === 'neg' ? '#ff8fa8' : '#3dd598';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, p.x, y + 0.5);
    ctx.restore();
  }
}
