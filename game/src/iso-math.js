import { TERRACE_SLOTS } from './config.js';

export const ISO_ORIGIN_X = 544;
export const ISO_ORIGIN_Y = 222;
export const HALF_W = 63;
export const HALF_H = 31.5;
export const ELEV_PX = 46;

export function isoToScreen(col, row, elev = 0) {
  return {
    x: ISO_ORIGIN_X + (col - row) * HALF_W,
    y: ISO_ORIGIN_Y + (col + row) * HALF_H - elev * ELEV_PX,
  };
}

export function sortDepth(col, row, elev = 0) {
  return col + row + elev * 0.04;
}

export function screenToSlot(mx, my) {
  let bestSlot = null;
  let bestDist = Infinity;
  for (const slot of TERRACE_SLOTS) {
    const p = isoToScreen(slot.col, slot.row, slot.elev);
    const dx = Math.abs(mx - p.x) / 56;
    const dy = Math.abs(my - p.y) / 30;
    const manhattan = dx + dy;
    if (manhattan <= 1.15 && manhattan < bestDist) {
      bestDist = manhattan;
      bestSlot = slot;
    }
  }
  return bestSlot;
}

export function traceDiamond(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
}

export function drawIsoBox(ctx, cx, cy, rx, ry, h, colors) {
  const { top, left, right, stroke = 'rgba(20, 28, 40, 0.78)' } = colors;
  const topY = cy - h;

  ctx.beginPath();
  ctx.moveTo(cx - rx, topY);
  ctx.lineTo(cx, topY + ry);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = left;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + rx, topY);
  ctx.lineTo(cx, topY + ry);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx + rx, cy);
  ctx.closePath();
  ctx.fillStyle = right;
  ctx.fill();
  ctx.stroke();

  traceDiamond(ctx, cx, topY, rx, ry);
  ctx.fillStyle = top;
  ctx.fill();
  ctx.stroke();
}

export function drawIsoPyramidRoof(ctx, cx, cy, rx, ry, peakH, colors) {
  drawCurvedKawaraRoof(ctx, cx, cy, rx, ry, peakH, colors);
}

/**
 * Draws an upturned Japanese kawara / irimoya roof with strong daylight contrast, tile ribs, and ridge finial.
 */
export function drawCurvedKawaraRoof(ctx, cx, cy, rx, ry, peakH, opts = {}) {
  const {
    left = '#2c3d55',
    right = '#486588',
    ridge = '#ffe399',
    stroke = 'rgba(16, 24, 36, 0.88)',
    ribs = 4,
    finial = false,
  } = opts;

  const peakY = cy - peakH;
  const tipLx = cx - rx * 1.1;
  const tipLy = cy - 2;
  const tipRx = cx + rx * 1.1;
  const tipRy = cy - 2;
  const frontX = cx;
  const frontY = cy + ry * 1.06;

  ctx.save();
  // Crisp directional under-eave cast shadow on walls below
  ctx.fillStyle = 'rgba(14, 22, 34, 0.34)';
  ctx.beginPath();
  ctx.moveTo(tipLx + 3, tipLy + 5);
  ctx.lineTo(frontX, frontY + 5);
  ctx.lineTo(tipRx - 3, tipRy + 5);
  ctx.lineTo(frontX, frontY);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.quadraticCurveTo(cx - rx * 0.48, peakY + peakH * 0.62, tipLx, tipLy);
  ctx.quadraticCurveTo(cx - rx * 0.45, cy + ry * 0.65, frontX, frontY);
  ctx.closePath();
  ctx.fillStyle = left;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.35;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.quadraticCurveTo(cx + rx * 0.48, peakY + peakH * 0.62, tipRx, tipRy);
  ctx.quadraticCurveTo(cx + rx * 0.45, cy + ry * 0.65, frontX, frontY);
  ctx.closePath();
  ctx.fillStyle = right;
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 1;
  for (let i = 1; i < ribs; i += 1) {
    const t = i / ribs;
    ctx.beginPath();
    ctx.moveTo(cx, peakY + 2);
    ctx.lineTo(tipLx + (frontX - tipLx) * t, tipLy + (frontY - tipLy) * t);
    ctx.moveTo(cx, peakY + 2);
    ctx.lineTo(frontX + (tipRx - frontX) * t, frontY + (tipRy - frontY) * t);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.28, peakY + 2);
  ctx.lineTo(cx, peakY - 1.5);
  ctx.lineTo(cx + rx * 0.28, peakY + 2);
  ctx.moveTo(cx, peakY);
  ctx.lineTo(frontX, frontY);
  ctx.strokeStyle = ridge;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (finial) {
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#6e4107';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, peakY - 3, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawShojiGrid(ctx, x, y, w, h, cols = 3, rows = 2, glowColor = '#fff2c9') {
  ctx.save();
  ctx.fillStyle = glowColor;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = '#3b2416';
  ctx.lineWidth = 1.15;
  ctx.strokeRect(x, y, w, h);
  for (let c = 1; c < cols; c += 1) {
    const lx = x + (w * c) / cols;
    ctx.beginPath();
    ctx.moveTo(lx, y);
    ctx.lineTo(lx, y + h);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r += 1) {
    const ly = y + (h * r) / rows;
    ctx.beginPath();
    ctx.moveTo(x, ly);
    ctx.lineTo(x + w, ly);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWarmLightPool(ctx, x, y, rx = 24, ry = 12, alpha = 0.2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(1, rx));
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
  g.addColorStop(0, `rgba(255, 224, 130, ${alpha})`);
  g.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHangingLantern(ctx, x, y, color = '#d62828') {
  ctx.save();
  ctx.fillStyle = '#241811';
  ctx.fillRect(x - 0.8, y - 2, 1.6, 2.5);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#241811';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(x, y + 3.2, 2.8, 3.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe28a';
  ctx.beginPath();
  ctx.arc(x, y + 3.2, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
