import { useRef, useCallback, useEffect, useState } from 'react';
import { Stage, Layer } from 'react-konva';
import type Konva from 'konva';
import { useCanvasStore } from '../../stores/canvasStore';
import { useElementStore } from '../../stores/elementStore';
import { useHistoryStore } from '../../stores/historyStore';
import { useCanvasNavigation } from '../../hooks/useCanvasNavigation';
import { CanvasGrid } from './CanvasGrid';
import { AlignGuides } from './AlignGuides';
import { TransformHandler } from './TransformHandler';
import { TextElementComp } from '../Elements/TextElement';
import { ImageElementComp } from '../Elements/ImageElement';
import { ShapeElementComp } from '../Elements/ShapeElement';
import { mmToPx, pxToMm } from '../../utils/units';

export function CanvasStage() {
  const stageRef = useRef<Konva.Stage>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const config = useCanvasStore((s) => s.config)!;
  const zoom = useCanvasStore((s) => s.zoom);
  const panX = useCanvasStore((s) => s.panX);
  const panY = useCanvasStore((s) => s.panY);
  const elements = useElementStore((s) => s.elements);
  const selectedIds = useElementStore((s) => s.selectedIds);
  const clearSelection = useElementStore((s) => s.clearSelection);
  const activeTool = useElementStore((s) => s.activeTool);
  const addElement = useElementStore((s) => s.addElement);
  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);

  const canvasWidthPx = mmToPx(config.width);
  const canvasHeightPx = mmToPx(config.height);

  const { handleWheel, handleSpacePan } = useCanvasNavigation(stageRef);

  // Resize observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fit to screen on first render
  useEffect(() => {
    const fitToScreen = useCanvasStore.getState().fitToScreen;
    fitToScreen(size.width, size.height);
  }, [size.width, size.height]);

  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    // Consider click "on empty" if it's on the stage background, or on the grid layer elements (canvas bg, guide lines)
    const target = e.target;
    const isStage = target === target.getStage();
    const isGridLayer = target.getParent()?.attrs?.name === 'grid-layer';
    const clickedOnEmpty = isStage || isGridLayer;

    if (clickedOnEmpty) {
      if (activeTool === 'select') {
        clearSelection();
        return;
      }
      // Create element at click position
      const stage = stageRef.current;
      if (!stage) return;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;
      const x = (pointer.x - panX) / zoom;
      const y = (pointer.y - panY) / zoom;
      const xMm = pxToMm(x);
      const yMm = pxToMm(y);
      const id = crypto.randomUUID();

      pushSnapshot();

      if (activeTool === 'text') {
        addElement({
          id, type: 'text', x: xMm, y: yMm, width: 60, height: 15,
          rotation: 0, zIndex: 0, visible: true, locked: false,
          props: { text: '双击编辑', fontSize: 16, fontFamily: 'sans-serif', fill: '#000000', align: 'left', fontStyle: 'normal', lineHeight: 1.2 },
        });
        useElementStore.getState().selectElement(id);
        useElementStore.getState().setActiveTool('select');
      } else if (activeTool === 'rect') {
        addElement({
          id, type: 'shape', x: xMm, y: yMm, width: 40, height: 30,
          rotation: 0, zIndex: 0, visible: true, locked: false,
          props: { shapeType: 'rect', fill: '#4a9eff33', stroke: '#4a9eff', strokeWidth: 0.3, cornerRadius: 0, opacity: 1 },
        });
        useElementStore.getState().selectElement(id);
        useElementStore.getState().setActiveTool('select');
      } else if (activeTool === 'circle') {
        addElement({
          id, type: 'shape', x: xMm, y: yMm, width: 30, height: 30,
          rotation: 0, zIndex: 0, visible: true, locked: false,
          props: { shapeType: 'circle', fill: '#ff6b6b33', stroke: '#ff6b6b', strokeWidth: 0.3, cornerRadius: 0, opacity: 1 },
        });
        useElementStore.getState().selectElement(id);
        useElementStore.getState().setActiveTool('select');
      } else if (activeTool === 'line') {
        addElement({
          id, type: 'shape', x: xMm, y: yMm, width: 50, height: 0.5,
          rotation: 0, zIndex: 0, visible: true, locked: false,
          props: { shapeType: 'line', fill: '', stroke: '#000000', strokeWidth: 0.3, cornerRadius: 0, opacity: 1 },
        });
        useElementStore.getState().selectElement(id);
        useElementStore.getState().setActiveTool('select');
      } else if (activeTool === 'image') {
        // Trigger file picker
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/jpeg,image/png,image/svg+xml';
        input.onchange = () => {
          const file = input.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const imgId = crypto.randomUUID();
              const ratio = img.width / img.height;
              const w = config.width * 0.5;
              const h = w / ratio;
              pushSnapshot();
              addElement({
                id: imgId, type: 'image', x: xMm, y: yMm, width: w, height: h,
                rotation: 0, zIndex: 0, visible: true, locked: false,
                props: { src: reader.result as string, originalWidth: img.width, originalHeight: img.height, opacity: 1 },
              });
              useElementStore.getState().selectElement(imgId);
              useElementStore.getState().setActiveTool('select');
            };
            img.src = reader.result as string;
          };
          reader.readAsDataURL(file);
        };
        input.click();
      }
    }
  }, [activeTool, clearSelection, addElement, pushSnapshot, zoom, panX, panY, config.width]);

  const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div ref={containerRef} data-canvas-viewport style={{ width: '100%', height: '100%' }}>
      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        onWheel={handleWheel}
        onClick={handleStageClick}
        onMouseDown={handleSpacePan.onMouseDown}
        onMouseMove={handleSpacePan.onMouseMove}
        onMouseUp={handleSpacePan.onMouseUp}
        style={{ cursor: activeTool !== 'select' ? 'crosshair' : undefined }}
      >
        {/* Grid layer - static guides */}
        <Layer name="grid-layer" x={panX} y={panY} scaleX={zoom} scaleY={zoom} listening={false}>
          <CanvasGrid
            canvasWidth={canvasWidthPx}
            canvasHeight={canvasHeightPx}
            bleed={mmToPx(config.bleed)}
          />
        </Layer>

        {/* Elements layer */}
        <Layer x={panX} y={panY} scaleX={zoom} scaleY={zoom}>
          {sortedElements.map((el) => {
            if (!el.visible) return null;
            switch (el.type) {
              case 'text':
                return <TextElementComp key={el.id} element={el} />;
              case 'image':
                return <ImageElementComp key={el.id} element={el} />;
              case 'shape':
                return <ShapeElementComp key={el.id} element={el} />;
              default:
                return null;
            }
          })}
          <TransformHandler selectedIds={selectedIds} stageRef={stageRef} />
        </Layer>

        {/* Align guides layer */}
        <Layer x={panX} y={panY} scaleX={zoom} scaleY={zoom} listening={false}>
          <AlignGuides />
        </Layer>
      </Stage>
    </div>
  );
}
