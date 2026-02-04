import { useCanvasStore } from '../../stores/canvasStore';
import { useElementStore } from '../../stores/elementStore';
import { useFileSystem } from '../../hooks/useFileSystem';
import type { ToolType } from '../../types/elements';

const tools: { type: ToolType; label: string }[] = [
  { type: 'select', label: '选择' },
  { type: 'text', label: '文字' },
  { type: 'image', label: '图片' },
  { type: 'rect', label: '矩形' },
  { type: 'circle', label: '圆形' },
  { type: 'line', label: '线条' },
];

export function Toolbar() {
  const activeTool = useElementStore((s) => s.activeTool);
  const setActiveTool = useElementStore((s) => s.setActiveTool);
  const config = useCanvasStore((s) => s.config);
  const zoom = useCanvasStore((s) => s.zoom);
  const setZoom = useCanvasStore((s) => s.setZoom);
  const fitToScreen = useCanvasStore((s) => s.fitToScreen);
  const { saveFile, openFile } = useFileSystem();

  return (
    <div style={{
      height: 'var(--toolbar-height)',
      minHeight: 44,
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 12px',
      gap: 4,
    }}>
      {/* File operations */}
      <button onClick={openFile} title="打开 (Ctrl+O)">打开</button>
      <button onClick={saveFile} title="保存 (Ctrl+S)" disabled={!config}>保存</button>

      <div style={{ width: 1, height: 24, background: 'var(--color-border)', margin: '0 8px' }} />

      {/* Tools */}
      {config && tools.map((t) => (
        <button
          key={t.type}
          className={activeTool === t.type ? 'active' : ''}
          onClick={() => setActiveTool(t.type)}
        >
          {t.label}
        </button>
      ))}

      <div style={{ flex: 1 }} />

      {/* Zoom controls */}
      {config && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button onClick={() => setZoom(zoom - 0.1)} title="缩小">−</button>
          <span style={{ minWidth: 48, textAlign: 'center', fontSize: 12 }}>
            {Math.round(zoom * 100)}%
          </span>
          <button onClick={() => setZoom(zoom + 0.1)} title="放大">+</button>
          <button onClick={() => {
            const el = document.querySelector('[data-canvas-viewport]');
            if (el) fitToScreen(el.clientWidth, el.clientHeight);
          }} title="适合屏幕 (Ctrl+0)">适合</button>
        </div>
      )}
    </div>
  );
}
