import { TERRACE_SLOTS } from './config.js';
import {
  drawCurvedKawaraRoof,
  drawHangingLantern,
  drawIsoBox,
  drawShojiGrid,
  drawWarmLightPool,
  isoToScreen,
  sortDepth,
  traceDiamond,
} from './iso-math.js';

function drawHinokiBath(ctx, x, y, lvl, state) {
  drawWarmLightPool(ctx, x + 4, y + 4, 34, 17, 0.28);
  drawIsoBox(ctx, x, y + 3, 42, 21, 9, { top: '#5a4332', left: '#34241a', right: '#483225' });

  // Mossy rock rotenburo mineral pool with water depth gradient & ripple
  traceDiamond(ctx, x + 7, y - 5, 27, 13.5);
  ctx.fillStyle = state.thermal.status === 'COLD' ? '#2c5d82' : '#0f6c75';
  ctx.fill();
  traceDiamond(ctx, x + 7, y - 5, 20, 10);
  ctx.fillStyle = state.thermal.status === 'COLD' ? '#6ccff6' : '#2ec4b6';
  ctx.fill();
  ctx.strokeStyle = '#9aa8b8';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rip = 6 + ((state.simTime * 8) % 9);
  ctx.strokeStyle = 'rgba(224, 251, 252, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(x + 7, y - 5, rip, rip * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Cedar bathhouse pavilion with warm glowing shoji & hanging lantern
  const h = 21 + (lvl - 1) * 5;
  drawIsoBox(ctx, x - 13, y - 4, 22, 12, h, { top: '#8c5a3c', left: '#523220', right: '#6e452f' });
  drawShojiGrid(ctx, x - 26, y - 16, 10, 9, 2, 2);
  drawCurvedKawaraRoof(ctx, x - 13, y - 4 - h, 26, 14, 15, {
    left: '#b84a2f',
    right: '#e76f51',
    ridge: '#ffd166',
    ribs: 4,
    finial: lvl >= 2,
  });
  drawHangingLantern(ctx, x + 2, y - 11, '#ef476f');

  // Small hinoki wooden bucket detail on pool deck
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(x + 20, y - 3, 5, 4);
}

function drawMatchaPavilion(ctx, x, y, lvl, state) {
  drawWarmLightPool(ctx, x, y + 4, 34, 17, 0.3);

  // Jade koi basin with animated orange koi dots & vermilion bridge rim
  traceDiamond(ctx, x, y + 3, 41, 20.5);
  ctx.fillStyle = '#124e4b';
  ctx.fill();
  traceDiamond(ctx, x, y + 3, 33, 16.5);
  ctx.fillStyle = '#1d7872';
  ctx.fill();
  ctx.strokeStyle = '#6ccff6';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Tiny orange koi accents in basin
  const kOff = Math.sin(state.simTime * 1.8) * 5;
  ctx.fillStyle = '#ff7b00';
  ctx.beginPath();
  ctx.arc(x - 16 + kOff, y + 6, 2.1, 0, Math.PI * 2);
  ctx.arc(x + 14 - kOff, y + 8, 1.8, 0, Math.PI * 2);
  ctx.fill();

  const h = 21 + (lvl - 1) * 6;
  drawIsoBox(ctx, x, y - 1, 25, 13, h, { top: '#e9d8b4', left: '#9e8865', right: '#c9b28a' });
  drawShojiGrid(ctx, x - 16, y - 14, 12, 9, 3, 2);
  drawShojiGrid(ctx, x + 4, y - 14, 12, 9, 3, 2);

  drawCurvedKawaraRoof(ctx, x, y - 1 - h, 33, 17, 15, {
    left: '#187c73',
    right: '#2ec4b6',
    ridge: '#f4d58d',
    ribs: 5,
    finial: lvl === 1,
  });
  if (lvl >= 2) {
    drawCurvedKawaraRoof(ctx, x, y - 14 - h, 22, 12, 13, {
      left: '#21968b',
      right: '#3dd598',
      ridge: '#ffd166',
      ribs: 4,
      finial: true,
    });
  }
  drawHangingLantern(ctx, x - 17, y - 6, '#ffd166');
  drawHangingLantern(ctx, x + 17, y - 6, '#ffd166');
}

function drawIzakayaHearth(ctx, x, y, lvl, state) {
  drawWarmLightPool(ctx, x + 2, y + 6, 36, 18, 0.36);
  const h = 24 + (lvl - 1) * 5;
  drawIsoBox(ctx, x, y + 3, 33, 16.5, h, { top: '#783c30', left: '#46201a', right: '#5e2d24' });

  // Warm orange glowing shoji kitchen windows & striped indigo noren curtains
  drawShojiGrid(ctx, x + 4, y - h * 0.68, 15, 10, 3, 2, '#ffb703');
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#1d3557' : '#d62828';
    ctx.fillRect(x - 18 + i * 5, y - h * 0.56, 4.2, 8);
  }

  drawCurvedKawaraRoof(ctx, x, y + 3 - h, 36, 18, 16, {
    left: '#5b1e25',
    right: '#9b2c38',
    ridge: '#f4d58d',
    ribs: 5,
    finial: lvl >= 2,
  });

  // Tall smoking brick hearth chimney
  drawIsoBox(ctx, x + 16, y - h - 2, 7, 3.5, 19, {
    top: '#8c4438',
    left: '#4f221b',
    right: '#6d3329',
  });
  const sm = (state.simTime * 10) % 10;
  ctx.fillStyle = 'rgba(225, 232, 240, 0.42)';
  ctx.beginPath();
  ctx.arc(x + 17, y - h - 24 - sm, 4.5, 0, Math.PI * 2);
  ctx.fill();

  drawHangingLantern(ctx, x - 20, y - 10, '#e63946');
  drawHangingLantern(ctx, x + 20, y - 10, '#e63946');
}

function drawGeyserValve(ctx, x, y, lvl, state) {
  drawWarmLightPool(ctx, x, y + 4, 30, 15, 0.24);
  drawIsoBox(ctx, x, y + 3, 37, 18.5, 12, { top: '#4a5568', left: '#263040', right: '#3a4659' });

  const h = 22 + (lvl - 1) * 5;
  drawIsoBox(ctx, x - 4, y - 5, 21, 10.5, h, { top: '#d98a3c', left: '#7e4318', right: '#b86c29' });

  // Riveted brass pressure bands
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 13);
  ctx.lineTo(x - 4, y - 3);
  ctx.lineTo(x + 16, y - 13);
  ctx.stroke();

  // Twin brass steam stacks
  drawIsoBox(ctx, x + 15, y - 8, 5.5, 3, h + 15, { top: '#f4d58d', left: '#8b6d32', right: '#b59044' });

  // Rotating brass valve handwheel
  const wheelX = x - 15;
  const wheelY = y - 15;
  ctx.save();
  ctx.translate(wheelX, wheelY);
  ctx.rotate(state.simTime * (state.valveMode === 'surge' ? 4.5 : 2.1));
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.moveTo(-8.5, 0);
  ctx.lineTo(8.5, 0);
  ctx.moveTo(0, -8.5);
  ctx.lineTo(0, 8.5);
  ctx.stroke();
  ctx.restore();

  // Luminous cyan/green thermal pressure gauge jewel
  ctx.fillStyle = state.thermal.status === 'COLD' ? '#6ccff6' : '#3dd598';
  ctx.beginPath();
  ctx.arc(x + 5, y - 15, 4.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawBambooSpa(ctx, x, y, lvl) {
  drawWarmLightPool(ctx, x + 4, y + 3, 30, 15, 0.25);

  // Raked zen karesansui concentric gravel courtyard
  traceDiamond(ctx, x, y + 3, 39, 19.5);
  ctx.fillStyle = '#334d44';
  ctx.fill();
  ctx.strokeStyle = 'rgba(216, 226, 220, 0.28)';
  ctx.lineWidth = 1.2;
  traceDiamond(ctx, x, y + 3, 30, 15);
  ctx.stroke();

  const h = 20 + (lvl - 1) * 5;
  drawIsoBox(ctx, x + 5, y, 24, 12, h, { top: '#6fa87a', left: '#345c3f', right: '#4f825b' });
  drawShojiGrid(ctx, x - 8, y - 13, 11, 8, 2, 2, '#95d5b2');
  drawCurvedKawaraRoof(ctx, x + 5, y - h, 28, 14, 14, {
    left: '#276d50',
    right: '#3dd598',
    ridge: '#f4d58d',
    ribs: 4,
    finial: lvl >= 2,
  });

  // Segmented emerald bamboo grove on left flank
  for (let i = 0; i < 4; i += 1) {
    const bx = x - 25 + i * 5;
    const topY = y - 29 - (i % 2) * 8;
    ctx.strokeStyle = i % 2 === 0 ? '#52b788' : '#74c69d';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx, y + 2);
    ctx.lineTo(bx - 1, topY);
    ctx.stroke();
    ctx.fillStyle = '#95d5b2';
    ctx.beginPath();
    ctx.ellipse(bx - 3, topY + 3, 4.5, 2, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHangingLantern(ctx, x + 17, y - 8, '#3dd598');
}

function drawHerbalGlasshouse(ctx, x, y, lvl) {
  drawWarmLightPool(ctx, x, y + 4, 32, 16, 0.26);
  const h = 23 + (lvl - 1) * 5;
  drawIsoBox(ctx, x, y + 3, 34, 17, 7, { top: '#4a6056', left: '#2c3d35', right: '#3a5046' });

  drawIsoBox(ctx, x, y - 4, 30, 15, h, {
    top: 'rgba(149, 213, 178, 0.72)',
    left: 'rgba(64, 145, 108, 0.62)',
    right: 'rgba(116, 198, 157, 0.72)',
    stroke: '#f4d58d',
  });
  drawCurvedKawaraRoof(ctx, x, y - 4 - h, 32, 16, 15, {
    left: 'rgba(82, 183, 136, 0.85)',
    right: 'rgba(149, 213, 178, 0.9)',
    ridge: '#ffd166',
    ribs: 5,
    finial: lvl >= 2,
  });

  // Diagonal crystal glass highlights & glowing citrus yuzu interior
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 22);
  ctx.lineTo(x - 6, y - 8);
  ctx.moveTo(x + 8, y - 24);
  ctx.lineTo(x + 17, y - 10);
  ctx.stroke();

  ctx.fillStyle = '#f3a738';
  ctx.beginPath();
  ctx.arc(x - 6, y - 12, 3.5, 0, Math.PI * 2);
  ctx.arc(x + 7, y - 16, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawGondolaDepot(ctx, x, y, lvl, state) {
  drawWarmLightPool(ctx, x, y + 4, 32, 16, 0.28);
  const h = 23 + (lvl - 1) * 5;
  drawIsoBox(ctx, x, y + 3, 34, 17, h, { top: '#4b6584', left: '#28374a', right: '#3b516b' });
  drawShojiGrid(ctx, x + 5, y - 14, 13, 9, 2, 2);

  drawCurvedKawaraRoof(ctx, x, y + 3 - h, 37, 18, 13, {
    left: '#265c8d',
    right: '#4ea8de',
    ridge: '#ffd166',
    ribs: 5,
  });

  // Rotating brass bullwheel overhead & illuminated clock dial
  const wx = x;
  const wy = y - h - 14;
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(state.simTime * 1.8);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2);
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#fcecc0';
  ctx.beginPath();
  ctx.arc(x - 14, y - 12, 4.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawMapleShrine(ctx, x, y, lvl) {
  drawWarmLightPool(ctx, x, y + 3, 34, 17, 0.34);
  traceDiamond(ctx, x, y + 3, 40, 20);
  ctx.fillStyle = '#5c4138';
  ctx.fill();

  const h = 20 + (lvl - 1) * 5;
  drawIsoBox(ctx, x + 6, y - 2, 22, 11, h, { top: '#f8f3e8', left: '#ada090', right: '#d8cbb8' });
  drawShojiGrid(ctx, x + 1, y - 14, 10, 8, 2, 2);
  drawCurvedKawaraRoof(ctx, x + 6, y - 2 - h, 28, 14, 16, {
    left: '#a61e3a',
    right: '#ef476f',
    ridge: '#ffd166',
    ribs: 5,
    finial: true,
  });

  // Iconic Vermilion Myojin Torii Gate with curved kasagi lintel
  ctx.save();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(x - 23, y - 21, 4.5, 25);
  ctx.fillRect(x - 7, y - 17, 4.5, 25);
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 23);
  ctx.quadraticCurveTo(x - 14, y - 19, x + 1, y - 23);
  ctx.stroke();
  ctx.fillStyle = '#1b1b22';
  ctx.fillRect(x - 26, y - 26, 26, 2.5);
  ctx.restore();

  // Lush gradient momiji maple tree canopy
  ctx.fillStyle = '#c1121f';
  ctx.beginPath();
  ctx.arc(x + 23, y - 22, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f77f00';
  ctx.beginPath();
  ctx.arc(x + 17, y - 27, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawRyokanInn(ctx, x, y, lvl) {
  drawWarmLightPool(ctx, x, y + 6, 40, 20, 0.36);
  const tiers = lvl + 1;
  let curY = y + 3;
  for (let t = 0; t < tiers; t += 1) {
    const scale = 1 - t * 0.14;
    const rw = Math.round(37 * scale);
    const rh = Math.round(18.5 * scale);
    const h = 17;
    drawIsoBox(ctx, x, curY, rw, rh, h, { top: '#d4a373', left: '#60402b', right: '#8c5e3f' });

    // Wooden engawa trim & glowing shoji lattice windows on both facades
    const w = Math.max(8, Math.round(rw * 0.38));
    drawShojiGrid(ctx, x - rw * 0.65, curY - h * 0.78, w, 8, 2, 2, '#ffd166');
    drawShojiGrid(ctx, x + rw * 0.24, curY - h * 0.78, w, 8, 2, 2, '#ffd166');

    drawCurvedKawaraRoof(ctx, x, curY - h, rw + 5, rh + 3, 12, {
      left: '#24354a',
      right: '#3d5878',
      ridge: '#ffd166',
      ribs: 5,
      finial: t === tiers - 1,
    });
    if (t === 0) {
      drawHangingLantern(ctx, x - rw + 4, curY - 4, '#ef476f');
      drawHangingLantern(ctx, x + rw - 4, curY - 4, '#ef476f');
    }
    curY -= h + 7;
  }
}

function drawLevelBadge(ctx, x, y, building) {
  const shortTags = {
    hinoki_bath: 'BATH',
    matcha_pavilion: 'TEA',
    izakaya_hearth: 'IZAKAYA',
    geyser_valve: 'VALVE',
    bamboo_spa: 'SPA',
    herbal_glasshouse: 'BOTANIC',
    gondola_depot: 'CABLE',
    maple_shrine: 'SHRINE',
    ryokan_inn: 'RYOKAN',
  };
  const label = `${shortTags[building.typeId] || 'SITE'} L${building.level}`;
  const isRyokan = building.typeId === 'ryokan_inn';
  const isPagoda = building.typeId === 'matcha_pavilion' && building.level >= 2;
  const topOffset = isRyokan
    ? 58 + building.level * 25
    : isPagoda
      ? 60 + (building.level - 1) * 7
      : 48 + (building.level - 1) * 8;
  const bx = building.slotId === 5 ? x - 16 : x;
  const by = y - topOffset;

  ctx.save();
  ctx.font = '900 9px "Segoe UI", sans-serif';
  const w = Math.max(42, ctx.measureText(label).width + 10);
  ctx.fillStyle = building.level === 3 ? '#f59e0b' : 'rgba(253, 249, 240, 0.96)';
  ctx.strokeStyle = building.level === 3 ? '#78350f' : '#1e293b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(bx - w / 2, by - 8, w, 15, 4.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = building.level === 3 ? '#1e1b18' : '#1e293b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx, by);
  ctx.restore();
}

export function drawBuildingBadges(ctx, state) {
  for (const bld of state.buildings) {
    const slot = TERRACE_SLOTS[bld.slotId];
    if (!slot) continue;
    const p = isoToScreen(slot.col, slot.row, slot.elev);
    drawLevelBadge(ctx, p.x, p.y, bld);
  }
}

export function drawSortedBuildings(ctx, state) {
  const list = [...state.buildings].sort((a, b) => {
    const sa = TERRACE_SLOTS[a.slotId];
    const sb = TERRACE_SLOTS[b.slotId];
    return sortDepth(sa.col, sa.row, sa.elev) - sortDepth(sb.col, sb.row, sb.elev);
  });

  for (const bld of list) {
    const slot = TERRACE_SLOTS[bld.slotId];
    if (!slot) continue;
    const p = isoToScreen(slot.col, slot.row, slot.elev);

    ctx.save();
    ctx.fillStyle = 'rgba(20, 34, 44, 0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 8, 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(p.x, p.y);
    ctx.scale(1.16, 1.16);
    ctx.translate(-p.x, -p.y);

    if (bld.typeId === 'hinoki_bath') drawHinokiBath(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'matcha_pavilion') drawMatchaPavilion(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'izakaya_hearth') drawIzakayaHearth(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'geyser_valve') drawGeyserValve(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'bamboo_spa') drawBambooSpa(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'herbal_glasshouse') drawHerbalGlasshouse(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'gondola_depot') drawGondolaDepot(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'maple_shrine') drawMapleShrine(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'ryokan_inn') drawRyokanInn(ctx, p.x, p.y, bld.level);
    ctx.restore();
  }
}
