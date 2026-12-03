import { TERRACE_SLOTS } from './config.js';

export const ISO_ORIGIN_X = 560;
export const ISO_ORIGIN_Y = 236;
export const HALF_W = 54;
export const HALF_H = 27;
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
    const dx = Math.abs(mx - p.x) / 48;
    const dy = Math.abs(my - p.y) / 26;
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
  const { top, left, right, stroke = 'rgba(10,16,26,0.65)' } = colors;
  const topY = cy - h;

  // Left shaded wall
  ctx.beginPath();
  ctx.moveTo(cx - rx, topY);
  ctx.lineTo(cx, topY + ry);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = left;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Right lit wall
  ctx.beginPath();
  ctx.moveTo(cx + rx, topY);
  ctx.lineTo(cx, topY + ry);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx + rx, cy);
  ctx.closePath();
  ctx.fillStyle = right;
  ctx.fill();
  ctx.stroke();

  // Top roof / cap diamond
  traceDiamond(ctx, cx, topY, rx, ry);
  ctx.fillStyle = top;
  ctx.fill();
  ctx.stroke();
}

export function drawIsoPyramidRoof(ctx, cx, cy, rx, ry, peakH, colors) {
  const { left, right, ridge = '#f4d58d', stroke = 'rgba(12,18,28,0.75)' } = colors;
  const peakY = cy - peakH;

  // Left roof slope
  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.lineTo(cx - rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.closePath();
  ctx.fillStyle = left;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Right roof slope
  ctx.beginPath();
  ctx.moveTo(cx, peakY);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.closePath();
  ctx.fillStyle = right;
  ctx.fill();
  ctx.stroke();

  // Back-left slope visible edge highlight
  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.35, cy - ry * 0.65);
  ctx.lineTo(cx, peakY);
  ctx.lineTo(cx + rx * 0.35, cy - ry * 0.65);
  ctx.strokeStyle = ridge;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}
