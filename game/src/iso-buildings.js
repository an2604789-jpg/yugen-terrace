import { TERRACE_SLOTS } from './config.js';
import { drawIsoBox, drawIsoPyramidRoof, isoToScreen, sortDepth, traceDiamond } from './iso-math.js';

function drawLanternGlow(ctx, x, y, r = 24, color = 'rgba(255, 200, 90, 0.42)') {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawHinokiBath(ctx, x, y, lvl, state) {
  drawIsoBox(ctx, x, y + 2, 40, 20, 8, { top: '#5a4332', left: '#34241a', right: '#483225' });
  // Glowing turquoise hot-spring mineral pool
  traceDiamond(ctx, x + 6, y - 6, 26, 13);
  ctx.fillStyle = state.thermal.status === 'COLD' ? '#5899c4' : '#2ec4b6';
  ctx.fill();
  ctx.strokeStyle = '#9aa8b8';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Back bathhouse cabin
  const h = 18 + (lvl - 1) * 5;
  drawIsoBox(ctx, x - 12, y - 4, 20, 11, h, { top: '#8c5a3c', left: '#563624', right: '#6e452f' });
  drawIsoPyramidRoof(ctx, x - 12, y - 4 - h, 24, 13, 14, { left: '#c85a3a', right: '#e76f51', ridge: '#ffd166' });
  drawLanternGlow(ctx, x - 2, y - 14, 24);
  if (lvl >= 2) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 16, y - 15, 7, 8);
  }
}

function drawMatchaPavilion(ctx, x, y, lvl) {
  // Jade koi basin below pavilion
  traceDiamond(ctx, x, y + 2, 38, 19);
  ctx.fillStyle = '#1b6d68';
  ctx.fill();
  ctx.strokeStyle = '#6ccff6';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const h = 20 + (lvl - 1) * 6;
  drawIsoBox(ctx, x, y - 2, 24, 12, h, { top: '#e9d8b4', left: '#a8926d', right: '#cbb48c' });
  // Multi-tiered emerald pagoda roof
  drawIsoPyramidRoof(ctx, x, y - 2 - h, 31, 16, 14, { left: '#1a847a', right: '#2ec4b6', ridge: '#f4d58d' });
  if (lvl >= 2) {
    drawIsoPyramidRoof(ctx, x, y - 14 - h, 20, 11, 12, { left: '#239e92', right: '#3dd598', ridge: '#ffd166' });
  }
  drawLanternGlow(ctx, x, y - 10, 26);
}

function drawIzakayaHearth(ctx, x, y, lvl, state) {
  const h = 22 + (lvl - 1) * 5;
  drawIsoBox(ctx, x, y + 2, 30, 15, h, { top: '#783c30', left: '#49221c', right: '#5e2d24' });
  // Glowing orange noren & dining hearth windows
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(x + 4, y - h * 0.65, 13, 9);
  ctx.fillStyle = '#d62828';
  ctx.fillRect(x - 15, y - h * 0.55, 11, 7);

  drawIsoPyramidRoof(ctx, x, y + 2 - h, 34, 17, 15, { left: '#6d232c', right: '#9b2c38', ridge: '#f4d58d' });
  // Brick chimney
  drawIsoBox(ctx, x + 14, y - h - 2, 6, 3, 18 + Math.sin(state.simTime * 5) * 0, {
    top: '#8c4438',
    left: '#52251e',
    right: '#6c3228',
  });
  drawLanternGlow(ctx, x + 6, y - 10, 26, 'rgba(255, 159, 67, 0.45)');
}

function drawGeyserValve(ctx, x, y, lvl, state) {
  drawIsoBox(ctx, x, y + 2, 34, 17, 12, { top: '#4a5568', left: '#2d3748', right: '#3d485c' });
  const h = 20 + (lvl - 1) * 5;
  // Riveted copper boiler core
  drawIsoBox(ctx, x - 4, y - 6, 18, 9, h, { top: '#d98a3c', left: '#8c4d1f', right: '#b86c29' });
  // Twin brass exhaust pipes
  drawIsoBox(ctx, x + 14, y - 8, 5, 3, h + 14, { top: '#f4d58d', left: '#8b6d32', right: '#b59044' });

  // Rotating brass valve handwheel
  const wheelX = x - 15;
  const wheelY = y - 14;
  const ang = state.simTime * (state.valveMode === 'surge' ? 4.5 : 2.1);
  ctx.save();
  ctx.translate(wheelX, wheelY);
  ctx.rotate(ang);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.moveTo(0, -8);
  ctx.lineTo(0, 8);
  ctx.stroke();
  ctx.restore();

  // Glowing pressure gauge jewel
  ctx.fillStyle = state.thermal.status === 'COLD' ? '#6ccff6' : '#3dd598';
  ctx.beginPath();
  ctx.arc(x + 4, y - 14, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBambooSpa(ctx, x, y, lvl) {
  traceDiamond(ctx, x, y + 2, 36, 18);
  ctx.fillStyle = '#334d44';
  ctx.fill();

  const h = 18 + (lvl - 1) * 5;
  drawIsoBox(ctx, x + 4, y, 22, 11, h, { top: '#6fa87a', left: '#396344', right: '#51855e' });
  drawIsoPyramidRoof(ctx, x + 4, y - h, 26, 13, 13, { left: '#2c7858', right: '#3dd598', ridge: '#f4d58d' });

  // Tall bamboo stalks framing left side
  ctx.strokeStyle = '#52b788';
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 4; i += 1) {
    const bx = x - 24 + i * 5;
    ctx.beginPath();
    ctx.moveTo(bx, y + 2);
    ctx.lineTo(bx - 1, y - 28 - (i % 2) * 8);
    ctx.stroke();
  }
  drawLanternGlow(ctx, x + 6, y - 10, 22, 'rgba(61, 213, 152, 0.35)');
}

function drawHerbalGlasshouse(ctx, x, y, lvl) {
  const h = 22 + (lvl - 1) * 5;
  drawIsoBox(ctx, x, y + 2, 32, 16, 7, { top: '#4a6056', left: '#2c3d35', right: '#3a5046' });

  // Translucent emerald glass conservatory walls
  drawIsoBox(ctx, x, y - 4, 28, 14, h, {
    top: 'rgba(149, 213, 178, 0.72)',
    left: 'rgba(64, 145, 108, 0.65)',
    right: 'rgba(116, 198, 157, 0.72)',
    stroke: '#f4d58d',
  });
  drawIsoPyramidRoof(ctx, x, y - 4 - h, 30, 15, 14, {
    left: 'rgba(82, 183, 136, 0.85)',
    right: 'rgba(149, 213, 178, 0.9)',
    ridge: '#ffd166',
  });

  // Glowing golden yuzu citrus inside glass
  drawLanternGlow(ctx, x, y - 15, 28, 'rgba(149, 213, 178, 0.5)');
  ctx.fillStyle = '#f3a738';
  ctx.beginPath();
  ctx.arc(x - 6, y - 12, 3.2, 0, Math.PI * 2);
  ctx.arc(x + 7, y - 16, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawGondolaDepot(ctx, x, y, lvl, state) {
  const h = 22 + (lvl - 1) * 5;
  drawIsoBox(ctx, x, y + 2, 32, 16, h, { top: '#4b6584', left: '#2b3b4e', right: '#3b516b' });
  drawIsoPyramidRoof(ctx, x, y + 2 - h, 35, 17, 12, { left: '#2d6a9f', right: '#4ea8de', ridge: '#ffd166' });

  // Spinning bullwheel overhead
  const wx = x;
  const wy = y - h - 13;
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(state.simTime * 1.8);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
  ctx.moveTo(-12, 0);
  ctx.lineTo(12, 0);
  ctx.stroke();
  ctx.restore();
  drawLanternGlow(ctx, x + 8, y - 8, 24);
}

function drawMapleShrine(ctx, x, y, lvl) {
  traceDiamond(ctx, x, y + 2, 38, 19);
  ctx.fillStyle = '#5c4138';
  ctx.fill();

  // Shrine sanctuary pavilion
  const h = 18 + (lvl - 1) * 5;
  drawIsoBox(ctx, x + 6, y - 3, 20, 10, h, { top: '#f8f3e8', left: '#b5a898', right: '#d8cbb8' });
  drawIsoPyramidRoof(ctx, x + 6, y - 3 - h, 26, 13, 15, { left: '#b52845', right: '#ef476f', ridge: '#ffd166' });

  // Vermilion Torii gate in foreground
  ctx.save();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(x - 21, y - 20, 4, 24);
  ctx.fillRect(x - 7, y - 16, 4, 24);
  ctx.fillRect(x - 26, y - 22, 27, 4.5);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x - 24, y - 25, 23, 3);
  ctx.restore();

  // Crimson maple canopy
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc(x + 22, y - 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3a738';
  ctx.beginPath();
  ctx.arc(x + 17, y - 27, 7, 0, Math.PI * 2);
  ctx.fill();
  drawLanternGlow(ctx, x, y - 16, 28, 'rgba(255, 209, 102, 0.5)');
}

function drawRyokanInn(ctx, x, y, lvl) {
  const tiers = lvl + 1;
  let curY = y + 2;
  for (let t = 0; t < tiers; t += 1) {
    const scale = 1 - t * 0.16;
    const rw = Math.round(34 * scale);
    const rh = Math.round(17 * scale);
    const h = 16;
    drawIsoBox(ctx, x, curY, rw, rh, h, { top: '#d4a373', left: '#6c4830', right: '#8c5e3f' });
    // Warm amber lit shoji windows on every balcony
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - rw * 0.55, curY - h * 0.72, Math.max(4, rw * 0.25), 6);
    ctx.fillRect(x + rw * 0.22, curY - h * 0.72, Math.max(4, rw * 0.25), 6);
    drawIsoPyramidRoof(ctx, x, curY - h, rw + 5, rh + 3, 11, {
      left: '#2b3e56',
      right: '#3d5878',
      ridge: '#ffd166',
    });
    curY -= h + 7;
  }
  drawLanternGlow(ctx, x, y - 18, 34, 'rgba(255, 209, 102, 0.52)');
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
  const topOffset = isRyokan ? 42 + building.level * 22 : 34 + (building.level - 1) * 7;
  const bx = building.slotId === 5 ? x - 12 : x;
  const by = y - topOffset;

  ctx.save();
  ctx.font = '900 8.5px "Segoe UI", sans-serif';
  const w = Math.max(40, ctx.measureText(label).width + 10);
  ctx.fillStyle = building.level === 3 ? '#ffd166' : 'rgba(12, 20, 32, 0.9)';
  ctx.strokeStyle = building.level === 3 ? '#fff' : '#f4d58d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx - w / 2, by - 8, w, 14, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = building.level === 3 ? '#101a28' : '#ffd166';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx, by - 0.5);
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

    // Subtle ground shadow
    ctx.save();
    ctx.fillStyle = 'rgba(5, 10, 18, 0.45)';
    ctx.beginPath();
    ctx.ellipse(p.x + 2, p.y + 6, 38, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (bld.typeId === 'hinoki_bath') drawHinokiBath(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'matcha_pavilion') drawMatchaPavilion(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'izakaya_hearth') drawIzakayaHearth(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'geyser_valve') drawGeyserValve(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'bamboo_spa') drawBambooSpa(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'herbal_glasshouse') drawHerbalGlasshouse(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'gondola_depot') drawGondolaDepot(ctx, p.x, p.y, bld.level, state);
    else if (bld.typeId === 'maple_shrine') drawMapleShrine(ctx, p.x, p.y, bld.level);
    else if (bld.typeId === 'ryokan_inn') drawRyokanInn(ctx, p.x, p.y, bld.level);
  }
}
