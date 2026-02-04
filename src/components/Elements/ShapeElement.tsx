import { Rect, Circle, Line } from 'react-konva';
import type { ShapeElement } from '../../types/elements';
import { useElementStore } from '../../stores/elementStore';
import { mmToPx } from '../../utils/units';

interface Props {
  element: ShapeElement;
}

export function ShapeElementComp({ element }: Props) {
  const selectElement = useElementStore((s) => s.selectElement);
  const { shapeType, fill, stroke, strokeWidth, cornerRadius, opacity } = element.props;

  const x = mmToPx(element.x);
  const y = mmToPx(element.y);
  const w = mmToPx(element.width);
  const h = mmToPx(element.height);
  const sw = mmToPx(strokeWidth);

  const common = {
    id: element.id,
    rotation: element.rotation,
    opacity,
    draggable: true,
    onClick: () => selectElement(element.id),
    onTap: () => selectElement(element.id),
  };

  if (shapeType === 'rect') {
    return (
      <Rect
        {...common}
        x={x} y={y} width={w} height={h}
        fill={fill || undefined}
        stroke={stroke} strokeWidth={sw}
        cornerRadius={mmToPx(cornerRadius)}
      />
    );
  }

  if (shapeType === 'circle') {
    return (
      <Circle
        {...common}
        x={x + w / 2} y={y + h / 2}
        radiusX={w / 2} radiusY={h / 2}
        fill={fill || undefined}
        stroke={stroke} strokeWidth={sw}
      />
    );
  }

  if (shapeType === 'line') {
    return (
      <Line
        {...common}
        x={x} y={y}
        points={[0, 0, w, 0]}
        stroke={stroke} strokeWidth={sw}
      />
    );
  }

  return null;
}
