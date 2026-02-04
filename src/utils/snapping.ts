import type { DesignElement } from '../types/elements';
import { mmToPx } from './units';

const SNAP_THRESHOLD = 5; // px

interface SnapResult {
  x: number | null;
  y: number | null;
  guides: { points: number[] }[];
}

export function calcSnapping(
  dragging: { x: number; y: number; width: number; height: number },
  others: DesignElement[],
  canvasWidth: number,
  canvasHeight: number,
): SnapResult {
  const guides: { points: number[] }[] = [];
  let snapX: number | null = null;
  let snapY: number | null = null;

  const dxPx = mmToPx(dragging.x);
  const dyPx = mmToPx(dragging.y);
  const dwPx = mmToPx(dragging.width);
  const dhPx = mmToPx(dragging.height);

  const dCenterX = dxPx + dwPx / 2;
  const dCenterY = dyPx + dhPx / 2;
  const dRight = dxPx + dwPx;
  const dBottom = dyPx + dhPx;

  const cwPx = mmToPx(canvasWidth);
  const chPx = mmToPx(canvasHeight);

  // Check canvas center
  if (Math.abs(dCenterX - cwPx / 2) < SNAP_THRESHOLD) {
    snapX = cwPx / 2 - dwPx / 2;
    guides.push({ points: [cwPx / 2, 0, cwPx / 2, chPx] });
  }
  if (Math.abs(dCenterY - chPx / 2) < SNAP_THRESHOLD) {
    snapY = chPx / 2 - dhPx / 2;
    guides.push({ points: [0, chPx / 2, cwPx, chPx / 2] });
  }

  // Check against other elements
  for (const el of others) {
    const ex = mmToPx(el.x);
    const ey = mmToPx(el.y);
    const ew = mmToPx(el.width);
    const eh = mmToPx(el.height);

    // Left edge alignment
    if (Math.abs(dxPx - ex) < SNAP_THRESHOLD) {
      snapX = ex;
      guides.push({ points: [ex, Math.min(dyPx, ey), ex, Math.max(dBottom, ey + eh)] });
    }
    // Right edge alignment
    if (Math.abs(dRight - (ex + ew)) < SNAP_THRESHOLD) {
      snapX = ex + ew - dwPx;
      guides.push({ points: [ex + ew, Math.min(dyPx, ey), ex + ew, Math.max(dBottom, ey + eh)] });
    }
    // Top edge alignment
    if (Math.abs(dyPx - ey) < SNAP_THRESHOLD) {
      snapY = ey;
      guides.push({ points: [Math.min(dxPx, ex), ey, Math.max(dRight, ex + ew), ey] });
    }
    // Bottom edge alignment
    if (Math.abs(dBottom - (ey + eh)) < SNAP_THRESHOLD) {
      snapY = ey + eh - dhPx;
      guides.push({ points: [Math.min(dxPx, ex), ey + eh, Math.max(dRight, ex + ew), ey + eh] });
    }
  }

  return { x: snapX, y: snapY, guides };
}
