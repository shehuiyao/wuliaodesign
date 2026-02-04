import { useRef, useEffect } from 'react';
import { Transformer } from 'react-konva';
import type Konva from 'konva';
import { useElementStore } from '../../stores/elementStore';
import { useHistoryStore } from '../../stores/historyStore';
import { pxToMm, mmToPx, roundMm } from '../../utils/units';

interface TransformHandlerProps {
  selectedIds: string[];
  stageRef: React.RefObject<Konva.Stage | null>;
}

export function TransformHandler({ selectedIds, stageRef }: TransformHandlerProps) {
  const trRef = useRef<Konva.Transformer>(null);
  const updateElement = useElementStore((s) => s.updateElement);
  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);

  useEffect(() => {
    const tr = trRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;

    const nodes = selectedIds
      .map((id) => stage.findOne(`#${id}`))
      .filter(Boolean) as Konva.Node[];

    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedIds, stageRef]);

  const handleTransformEnd = () => {
    const stage = stageRef.current;
    if (!stage) return;

    selectedIds.forEach((id) => {
      const node = stage.findOne(`#${id}`);
      if (!node) return;

      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      updateElement(id, {
        x: roundMm(pxToMm(node.x())),
        y: roundMm(pxToMm(node.y())),
        width: roundMm(pxToMm(node.width() * scaleX)),
        height: roundMm(pxToMm(node.height() * scaleY)),
        rotation: Math.round(node.rotation()),
      });

      node.scaleX(1);
      node.scaleY(1);
    });
  };

  const handleDragEnd = () => {
    const stage = stageRef.current;
    if (!stage) return;

    selectedIds.forEach((id) => {
      const node = stage.findOne(`#${id}`);
      if (!node) return;

      updateElement(id, {
        x: roundMm(pxToMm(node.x())),
        y: roundMm(pxToMm(node.y())),
      });
    });
  };

  if (selectedIds.length === 0) return null;

  return (
    <Transformer
      ref={trRef}
      rotateEnabled
      enabledAnchors={[
        'top-left', 'top-right', 'bottom-left', 'bottom-right',
        'middle-left', 'middle-right', 'top-center', 'bottom-center',
      ]}
      boundBoxFunc={(oldBox, newBox) => {
        if (Math.abs(newBox.width) < 5 || Math.abs(newBox.height) < 5) return oldBox;
        return newBox;
      }}
      onTransformStart={pushSnapshot}
      onTransformEnd={handleTransformEnd}
      onDragStart={pushSnapshot}
      onDragEnd={handleDragEnd}
    />
  );
}
