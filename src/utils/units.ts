const DEFAULT_DPI = 96;

export function mmToPx(mm: number, dpi: number = DEFAULT_DPI): number {
  return mm * (dpi / 25.4);
}

export function pxToMm(px: number, dpi: number = DEFAULT_DPI): number {
  return px * (25.4 / dpi);
}

export function roundMm(mm: number): number {
  return Math.round(mm * 10) / 10;
}
