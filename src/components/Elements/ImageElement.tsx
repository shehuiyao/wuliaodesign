import { useRef, useEffect, useState } from 'react';
import { Image as KonvaImage, Rect, Text } from 'react-konva';
import type { ImageElement } from '../../types/elements';
import { useElementStore } from '../../stores/elementStore';
import { mmToPx } from '../../utils/units';

interface Props {
  element: ImageElement;
}

export function ImageElementComp({ element }: Props) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState(false);
  const selectElement = useElementStore((s) => s.selectElement);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => { setImage(img); setError(false); };
    img.onerror = () => setError(true);
    img.src = element.props.src;
  }, [element.props.src]);

  const x = mmToPx(element.x);
  const y = mmToPx(element.y);
  const w = mmToPx(element.width);
  const h = mmToPx(element.height);

  if (error) {
    return (
      <>
        <Rect
          id={element.id}
          x={x} y={y} width={w} height={h}
          rotation={element.rotation}
          fill="#f5f5f5" stroke="#ddd" strokeWidth={1}
          draggable
          onClick={() => selectElement(element.id)}
        />
        <Text
          x={x} y={y + h / 2 - 8} width={w}
          text="图片加载失败" fontSize={12} fill="#999" align="center"
          listening={false}
        />
      </>
    );
  }

  if (!image) return null;

  return (
    <KonvaImage
      id={element.id}
      image={image}
      x={x} y={y} width={w} height={h}
      rotation={element.rotation}
      opacity={element.props.opacity}
      draggable
      onClick={() => selectElement(element.id)}
      onTap={() => selectElement(element.id)}
    />
  );
}
