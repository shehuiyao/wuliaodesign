import { Rect, Line } from 'react-konva';

interface CanvasGridProps {
  canvasWidth: number;
  canvasHeight: number;
  bleed: number;
}

export function CanvasGrid({ canvasWidth, canvasHeight, bleed }: CanvasGridProps) {
  return (
    <>
      {/* Canvas background (white design area) */}
      <Rect x={0} y={0} width={canvasWidth} height={canvasHeight} fill="#ffffff" shadowColor="#000" shadowBlur={8} shadowOpacity={0.3} />

      {/* Bleed area - red dashed line (outside canvas) */}
      <Rect
        x={-bleed} y={-bleed}
        width={canvasWidth + bleed * 2} height={canvasHeight + bleed * 2}
        stroke="#ff4444" strokeWidth={0.5} dash={[4, 4]}
      />

      {/* Safe zone - green dashed line (inside canvas) */}
      <Rect
        x={bleed} y={bleed}
        width={canvasWidth - bleed * 2} height={canvasHeight - bleed * 2}
        stroke="#44bb44" strokeWidth={0.5} dash={[4, 4]}
      />

      {/* Center cross guides */}
      <Line
        points={[canvasWidth / 2, 0, canvasWidth / 2, canvasHeight]}
        stroke="#cccccc" strokeWidth={0.3} dash={[8, 8]}
      />
      <Line
        points={[0, canvasHeight / 2, canvasWidth, canvasHeight / 2]}
        stroke="#cccccc" strokeWidth={0.3} dash={[8, 8]}
      />
    </>
  );
}
