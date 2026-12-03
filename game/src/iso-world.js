import { TERRACE_SLOTS } from './config.js';
import { drawIsoBox, isoToScreen, traceDiamond } from './iso-math.js';
import { getBuildingAtSlot, getSeasonForMonth } from './state.js';

function getThermalColors(status) {
  if (status === 'COLD') {
    return { core: '#6ccff6', glow: 'rgba(108, 207, 246, 0.55)', pipe: '#4c96c2' };
  }
  if (status === 'STRAINED') {
    return { core: '#f3a738', glow: 'rgba(243, 167, 56, 0.55)', pipe: '#d18228' };
  }
  return { core: '#2ec4b6', glow: 'rgba(46, 196, 182, 0.65)', pipe: '#1f9e93' };
}

function drawTwilightSkyAndMountains(ctx, width, height, state) {
  const season = getSeasonForMonth(state.month);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  if (season.isCold) {
    sky.addColorStop(0, '#071124');
    sky.addColorStop(0.55, '#132744');
    sky.addColorStop(1, '#1a2f47');
  } else {
    sky.addColorStop(0, '#091224');
    sky.addColorStop(0.45, '#172946');
    sky.addColorStop(0.82, '#2d2842');
    sky.addColorStop(1, '#131d2d');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Crescent Moon & calm twilight glow
  ctx.save();
  const moonX = 960;
  const moonY = 122;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 92);
  moonHalo.addColorStop(0, 'rgba(244, 213, 141, 0.35)');
  moonHalo.addColorStop(1, 'rgba(244, 213, 141, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 92, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fcecc0';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f1c33';
  ctx.beginPath();
  ctx.arc(moonX + 8, moonY - 5, 19, 0, Math.PI * 2);
  ctx.fill();

  // Crisp stars (deterministic positions)
  ctx.fillStyle = 'rgba(248, 243, 232, 0.55)';
  for (let i = 0; i < 34; i += 1) {
    const sx = ((i * 197 + 43) % 1220) + 20;
    const sy = ((i * 89 + 21) % 210) + 64;
    const r = (i % 3 === 0 ? 1.8 : 1.1);
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant volcanic ridge layers
  ctx.fillStyle = '#122137';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(140, 250);
  ctx.lineTo(310, 310);
  ctx.lineTo(540, 145);
  ctx.lineTo(790, 260);
  ctx.lineTo(1010, 175);
  ctx.lineTo(1280, 330);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Closer misty mountain silhouette behind resort
  ctx.fillStyle = '#182b44';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(190, 340);
  ctx.lineTo(410, 385);
  ctx.lineTo(575, 185);
  ctx.lineTo(845, 315);
  ctx.lineTo(1120, 270);
  ctx.lineTo(1280, 415);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Gorge mist & abyss floor under cable-car valley
  const mist = ctx.createLinearGradient(0, 480, 0, 800);
  mist.addColorStop(0, 'rgba(30, 58, 86, 0)');
  mist.addColorStop(0.65, 'rgba(38, 72, 98, 0.35)');
  mist.addColorStop(1, 'rgba(12, 22, 34, 0.9)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 480, width, 320);
  ctx.restore();
}

function drawTerraceDeck(ctx, centerCol, centerRow, elev, rx, ry, skirtH, isCold, accentColor) {
  const c = isoToScreen(centerCol, centerRow, elev);
  drawIsoBox(ctx, c.x, c.y + skirtH * 0.15, rx, ry, skirtH, {
    top: isCold ? '#2e3e52' : '#2d3b4e',
    left: '#182334',
    right: '#223146',
    stroke: 'rgba(10, 16, 26, 0.85)',
  });

  // Subtle carved terrace retaining lip & warm trim
  traceDiamond(ctx, c.x, c.y + skirtH * 0.15 - skirtH, rx - 4, ry - 2);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Crisp multi-stratum stone cliff ribs + timber support pilings + warm glowing lanterns
  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const lx = c.x - rx * (1 - t);
    const ly = c.y + skirtH * 0.15 - skirtH + ry * t;
    ctx.strokeStyle = 'rgba(10, 16, 26, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 2);
    ctx.lineTo(lx, ly + skirtH - 2);
    ctx.stroke();

    const rxx = c.x + rx * (1 - t);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rxx, ly + 2);
    ctx.lineTo(rxx, ly + skirtH - 2);
    ctx.stroke();
  }

  // Horizontal weathered moss ledge seam along cliff face
  ctx.strokeStyle = isCold ? 'rgba(184, 216, 232, 0.25)' : 'rgba(82, 183, 136, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(c.x - rx, c.y + skirtH * 0.15 - skirtH * 0.45);
  ctx.lineTo(c.x, c.y + skirtH * 0.15 + ry - skirtH * 0.45);
  ctx.lineTo(c.x + rx, c.y + skirtH * 0.15 - skirtH * 0.45);
  ctx.stroke();
}

function drawStoneLanterns(ctx, state) {
  const spots = [
    isoToScreen(2.2, 2.5, 2),
    isoToScreen(0.1, 3.0, 1),
    isoToScreen(4.7, 2.2, 1),
    isoToScreen(2.2, 5.1, 0),
    isoToScreen(6.0, 4.7, 0),
  ];
  for (const pt of spots) {
    const glow = ctx.createRadialGradient(pt.x, pt.y - 12, 2, pt.x, pt.y - 12, 22);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.52)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y - 12, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5f6f82';
    ctx.fillRect(pt.x - 2, pt.y - 10, 4, 10);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(pt.x - 3, pt.y - 15, 6, 5);
    ctx.fillStyle = '#3b4a5c';
    ctx.beginPath();
    ctx.moveTo(pt.x - 5.5, pt.y - 15);
    ctx.lineTo(pt.x, pt.y - 20);
    ctx.lineTo(pt.x + 5.5, pt.y - 15);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGeyserWellheadAndWaterfalls(ctx, state) {
  const thermalColors = getThermalColors(state.thermal.status);
  const t = state.simTime;
  const well = isoToScreen(0.35, -0.35, 2.15);

  // Volcanic rock mound behind Upper Terrace
  drawIsoBox(ctx, well.x, well.y + 18, 66, 33, 28, {
    top: '#323c4d',
    left: '#1b222e',
    right: '#263040',
  });

  // Glowing mineral well pool
  ctx.save();
  const glow = ctx.createRadialGradient(well.x, well.y - 10, 4, well.x, well.y - 10, 54);
  glow.addColorStop(0, thermalColors.core);
  glow.addColorStop(1, 'rgba(46, 196, 182, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(well.x, well.y - 10, 54, 0, Math.PI * 2);
  ctx.fill();

  traceDiamond(ctx, well.x, well.y - 10, 36, 18);
  ctx.fillStyle = thermalColors.core;
  ctx.fill();
  ctx.strokeStyle = '#f4d58d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Animated Mineral Waterfalls cascading between terraces
  const falls = [
    { x1: 500, y1: 238, x2: 472, y2: 332 },
    { x1: 454, y1: 378, x2: 422, y2: 472 },
  ];
  for (const f of falls) {
    ctx.save();
    ctx.strokeStyle = thermalColors.core;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(f.x1, f.y1);
    ctx.lineTo(f.x2, f.y2);
    ctx.stroke();

    ctx.strokeStyle = '#e0fbfc';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 10]);
    ctx.lineDashOffset = -t * 48;
    ctx.beginPath();
    ctx.moveTo(f.x1, f.y1);
    ctx.lineTo(f.x2, f.y2);
    ctx.stroke();

    // Splash glow ring at waterfall base
    ctx.setLineDash([]);
    ctx.fillStyle = thermalColors.glow;
    ctx.beginPath();
    ctx.ellipse(f.x2, f.y2 + 3, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawThermalPipeNetwork(ctx, state) {
  const thermalColors = getThermalColors(state.thermal.status);
  const t = state.simTime;
  const well = isoToScreen(0.35, -0.35, 2.15);

  const builtTargets = state.buildings
    .map((b) => ({ b, slot: TERRACE_SLOTS[b.slotId] }))
    .filter((x) => x.slot);

  ctx.save();
  // Main geothermal spine connecting terraces
  const spine = [
    { x: well.x, y: well.y - 6 },
    isoToScreen(1.3, 1.4, 2),
    isoToScreen(2.0, 3.0, 1),
    isoToScreen(3.3, 3.4, 1),
    isoToScreen(4.3, 4.2, 0),
  ];

  // Outer copper pipe casing
  ctx.strokeStyle = '#6c4935';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();

  // Inner thermal fluid stream
  ctx.strokeStyle = thermalColors.core;
  ctx.lineWidth = 3;
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();

  // Animated flow pulses inside thermal spine
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 16]);
  ctx.lineDashOffset = -t * 36;
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();
  ctx.setLineDash([]);

  // Spur feeder pipes into built valve/bath buildings
  for (const { b, slot } of builtTargets) {
    if (b.typeId === 'hinoki_bath' || b.typeId === 'bamboo_spa' || b.typeId === 'geyser_valve' || b.typeId === 'ryokan_inn') {
      const target = isoToScreen(slot.col, slot.row, slot.elev);
      const anchor = slot.elev === 2 ? spine[1] : slot.elev === 1 ? spine[3] : spine[4];
      ctx.strokeStyle = thermalColors.pipe;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(target.x, target.y + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMountainGondola(ctx, state) {
  const start = { x: 42, y: 632 };
  const depotSlot = TERRACE_SLOTS[10];
  const end = isoToScreen(depotSlot.col - 0.35, depotSlot.row + 0.15, depotSlot.elev);

  // Boarding wooden pier integrated straight into Lower Terrace Cable Depot (Slot 10)
  drawIsoBox(ctx, end.x, end.y + 10, 40, 20, 14, {
    top: '#6e4933',
    left: '#40291c',
    right: '#563726',
  });

  // Steel support stanchion tower anchored into Slot 10 pier
  ctx.strokeStyle = '#9bb2c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(end.x - 14, end.y - 2);
  ctx.lineTo(end.x - 4, end.y - 42);
  ctx.lineTo(end.x + 6, end.y - 42);
  ctx.lineTo(end.x + 14, end.y - 2);
  ctx.stroke();

  // Twin diagonal steel cables running straight from valley into Slot 10 station
  ctx.strokeStyle = '#adc2d8';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y - 40);
  ctx.moveTo(start.x + 8, start.y + 10);
  ctx.lineTo(end.x + 6, end.y - 34);
  ctx.stroke();

  // Smooth ping-pong cabin phase along cable
  const ping = state.gondolaPhase < 0.5 ? state.gondolaPhase * 2 : 2 - state.gondolaPhase * 2;
  const cx = start.x + (end.x - start.x) * (0.28 + ping * 0.62);
  const cy = start.y + (end.y - 40 - start.y) * (0.28 + ping * 0.62);

  // Gondola Hanger Arm & Illuminated Vermilion Cabin
  ctx.save();
  ctx.strokeStyle = '#d4dbe4';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy + 16);
  ctx.stroke();

  // Warm window aura
  const halo = ctx.createRadialGradient(cx, cy + 28, 3, cx, cy + 28, 34);
  halo.addColorStop(0, 'rgba(255, 209, 102, 0.45)');
  halo.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy + 28, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c83e4d';
  ctx.strokeStyle = '#f4d58d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 17, cy + 16, 34, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Warm cabin windows
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(cx - 12, cy + 20, 10, 9);
  ctx.fillRect(cx + 2, cy + 20, 10, 9);
  ctx.restore();
}

function drawSynergyAndSlots(ctx, state) {
  const pulse = 0.65 + 0.35 * Math.sin(state.simTime * 4);

  // Synergy lines when hovering or selecting any slot
  const focusId = state.hoveredSlotId ?? state.selectedSlotId;
  if (focusId !== null && TERRACE_SLOTS[focusId]) {
    const focusSlot = TERRACE_SLOTS[focusId];
    const fp = isoToScreen(focusSlot.col, focusSlot.row, focusSlot.elev);
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 213, 141, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    for (const b of state.buildings) {
      if (b.slotId === focusId) continue;
      const other = TERRACE_SLOTS[b.slotId];
      if (!other) continue;
      if (Math.hypot(focusSlot.col - other.col, focusSlot.row - other.row) <= 2.25) {
        const op = isoToScreen(other.col, other.row, other.elev);
        ctx.beginPath();
        ctx.moveTo(fp.x, fp.y);
        ctx.lineTo(op.x, op.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Render diamond stone pads & unoccupied open plot prompts
  for (const slot of TERRACE_SLOTS) {
    const p = isoToScreen(slot.col, slot.row, slot.elev);
    const built = getBuildingAtSlot(state, slot.id);
    const isHovered = state.hoveredSlotId === slot.id;
    const isSelected = state.selectedSlotId === slot.id;

    if (!built) {
      ctx.save();
      traceDiamond(ctx, p.x, p.y, 44, 22);
      ctx.fillStyle = isHovered ? 'rgba(46, 196, 182, 0.25)' : 'rgba(18, 30, 48, 0.72)';
      ctx.fill();

      ctx.strokeStyle = isHovered ? '#ffd166' : `rgba(244, 213, 141, ${0.55 * pulse + 0.2})`;
      ctx.lineWidth = isHovered ? 2.4 : 1.7;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Crisp compact text tucked strictly inside diamond boundary
      ctx.fillStyle = '#f4d58d';
      ctx.font = '900 9.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+ BUILD', p.x, p.y - 1);

      ctx.fillStyle = '#6ccff6';
      ctx.font = '800 8px "Segoe UI", sans-serif';
      ctx.fillText(slot.bonusLabel, p.x, p.y + 10);
      ctx.restore();
    } else if (isSelected || isHovered) {
      ctx.save();
      traceDiamond(ctx, p.x, p.y + 2, 46, 23);
      ctx.strokeStyle = isSelected ? '#ffd166' : 'rgba(46, 196, 182, 0.8)';
      ctx.lineWidth = isSelected ? 2.6 : 1.8;
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawTerracedWorld(ctx, width, height, state) {
  const season = getSeasonForMonth(state.month);
  drawTwilightSkyAndMountains(ctx, width, height, state);

  // 3 cascading stone terraces (Upper -> Mid -> Lower)
  drawTerraceDeck(ctx, 1.15, 1.35, 2, 230, 118, 56, season.isCold, 'rgba(46, 196, 182, 0.35)');
  drawTerraceDeck(ctx, 2.85, 2.75, 1, 275, 138, 56, season.isCold, 'rgba(244, 213, 141, 0.3)');
  drawTerraceDeck(ctx, 4.35, 4.75, 0, 295, 148, 52, season.isCold, 'rgba(231, 111, 81, 0.3)');

  // Decorative autumn maple / evergreen accents at cliff flanks
  const trees = [
    isoToScreen(-0.6, 2.4, 2),
    isoToScreen(3.0, -0.3, 2),
    isoToScreen(5.0, 1.6, 1),
    isoToScreen(0.5, 4.9, 1),
    isoToScreen(6.2, 4.0, 0),
  ];
  for (const tp of trees) {
    ctx.save();
    ctx.fillStyle = '#3b2820';
    ctx.fillRect(tp.x - 2, tp.y - 16, 4, 16);
    ctx.fillStyle = season.isCold ? '#3c6e71' : '#d64550';
    ctx.beginPath();
    ctx.arc(tp.x, tp.y - 22, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = season.isCold ? '#b8d8e8' : '#f3a738';
    ctx.beginPath();
    ctx.arc(tp.x - 5, tp.y - 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawStoneLanterns(ctx, state);
  drawGeyserWellheadAndWaterfalls(ctx, state);
  drawThermalPipeNetwork(ctx, state);
  drawMountainGondola(ctx, state);
  drawSynergyAndSlots(ctx, state);
}
