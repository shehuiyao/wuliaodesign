import { useRef, useCallback } from 'react';
import type Konva from 'konva';
import { useCanvasStore } from '../stores/canvasStore';

export function useCanvasNavigation(stageRef: React.RefObject<Konva.Stage | null>) {
  const spaceDown = useRef(false);
  const dragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const { zoom, panX, panY, setZoom, setPan } = useCanvasStore.getState();
    const stage = stageRef.current;
    if (!stage) return;

    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const factor = 0.1;
    const newZoom = Math.max(0.1, Math.min(5, zoom + direction * factor));

    // Zoom toward pointer position
    const mousePointTo = {
      x: (pointer.x - panX) / zoom,
      y: (pointer.y - panY) / zoom,
    };
    const newPanX = pointer.x - mousePointTo.x * newZoom;
    const newPanY = pointer.y - mousePointTo.y * newZoom;

    setZoom(newZoom);
    setPan(newPanX, newPanY);
  }, [stageRef]);

  // Space + drag to pan
  const onKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.code === 'Space' && !e.repeat) {
      spaceDown.current = true;
      document.body.style.cursor = 'grab';
    }
  }, []);

  const onKeyUp = useCallback((e: KeyboardEvent) => {
    if (e.code === 'Space') {
      spaceDown.current = false;
      dragging.current = false;
      document.body.style.cursor = '';
    }
  }, []);

  // Attach keyboard listeners
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
  }

  const handleSpacePan = {
    onMouseDown: useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
      if (!spaceDown.current) return;
      e.evt.preventDefault();
      dragging.current = true;
      lastPos.current = { x: e.evt.clientX, y: e.evt.clientY };
      document.body.style.cursor = 'grabbing';
    }, []),

    onMouseMove: useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
      if (!dragging.current) return;
      const { panX, panY, setPan } = useCanvasStore.getState();
      const dx = e.evt.clientX - lastPos.current.x;
      const dy = e.evt.clientY - lastPos.current.y;
      setPan(panX + dx, panY + dy);
      lastPos.current = { x: e.evt.clientX, y: e.evt.clientY };
    }, []),

    onMouseUp: useCallback(() => {
      dragging.current = false;
      document.body.style.cursor = spaceDown.current ? 'grab' : '';
    }, []),
  };

  return { handleWheel, handleSpacePan };
}
