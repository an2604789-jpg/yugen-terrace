import { TERRACE_SLOTS } from './config.js';
import { drawIsoBox, drawWarmLightPool, isoToScreen, traceDiamond } from './iso-math.js';
import { getBuildingAtSlot, getSeasonForMonth } from './state.js';

function getThermalColors(status) {
  if (status === 'COLD') return { core: '#45b7eb', glow: 'rgba(108, 207, 246, 0.5)', pipe: '#3282b8' };
  if (status === 'STRAINED') return { core: '#f39c12', glow: 'rgba(243, 167, 56, 0.5)', pipe: '#d97706' };
  return { core: '#16c7b8', glow: 'rgba(46, 196, 182, 0.55)', pipe: '#0d8a7e' };
}

function drawSunlitPagoda(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  let curY = 0;
  for (let i = 0; i < 3; i += 1) {
    const w = 24 - i * 4.5;
    ctx.fillStyle = '#f5ede0';
    ctx.fillRect(-w * 0.4, curY - 10, w * 0.8, 10);
    ctx.fillStyle = '#b93829';
    ctx.fillRect(-3, curY - 7, 6, 4);
    ctx.beginPath();
    ctx.moveTo(-w * 0.9, curY - 9);
    ctx.quadraticCurveTo(0, curY - 20, w * 0.9, curY - 9);
    ctx.lineTo(w * 0.46, curY - 9);
    ctx.lineTo(-w * 0.46, curY - 9);
    ctx.closePath();
    ctx.fillStyle = '#334e68';
    ctx.fill();
    curY -= 14;
  }
  ctx.strokeStyle = '#e09f3e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, curY + 2);
  ctx.lineTo(0, curY - 10);
  ctx.stroke();
  ctx.restore();
}

function drawSunlitSkyAndPeaks(ctx, width, height, state) {
  const season = getSeasonForMonth(state.month);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  if (season.isCold) {
    sky.addColorStop(0, '#5a97cc');
    sky.addColorStop(0.5, '#a7d3f2');
    sky.addColorStop(1, '#e4f1f8');
  } else {
    sky.addColorStop(0, '#368fd6');
    sky.addColorStop(0.45, '#86ccf2');
    sky.addColorStop(0.78, '#fde8be');
    sky.addColorStop(1, '#9cc5bd');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  // Radiant golden alpine sun & warm halo
  const sunX = 955;
  const sunY = 112;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 120);
  sunHalo.addColorStop(0, 'rgba(255, 248, 210, 0.92)');
  sunHalo.addColorStop(0.35, 'rgba(255, 224, 130, 0.38)');
  sunHalo.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff9de';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
  ctx.fill();

  // Drifting bright clouds high in open sky
  const clouds = [
    { x: 185, y: 112, s: 1.0 },
    { x: 745, y: 128, s: 0.85 },
    { x: 1110, y: 108, s: 0.82 },
  ];
  for (const cl of clouds) {
    const cx = (cl.x + state.simTime * 3) % (width + 120) - 60;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, cl.y, 44 * cl.s, 14 * cl.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 20 * cl.s, cl.y + 4, 26 * cl.s, 11 * cl.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 22 * cl.s, cl.y + 3, 28 * cl.s, 11 * cl.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far snow-capped volcanic peaks
  ctx.fillStyle = '#5c8ab3';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(130, 240);
  ctx.lineTo(310, 315);
  ctx.lineTo(535, 130);
  ctx.lineTo(790, 245);
  ctx.lineTo(1015, 165);
  ctx.lineTo(1280, 320);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Natural jagged alpine snowlines descending into couloirs
  const snowCaps = [
    [535, 130, 464, 182, 496, 174, 514, 194, 536, 170, 566, 190, 588, 172, 616, 180],
    [1015, 165, 958, 210, 984, 200, 1004, 218, 1028, 198, 1052, 212, 1072, 204],
    [130, 240, 86, 278, 108, 270, 126, 286, 148, 268, 176, 278],
  ];
  for (const pts of snowCaps) {
    ctx.fillStyle = '#f8fbff';
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    ctx.fill();
  }

  drawSunlitPagoda(ctx, 130, 242, 1.12);

  // Mid forested pine foothills
  ctx.fillStyle = '#3f6e78';
  ctx.beginPath();
  ctx.moveTo(0, 530);
  ctx.lineTo(185, 342);
  ctx.lineTo(410, 392);
  ctx.lineTo(580, 205);
  ctx.lineTo(855, 325);
  ctx.lineTo(1140, 275);
  ctx.lineTo(1280, 425);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Soft sunlit emerald alpine floor haze at valley bottom
  const mist = ctx.createLinearGradient(0, 500, 0, 800);
  mist.addColorStop(0, 'rgba(232, 244, 236, 0)');
  mist.addColorStop(0.55, 'rgba(182, 218, 204, 0.42)');
  mist.addColorStop(1, 'rgba(64, 114, 102, 0.85)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 500, width, 300);
  ctx.restore();
}

function drawRockBoulder(ctx, x, y, r, isCold) {
  ctx.save();
  ctx.fillStyle = '#6f6559';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.15, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#998b7b';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.15, y - r * 0.2, r * 0.85, r * 0.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isCold ? 'rgba(235, 246, 255, 0.8)' : 'rgba(92, 178, 104, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.2, y - r * 0.38, r * 0.58, r * 0.26, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTerraceDeck(ctx, centerCol, centerRow, elev, rx, ry, skirtH, isCold, borderColor) {
  const c = isoToScreen(centerCol, centerRow, elev);
  // Warm limestone & alpine meadow terrace blocks
  drawIsoBox(ctx, c.x, c.y + skirtH * 0.15, rx, ry, skirtH, {
    top: isCold ? '#c7dce8' : '#73b868',
    left: '#6e5e50',
    right: '#a89680',
    stroke: 'rgba(24, 34, 44, 0.72)',
  });

  // Sunlit cream-sandstone courtyard deck inset
  traceDiamond(ctx, c.x, c.y + skirtH * 0.15 - skirtH, rx - 14, ry - 7);
  ctx.fillStyle = isCold ? '#dceaf2' : '#d8ceb9';
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  const topLeftX = c.x - rx;
  const topLeftY = c.y + skirtH * 0.15 - skirtH;
  const frontY = topLeftY + ry;

  // Geological cliff strata lines & emerald moss seams
  ctx.strokeStyle = 'rgba(42, 32, 24, 0.28)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(topLeftX, topLeftY + skirtH * 0.36);
  ctx.lineTo(c.x, frontY + skirtH * 0.36);
  ctx.lineTo(c.x + rx, topLeftY + skirtH * 0.36);
  ctx.stroke();

  ctx.strokeStyle = isCold ? 'rgba(240, 248, 255, 0.5)' : 'rgba(84, 168, 92, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(topLeftX, topLeftY + skirtH * 0.68);
  ctx.lineTo(c.x, frontY + skirtH * 0.68);
  ctx.lineTo(c.x + rx, topLeftY + skirtH * 0.68);
  ctx.stroke();

  // Cedar cliff timber pilings
  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const lx = c.x - rx * (1 - t);
    const ly = topLeftY + ry * t;
    ctx.strokeStyle = '#4e3526';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 2);
    ctx.lineTo(lx, ly + skirtH - 2);
    ctx.stroke();

    const rxx = c.x + rx * (1 - t);
    ctx.strokeStyle = '#6c4935';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rxx, ly + 2);
    ctx.lineTo(rxx, ly + skirtH - 2);
    ctx.stroke();
  }

  drawRockBoulder(ctx, c.x - rx + 10, topLeftY + skirtH - 2, 12, isCold);
  drawRockBoulder(ctx, c.x + rx - 10, topLeftY + skirtH - 2, 12, isCold);
  drawRockBoulder(ctx, c.x, frontY + skirtH - 4, 13, isCold);
}

function drawSteppingPathsAndStairs(ctx) {
  ctx.save();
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
      ctx.fillStyle = s % 2 === 0 ? '#a69884' : '#8d806e';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 6.5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const stairs = [
    { top: isoToScreen(2.2, 2.2, 2), bot: isoToScreen(2.4, 2.5, 1) },
    { top: isoToScreen(3.7, 3.9, 1), bot: isoToScreen(3.9, 4.2, 0) },
  ];
  for (const st of stairs) {
    for (let k = 0; k < 6; k += 1) {
      const u = k / 5;
      const sx = st.top.x + (st.bot.x - st.top.x) * u;
      const sy = st.top.y + (st.bot.y - st.top.y) * u;
      ctx.fillStyle = k % 2 === 0 ? '#ede4d3' : '#b7aa96';
      ctx.fillRect(sx - 11, sy - 2, 22, 4.5);
    }
    ctx.strokeStyle = '#c83e4d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(st.top.x - 11, st.top.y - 6);
    ctx.lineTo(st.bot.x - 11, st.bot.y - 6);
    ctx.moveTo(st.top.x + 11, st.top.y - 6);
    ctx.lineTo(st.bot.x + 11, st.bot.y - 6);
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
    drawWarmLightPool(ctx, pt.x, pt.y + 2, 24, 12, 0.24);
    ctx.fillStyle = '#70685d';
    ctx.fillRect(pt.x - 2.2, pt.y - 11, 4.4, 11);
    ctx.fillStyle = '#ffe184';
    ctx.fillRect(pt.x - 3.2, pt.y - 16, 6.4, 5.5);
    ctx.fillStyle = '#47423b';
    ctx.beginPath();
    ctx.moveTo(pt.x - 6.5, pt.y - 16);
    ctx.lineTo(pt.x, pt.y - 22);
    ctx.lineTo(pt.x + 6.5, pt.y - 16);
    ctx.closePath();
    ctx.fill();
  }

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
    ctx.fillStyle = 'rgba(20, 32, 42, 0.34)';
    ctx.beginPath();
    ctx.ellipse(f.x + 2, f.y + 3, 14, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4a3022';
    ctx.fillRect(f.x - 2.2, f.y - 17, 4.4, 17);
    if (f.kind === 'pine') {
      ctx.fillStyle = season.isCold ? '#3c6e78' : '#1b5139';
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 42);
      ctx.lineTo(f.x - 14, f.y - 17);
      ctx.lineTo(f.x + 14, f.y - 17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = season.isCold ? '#e6f4fa' : '#2d7a56';
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 48);
      ctx.lineTo(f.x - 10, f.y - 28);
      ctx.lineTo(f.x + 10, f.y - 28);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#4a3022';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 12);
      ctx.lineTo(f.x - 7, f.y - 21);
      ctx.moveTo(f.x, f.y - 12);
      ctx.lineTo(f.x + 7, f.y - 19);
      ctx.stroke();

      const clusters = [
        { dx: -7, dy: -21, r: 9, c: season.isCold ? '#487680' : '#9b2226' },
        { dx: 7, dy: -20, r: 8.5, c: season.isCold ? '#5e929e' : '#c1121f' },
        { dx: -1, dy: -28, r: 10, c: season.isCold ? '#8abbc7' : '#e85d04' },
        { dx: -8, dy: -27, r: 6.5, c: season.isCold ? '#c8e4ef' : '#f48c06' },
        { dx: 5, dy: -29, r: 6.8, c: season.isCold ? '#ecf8fc' : '#ffb703' },
      ];
      for (const cl of clusters) {
        ctx.fillStyle = cl.c;
        ctx.beginPath();
        ctx.ellipse(f.x + cl.dx, f.y + cl.dy, cl.r * 1.18, cl.r * 0.8, 0, 0, Math.PI * 2);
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

  drawIsoBox(ctx, well.x, well.y + 18, 72, 36, 28, { top: '#8c8072', left: '#5a5046', right: '#766b5e' });
  drawRockBoulder(ctx, well.x - 45, well.y - 4, 12, false);
  drawRockBoulder(ctx, well.x + 45, well.y - 4, 11, false);

  ctx.save();
  traceDiamond(ctx, well.x, well.y - 10, 40, 20);
  ctx.fillStyle = '#0d5e66';
  ctx.fill();
  traceDiamond(ctx, well.x, well.y - 10, 31, 15.5);
  ctx.fillStyle = thermalColors.core;
  ctx.fill();
  ctx.strokeStyle = '#fff3cf';
  ctx.lineWidth = 2;
  ctx.stroke();

  const pulseR = 11 + ((t * 14) % 16);
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.85 - ((t * 0.8) % 0.85)})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(well.x, well.y - 10, pulseR, pulseR * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Coordinate-anchored cascading cliff waterfalls & front-center Taiko-bashi spillway
  const wf1Top = isoToScreen(0.85, 2.35, 2);
  const wf1Bot = isoToScreen(0.85, 2.75, 1);
  const wf2Top = isoToScreen(3.75, 3.85, 1);
  const wf2Bot = isoToScreen(4.15, 4.75, 0);

  for (const [top, bot] of [[wf1Top, wf1Bot], [wf2Top, wf2Bot]]) {
    ctx.strokeStyle = thermalColors.core;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bot.x, bot.y);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.2;
    ctx.setLineDash([8, 9]);
    ctx.lineDashOffset = -t * 52;
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bot.x, bot.y);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = thermalColors.glow;
    ctx.beginPath();
    ctx.ellipse(bot.x, bot.y + 3, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front-center terrace channel crossing open courtyard between Izakaya & Front plaza
  const spillLip = isoToScreen(4.82, 5.95, 0);
  ctx.strokeStyle = '#0f6870';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(wf2Bot.x, wf2Bot.y + 2);
  ctx.lineTo(spillLip.x, spillLip.y);
  ctx.stroke();

  ctx.strokeStyle = thermalColors.core;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(wf2Bot.x, wf2Bot.y + 2);
  ctx.lineTo(spillLip.x, spillLip.y);
  ctx.stroke();

  const spillGrad = ctx.createLinearGradient(spillLip.x, spillLip.y, spillLip.x, spillLip.y + 56);
  spillGrad.addColorStop(0, thermalColors.core);
  spillGrad.addColorStop(0.6, 'rgba(22, 199, 184, 0.5)');
  spillGrad.addColorStop(1, 'rgba(22, 199, 184, 0)');
  ctx.strokeStyle = spillGrad;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(spillLip.x, spillLip.y);
  ctx.lineTo(spillLip.x, spillLip.y + 56);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 9]);
  ctx.lineDashOffset = -t * 48;
  ctx.beginPath();
  ctx.moveTo(spillLip.x, spillLip.y);
  ctx.lineTo(spillLip.x, spillLip.y + 46);
  ctx.stroke();
  ctx.setLineDash([]);

  drawRockBoulder(ctx, spillLip.x - 13, spillLip.y + 4, 8, false);
  drawRockBoulder(ctx, spillLip.x + 13, spillLip.y + 6, 8, false);

  // Prominent Vermilion Taiko-bashi arch bridge cleanly crossing front-center stream
  const brA = isoToScreen(4.32, 5.38, 0);
  const brB = isoToScreen(4.84, 5.18, 0);
  const midX = (brA.x + brB.x) * 0.5;
  const midY = (brA.y + brB.y) * 0.5 - 18;

  ctx.strokeStyle = '#c83e4d';
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(brA.x, brA.y);
  ctx.quadraticCurveTo(midX, midY, brB.x, brB.y);
  ctx.stroke();
  ctx.strokeStyle = '#6c4935';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(brA.x + 1, brA.y + 2);
  ctx.quadraticCurveTo(midX, midY + 3, brB.x - 1, brB.y + 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(brA.x, brA.y - 5, 2.5, 0, Math.PI * 2);
  ctx.arc(brB.x, brB.y - 5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThermalPipeNetwork(ctx, state) {
  const thermalColors = getThermalColors(state.thermal.status);
  const t = state.simTime;
  const well = isoToScreen(0.35, -0.35, 2.15);
  const builtTargets = state.buildings.map((b) => ({ b, slot: TERRACE_SLOTS[b.slotId] })).filter((x) => x.slot);

  ctx.save();
  const spine = [
    { x: well.x, y: well.y - 6 },
    isoToScreen(1.3, 1.4, 2),
    isoToScreen(2.0, 3.0, 1),
    isoToScreen(3.3, 3.4, 1),
    isoToScreen(4.3, 4.2, 0),
  ];

  ctx.strokeStyle = '#5c3c28';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  spine.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.stroke();

  ctx.strokeStyle = thermalColors.core;
  ctx.lineWidth = 3.5;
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
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(target.x, target.y + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMountainGondola(ctx, state) {
  const start = { x: 36, y: 632 };
  const depotSlot = TERRACE_SLOTS[10];
  const end = isoToScreen(depotSlot.col - 0.35, depotSlot.row + 0.15, depotSlot.elev);

  drawIsoBox(ctx, end.x, end.y + 10, 42, 21, 14, { top: '#8c6244', left: '#4a3122', right: '#6b4731' });

  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(end.x - 14, end.y - 2);
  ctx.lineTo(end.x - 4, end.y - 44);
  ctx.lineTo(end.x + 6, end.y - 44);
  ctx.lineTo(end.x + 14, end.y - 2);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y - 42);
  ctx.moveTo(start.x + 8, start.y + 10);
  ctx.lineTo(end.x + 6, end.y - 36);
  ctx.stroke();

  const ping = state.gondolaPhase < 0.5 ? state.gondolaPhase * 2 : 2 - state.gondolaPhase * 2;
  const cx = start.x + (end.x - start.x) * (0.28 + ping * 0.62);
  const cy = start.y + (end.y - 42 - start.y) * (0.28 + ping * 0.62);

  ctx.save();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy + 16);
  ctx.stroke();

  ctx.fillStyle = '#c83e4d';
  ctx.strokeStyle = '#241811';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 18, cy + 16, 36, 23, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffe599';
  ctx.fillRect(cx - 13, cy + 20, 11, 10);
  ctx.fillRect(cx + 2, cy + 20, 11, 10);
  ctx.restore();
}

function drawSynergyAndSlots(ctx, state) {
  const focusId = state.hoveredSlotId ?? state.selectedSlotId;
  if (focusId !== null && TERRACE_SLOTS[focusId]) {
    const focusSlot = TERRACE_SLOTS[focusId];
    const fp = isoToScreen(focusSlot.col, focusSlot.row, focusSlot.elev);
    ctx.save();
    ctx.strokeStyle = 'rgba(217, 93, 57, 0.85)';
    ctx.lineWidth = 2.2;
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
      traceDiamond(ctx, p.x, p.y, 49, 24.5);
      ctx.fillStyle = isHovered ? 'rgba(255, 235, 180, 0.96)' : 'rgba(255, 250, 238, 0.90)';
      ctx.fill();

      ctx.strokeStyle = isHovered ? '#b91c1c' : '#d95d39';
      ctx.lineWidth = isHovered ? 2.6 : 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#1e293b';
      ctx.font = '900 10.5px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('+ BUILD', p.x, p.y - 1);

      ctx.fillStyle = '#0d7a6e';
      ctx.font = '800 8.5px "Segoe UI", sans-serif';
      ctx.fillText(slot.bonusLabel, p.x, p.y + 11);
      ctx.restore();
    } else if (isSelected || isHovered) {
      ctx.save();
      traceDiamond(ctx, p.x, p.y + 2, 51, 25.5);
      ctx.strokeStyle = isSelected ? '#d95d39' : '#0d8a7e';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function drawTerracedWorld(ctx, width, height, state) {
  const season = getSeasonForMonth(state.month);
  drawSunlitSkyAndPeaks(ctx, width, height, state);

  drawTerraceDeck(ctx, 1.15, 1.35, 2, 272, 138, 52, season.isCold, 'rgba(13, 138, 126, 0.55)');
  drawTerraceDeck(ctx, 2.85, 2.75, 1, 324, 160, 52, season.isCold, 'rgba(217, 119, 6, 0.45)');
  drawTerraceDeck(ctx, 4.35, 4.75, 0, 344, 170, 50, season.isCold, 'rgba(200, 62, 77, 0.45)');

  drawSteppingPathsAndStairs(ctx);
  drawStoneLanternsAndTrees(ctx, state);
  drawGeyserWaterfallsAndBridge(ctx, state);
  drawThermalPipeNetwork(ctx, state);
  drawMountainGondola(ctx, state);
  drawSynergyAndSlots(ctx, state);
}
