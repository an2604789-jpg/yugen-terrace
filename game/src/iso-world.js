import { TERRACE_SLOTS } from './config.js';
import { drawCurvedKawaraRoof, drawIsoBox, drawWarmLightPool, isoToScreen, traceDiamond } from './iso-math.js';
import { getBuildingAtSlot, getSeasonForMonth } from './state.js';

function getThermalColors(status) {
  if (status === 'COLD') return { core: '#6ccff6', glow: 'rgba(108, 207, 246, 0.55)', pipe: '#4c96c2' };
  if (status === 'STRAINED') return { core: '#f3a738', glow: 'rgba(243, 167, 56, 0.55)', pipe: '#d18228' };
  return { core: '#2ec4b6', glow: 'rgba(46, 196, 182, 0.72)', pipe: '#1f9e93' };
}

function drawDistantPagoda(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Subtle ambient summit mist glow behind pagoda silhouette
  const halo = ctx.createRadialGradient(0, -24, 4, 0, -24, 38);
  halo.addColorStop(0, 'rgba(244, 213, 141, 0.22)');
  halo.addColorStop(1, 'rgba(244, 213, 141, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -24, 38, 0, Math.PI * 2);
  ctx.fill();

  let curY = 0;
  for (let i = 0; i < 3; i += 1) {
    const w = 24 - i * 4.5;
    ctx.fillStyle = '#0c1626';
    ctx.fillRect(-w * 0.42, curY - 11, w * 0.84, 11);
    ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
    ctx.fillRect(-3.5, curY - 8, 7, 4.5);

    ctx.beginPath();
    ctx.moveTo(-w * 0.92, curY - 10);
    ctx.quadraticCurveTo(0, curY - 21, w * 0.92, curY - 10);
    ctx.lineTo(w * 0.48, curY - 10);
    ctx.lineTo(-w * 0.48, curY - 10);
    ctx.closePath();
    ctx.fillStyle = '#0a1220';
    ctx.fill();
    ctx.strokeStyle = 'rgba(138, 173, 212, 0.48)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    curY -= 15;
  }
  ctx.strokeStyle = '#f4d58d';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, curY + 2);
  ctx.lineTo(0, curY - 11);
  ctx.stroke();
  ctx.restore();
}

function drawTwilightSkyAndMountains(ctx, width, height, state) {
  const season = getSeasonForMonth(state.month);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  if (season.isCold) {
    sky.addColorStop(0, '#071124');
    sky.addColorStop(0.55, '#132846');
    sky.addColorStop(1, '#1a2d45');
  } else {
    sky.addColorStop(0, '#081122');
    sky.addColorStop(0.4, '#182a48');
    sky.addColorStop(0.75, '#352b47');
    sky.addColorStop(1, '#121c2c');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  // Warm horizon alpenglow behind mountain notch
  const sunGlow = ctx.createRadialGradient(560, 290, 20, 560, 290, 420);
  sunGlow.addColorStop(0, season.isCold ? 'rgba(108, 207, 246, 0.14)' : 'rgba(231, 111, 81, 0.20)');
  sunGlow.addColorStop(1, 'rgba(231, 111, 81, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 60, width, 540);

  // Crescent Moon & stars
  const moonX = 955;
  const moonY = 118;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 96);
  moonHalo.addColorStop(0, 'rgba(244, 213, 141, 0.38)');
  moonHalo.addColorStop(1, 'rgba(244, 213, 141, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 96, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fcecc0';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f1c33';
  ctx.beginPath();
  ctx.arc(moonX + 8, moonY - 5, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(248, 243, 232, 0.6)';
  for (let i = 0; i < 40; i += 1) {
    const sx = ((i * 197 + 43) % 1220) + 20;
    const sy = ((i * 89 + 21) % 200) + 64;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 3 === 0 ? 1.8 : 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far mountain peaks
  ctx.fillStyle = '#111f35';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(135, 248);
  ctx.lineTo(310, 312);
  ctx.lineTo(540, 140);
  ctx.lineTo(790, 255);
  ctx.lineTo(1015, 175);
  ctx.lineTo(1280, 325);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Etched distant pagoda perched cleanly on upper-left ridge against twilight sky
  drawDistantPagoda(ctx, 136, 250, 1.15);

  // Mid misty ridge + lower slopes behind resort
  ctx.fillStyle = '#172a43';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(175, 330);
  ctx.lineTo(410, 385);
  ctx.lineTo(575, 185);
  ctx.lineTo(845, 315);
  ctx.lineTo(1120, 265);
  ctx.lineTo(1280, 415);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Canyon mist at base
  const mist = ctx.createLinearGradient(0, 470, 0, 800);
  mist.addColorStop(0, 'rgba(30, 58, 86, 0)');
  mist.addColorStop(0.55, 'rgba(38, 72, 98, 0.32)');
  mist.addColorStop(1, 'rgba(10, 18, 30, 0.94)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 470, width, 330);
  ctx.restore();
}

function drawRockBoulder(ctx, x, y, r, isCold) {
  ctx.save();
  ctx.fillStyle = '#1d2736';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.15, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d3b4e';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.15, y - r * 0.2, r * 0.85, r * 0.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isCold ? 'rgba(205, 232, 245, 0.6)' : 'rgba(82, 183, 136, 0.6)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.2, y - r * 0.38, r * 0.55, r * 0.24, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTerraceDeck(ctx, centerCol, centerRow, elev, rx, ry, skirtH, isCold, accentColor) {
  const c = isoToScreen(centerCol, centerRow, elev);
  drawIsoBox(ctx, c.x, c.y + skirtH * 0.15, rx, ry, skirtH, {
    top: isCold ? '#2c3d52' : '#2e3c4f',
    left: '#152030',
    right: '#202f44',
    stroke: 'rgba(10, 16, 26, 0.9)',
  });

  // Top bevel trim
  traceDiamond(ctx, c.x, c.y + skirtH * 0.15 - skirtH, rx - 4, ry - 2);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Horizontal cliff geology strata bands & moss
  const topLeftX = c.x - rx;
  const topLeftY = c.y + skirtH * 0.15 - skirtH;
  const frontY = topLeftY + ry;
  ctx.strokeStyle = 'rgba(10, 16, 26, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(topLeftX, topLeftY + skirtH * 0.34);
  ctx.lineTo(c.x, frontY + skirtH * 0.34);
  ctx.lineTo(c.x + rx, topLeftY + skirtH * 0.34);
  ctx.stroke();

  ctx.strokeStyle = isCold ? 'rgba(184, 216, 232, 0.28)' : 'rgba(82, 183, 136, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(topLeftX, topLeftY + skirtH * 0.65);
  ctx.lineTo(c.x, frontY + skirtH * 0.65);
  ctx.lineTo(c.x + rx, topLeftY + skirtH * 0.65);
  ctx.stroke();

  // Vertical cedar support pilings along cutaway cliff walls
  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const lx = c.x - rx * (1 - t);
    const ly = topLeftY + ry * t;
    ctx.strokeStyle = '#3d281c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 2);
    ctx.lineTo(lx, ly + skirtH - 2);
    ctx.stroke();

    const rxx = c.x + rx * (1 - t);
    ctx.strokeStyle = '#4e3526';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rxx, ly + 2);
    ctx.lineTo(rxx, ly + skirtH - 2);
    ctx.stroke();
  }

  // Mossy cliff boulders anchoring corners
  drawRockBoulder(ctx, c.x - rx + 8, topLeftY + skirtH - 2, 11, isCold);
  drawRockBoulder(ctx, c.x + rx - 8, topLeftY + skirtH - 2, 11, isCold);
  drawRockBoulder(ctx, c.x, frontY + skirtH - 4, 12, isCold);
}

function drawSteppingPathsAndStairs(ctx) {
  ctx.save();
  // Cobblestone stepping-stone connectors across terrace hubs
  const paths = [
    [TERRACE_SLOTS[0], TERRACE_SLOTS[2]],
    [TERRACE_SLOTS[1], TERRACE_SLOTS[2]],
    [TERRACE_SLOTS[2], TERRACE_SLOTS[3]],
    [TERRACE_SLOTS[5], TERRACE_SLOTS[9]],
    [TERRACE_SLOTS[6], TERRACE_SLOTS[9]],
    [TERRACE_SLOTS[8], TERRACE_SLOTS[5]],
    [TERRACE_SLOTS[10], TERRACE_SLOTS[11]],
    [TERRACE_SLOTS[11], TERRACE_SLOTS[12]],
    [TERRACE_SLOTS[11], TERRACE_SLOTS[13]],
    [TERRACE_SLOTS[13], TERRACE_SLOTS[14]],
  ];

  for (const [a, b] of paths) {
    const pa = isoToScreen(a.col, a.row, a.elev);
    const pb = isoToScreen(b.col, b.row, b.elev);
    for (let s = 1; s <= 4; s += 1) {
      const t = s / 5;
      const sx = pa.x + (pb.x - pa.x) * t;
      const sy = pa.y + (pb.y - pa.y) * t + 3;
      ctx.fillStyle = s % 2 === 0 ? '#55657a' : '#65778f';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 6, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Carved stone staircases linking terraces
  const stairs = [
    { top: isoToScreen(2.2, 2.2, 2), bot: isoToScreen(2.4, 2.5, 1) },
    { top: isoToScreen(3.7, 3.9, 1), bot: isoToScreen(3.9, 4.2, 0) },
  ];
  for (const st of stairs) {
    for (let k = 0; k < 6; k += 1) {
      const u = k / 5;
      const sx = st.top.x + (st.bot.x - st.top.x) * u;
      const sy = st.top.y + (st.bot.y - st.top.y) * u;
      ctx.fillStyle = k % 2 === 0 ? '#8c9bae' : '#69788b';
      ctx.fillRect(sx - 10, sy - 2, 20, 4.5);
    }
    ctx.strokeStyle = '#c85a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(st.top.x - 10, st.top.y - 6);
    ctx.lineTo(st.bot.x - 10, st.bot.y - 6);
    ctx.moveTo(st.top.x + 10, st.top.y - 6);
    ctx.lineTo(st.bot.x + 10, st.bot.y - 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStoneLanternsAndTrees(ctx, state) {
  const season = getSeasonForMonth(state.month);
  const lanternSpots = [
    isoToScreen(2.2, 2.5, 2),
    isoToScreen(0.1, 3.0, 1),
    isoToScreen(4.7, 2.2, 1),
    isoToScreen(2.2, 5.1, 0),
    isoToScreen(6.0, 4.7, 0),
  ];
  for (const pt of lanternSpots) {
    drawWarmLightPool(ctx, pt.x, pt.y + 2, 28, 14, 0.34);
    ctx.fillStyle = '#5f6f82';
    ctx.fillRect(pt.x - 2, pt.y - 10, 4, 10);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(pt.x - 3, pt.y - 15, 6, 5);
    ctx.fillStyle = '#3b4a5c';
    ctx.beginPath();
    ctx.moveTo(pt.x - 6, pt.y - 15);
    ctx.lineTo(pt.x, pt.y - 21);
    ctx.lineTo(pt.x + 6, pt.y - 15);
    ctx.closePath();
    ctx.fill();
  }

  // Framing alpine pines & gradient autumn momiji maples along terrace edges
  const flora = [
    { ...isoToScreen(-0.75, 2.2, 2), kind: 'maple' },
    { ...isoToScreen(2.95, -0.55, 2), kind: 'pine' },
    { ...isoToScreen(3.35, -0.1, 2), kind: 'maple' },
    { ...isoToScreen(5.05, 1.55, 1), kind: 'maple' },
    { ...isoToScreen(0.4, 4.95, 1), kind: 'pine' },
    { ...isoToScreen(6.25, 3.9, 0), kind: 'maple' },
    { ...isoToScreen(6.1, 5.4, 0), kind: 'pine' },
    { ...isoToScreen(3.4, 6.2, 0), kind: 'maple' },
  ];
  for (const f of flora) {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 10, 18, 0.42)';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y + 3, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b2820';
    ctx.fillRect(f.x - 2, f.y - 16, 4, 16);
    if (f.kind === 'pine') {
      ctx.fillStyle = season.isCold ? '#2f5a60' : '#1b4332';
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 38);
      ctx.lineTo(f.x - 13, f.y - 16);
      ctx.lineTo(f.x + 13, f.y - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = season.isCold ? '#cfe8f3' : '#2d6a4f';
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 44);
      ctx.lineTo(f.x - 9, f.y - 26);
      ctx.lineTo(f.x + 9, f.y - 26);
      ctx.closePath();
      ctx.fill();
    } else {
      // Multi-cluster layered autumn momiji maple canopy + forked branches
      ctx.strokeStyle = '#3b2820';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 12);
      ctx.lineTo(f.x - 6, f.y - 20);
      ctx.moveTo(f.x, f.y - 12);
      ctx.lineTo(f.x + 6, f.y - 18);
      ctx.stroke();

      const clusters = [
        { dx: -6, dy: -20, r: 8.5, c: season.isCold ? '#416d75' : '#9b2226' },
        { dx: 6, dy: -19, r: 8, c: season.isCold ? '#4e838c' : '#ae2012' },
        { dx: -1, dy: -26, r: 9.5, c: season.isCold ? '#79adba' : '#e85d04' },
        { dx: -8, dy: -26, r: 6.2, c: season.isCold ? '#b8d8e8' : '#f48c06' },
        { dx: 5, dy: -28, r: 6.5, c: season.isCold ? '#dff2fa' : '#faa307' },
      ];
      for (const cl of clusters) {
        ctx.fillStyle = cl.c;
        ctx.beginPath();
        ctx.ellipse(f.x + cl.dx, f.y + cl.dy, cl.r * 1.15, cl.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawGeyserWaterfallsAndBridge(ctx, state) {
  const thermalColors = getThermalColors(state.thermal.status);
  const t = state.simTime;
  const well = isoToScreen(0.35, -0.35, 2.15);

  // Caldera stone rim & boulders
  drawIsoBox(ctx, well.x, well.y + 18, 68, 34, 28, { top: '#323c4d', left: '#1a212d', right: '#252f3f' });
  drawRockBoulder(ctx, well.x - 42, well.y - 4, 11, false);
  drawRockBoulder(ctx, well.x + 42, well.y - 4, 10, false);

  ctx.save();
  const glow = ctx.createRadialGradient(well.x, well.y - 10, 4, well.x, well.y - 10, 58);
  glow.addColorStop(0, thermalColors.core);
  glow.addColorStop(1, 'rgba(46, 196, 182, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(well.x, well.y - 10, 58, 0, Math.PI * 2);
  ctx.fill();

  traceDiamond(ctx, well.x, well.y - 10, 38, 19);
  ctx.fillStyle = '#0e5b66';
  ctx.fill();
  traceDiamond(ctx, well.x, well.y - 10, 29, 14.5);
  ctx.fillStyle = thermalColors.core;
  ctx.fill();
  ctx.strokeStyle = '#f4d58d';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Concentric thermal shimmer ring
  const pulseR = 10 + ((t * 14) % 16);
  ctx.strokeStyle = `rgba(224, 251, 252, ${1 - ((t * 0.9) % 1)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(well.x, well.y - 10, pulseR, pulseR * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Two cascading cliff waterfalls
  const falls = [
    { x1: 500, y1: 238, x2: 472, y2: 332 },
    { x1: 454, y1: 378, x2: 422, y2: 472 },
  ];
  for (const f of falls) {
    ctx.strokeStyle = thermalColors.core;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(f.x1, f.y1);
    ctx.lineTo(f.x2, f.y2);
    ctx.stroke();

    ctx.strokeStyle = '#e0fbfc';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 10]);
    ctx.lineDashOffset = -t * 50;
    ctx.beginPath();
    ctx.moveTo(f.x1, f.y1);
    ctx.lineTo(f.x2, f.y2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = thermalColors.glow;
    ctx.beginPath();
    ctx.ellipse(f.x2, f.y2 + 3, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mineral channel across stone lip spilling vertically into canyon mist (zero floating cliff stub!)
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#15606e';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(422, 474);
  ctx.quadraticCurveTo(394, 495, 370, 514);
  ctx.stroke();

  ctx.strokeStyle = thermalColors.core;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(422, 474);
  ctx.quadraticCurveTo(394, 495, 370, 514);
  ctx.stroke();

  // Vertical cliff-edge spillway waterfall fading gracefully into gorge mist
  const spillGrad = ctx.createLinearGradient(370, 512, 370, 598);
  spillGrad.addColorStop(0, thermalColors.core);
  spillGrad.addColorStop(0.55, 'rgba(46, 196, 182, 0.45)');
  spillGrad.addColorStop(1, 'rgba(46, 196, 182, 0)');
  ctx.strokeStyle = spillGrad;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(370, 514);
  ctx.lineTo(370, 596);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(224, 251, 252, 0.72)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 9]);
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath();
  ctx.moveTo(370, 514);
  ctx.lineTo(370, 578);
  ctx.stroke();
  ctx.setLineDash([]);

  // Mossy rock spillway boulders + arched vermilion Taiko-bashi footbridge over terrace channel
  drawRockBoulder(ctx, 358, 518, 8, false);
  drawRockBoulder(ctx, 383, 522, 8, false);

  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#c83e4d';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(378, 488);
  ctx.quadraticCurveTo(400, 476, 416, 508);
  ctx.stroke();
  ctx.strokeStyle = '#6c4935';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(380, 490);
  ctx.quadraticCurveTo(400, 479, 414, 509);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(378, 483, 2.3, 0, Math.PI * 2);
  ctx.arc(416, 502, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThermalPipeNetwork(ctx, state) {
  const thermalColors = getThermalColors(state.thermal.status);
  const t = state.simTime;
  const well = isoToScreen(0.35, -0.35, 2.15);

  const builtTargets = state.buildings
    .map((b) => ({ b, slot: TERRACE_SLOTS[b.slotId] }))
    .filter((x) => x.slot);

  ctx.save();
  const spine = [
    { x: well.x, y: well.y - 6 },
    isoToScreen(1.3, 1.4, 2),
    isoToScreen(2.0, 3.0, 1),
    isoToScreen(3.3, 3.4, 1),
    isoToScreen(4.3, 4.2, 0),
  ];

  ctx.strokeStyle = '#6c4935';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();

  ctx.strokeStyle = thermalColors.core;
  ctx.lineWidth = 3;
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 16]);
  ctx.lineDashOffset = -t * 36;
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();
  ctx.setLineDash([]);

  for (const { b, slot } of builtTargets) {
    if (b.typeId === 'hinoki_bath' || b.typeId === 'bamboo_spa' || b.typeId === 'geyser_valve' || b.typeId === 'ryokan_inn') {
      const target = isoToScreen(slot.col, slot.row, slot.elev);
      const anchor = slot.elev === 2 ? spine[1] : slot.elev === 1 ? spine[3] : spine[4];
      ctx.strokeStyle = thermalColors.pipe;
      ctx.lineWidth = 2.6;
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

  drawIsoBox(ctx, end.x, end.y + 10, 40, 20, 14, { top: '#6e4933', left: '#40291c', right: '#563726' });

  ctx.strokeStyle = '#9bb2c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(end.x - 14, end.y - 2);
  ctx.lineTo(end.x - 4, end.y - 42);
  ctx.lineTo(end.x + 6, end.y - 42);
  ctx.lineTo(end.x + 14, end.y - 2);
  ctx.stroke();

  ctx.strokeStyle = '#adc2d8';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y - 40);
  ctx.moveTo(start.x + 8, start.y + 10);
  ctx.lineTo(end.x + 6, end.y - 34);
  ctx.stroke();

  const ping = state.gondolaPhase < 0.5 ? state.gondolaPhase * 2 : 2 - state.gondolaPhase * 2;
  const cx = start.x + (end.x - start.x) * (0.28 + ping * 0.62);
  const cy = start.y + (end.y - 40 - start.y) * (0.28 + ping * 0.62);

  ctx.save();
  ctx.strokeStyle = '#d4dbe4';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy + 16);
  ctx.stroke();

  const halo = ctx.createRadialGradient(cx, cy + 28, 3, cx, cy + 28, 34);
  halo.addColorStop(0, 'rgba(255, 209, 102, 0.5)');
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

  ctx.fillStyle = '#ffd166';
  ctx.fillRect(cx - 12, cy + 20, 10, 9);
  ctx.fillRect(cx + 2, cy + 20, 10, 9);
  ctx.restore();
}

function drawSynergyAndSlots(ctx, state) {
  const pulse = 0.65 + 0.35 * Math.sin(state.simTime * 4);
  const focusId = state.hoveredSlotId ?? state.selectedSlotId;
  if (focusId !== null && TERRACE_SLOTS[focusId]) {
    const focusSlot = TERRACE_SLOTS[focusId];
    const fp = isoToScreen(focusSlot.col, focusSlot.row, focusSlot.elev);
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 213, 141, 0.72)';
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

  for (const slot of TERRACE_SLOTS) {
    const p = isoToScreen(slot.col, slot.row, slot.elev);
    const built = getBuildingAtSlot(state, slot.id);
    const isHovered = state.hoveredSlotId === slot.id;
    const isSelected = state.selectedSlotId === slot.id;

    if (!built) {
      ctx.save();
      traceDiamond(ctx, p.x, p.y, 44, 22);
      ctx.fillStyle = isHovered ? 'rgba(46, 196, 182, 0.25)' : 'rgba(18, 30, 48, 0.76)';
      ctx.fill();

      ctx.strokeStyle = isHovered ? '#ffd166' : `rgba(244, 213, 141, ${0.55 * pulse + 0.22})`;
      ctx.lineWidth = isHovered ? 2.4 : 1.7;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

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

  drawTerraceDeck(ctx, 1.15, 1.35, 2, 234, 120, 56, season.isCold, 'rgba(46, 196, 182, 0.38)');
  drawTerraceDeck(ctx, 2.85, 2.75, 1, 280, 140, 56, season.isCold, 'rgba(244, 213, 141, 0.34)');
  drawTerraceDeck(ctx, 4.35, 4.75, 0, 300, 150, 52, season.isCold, 'rgba(231, 111, 81, 0.34)');

  drawSteppingPathsAndStairs(ctx);
  drawStoneLanternsAndTrees(ctx, state);
  drawGeyserWaterfallsAndBridge(ctx, state);
  drawThermalPipeNetwork(ctx, state);
  drawMountainGondola(ctx, state);
  drawSynergyAndSlots(ctx, state);
}
