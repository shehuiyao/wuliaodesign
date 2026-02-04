import { useState } from 'react';
import { useCanvasStore } from '../../stores/canvasStore';

const presets = [
  { label: 'A4 竖版', width: 210, height: 297 },
  { label: 'A4 横版', width: 297, height: 210 },
  { label: 'A3 竖版', width: 297, height: 420 },
  { label: '名片', width: 90, height: 54 },
  { label: '海报 (500×700)', width: 500, height: 700 },
];

export function NewCanvasDialog() {
  const setConfig = useCanvasStore((s) => s.setConfig);
  const fitToScreen = useCanvasStore((s) => s.fitToScreen);
  const [width, setWidth] = useState(210);
  const [height, setHeight] = useState(297);
  const [bleed, setBleed] = useState(3);

  const handleCreate = () => {
    setConfig({ width, height, bleed, unit: 'mm', backgroundColor: '#ffffff' });
    requestAnimationFrame(() => {
      const el = document.querySelector('[data-canvas-viewport]');
      if (el) fitToScreen(el.clientWidth, el.clientHeight);
    });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      gap: 24,
    }}>
      <h2 style={{ fontWeight: 500, fontSize: 18 }}>新建设计稿</h2>

      {/* Presets */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {presets.map((p) => (
          <button
            key={p.label}
            onClick={() => { setWidth(p.width); setHeight(p.height); }}
            style={{
              padding: '8px 16px',
              background: width === p.width && height === p.height ? 'var(--color-primary)' : undefined,
              color: width === p.width && height === p.height ? '#fff' : undefined,
            }}
          >
            {p.label}<br />
            <span style={{ fontSize: 11, opacity: 0.7 }}>{p.width}×{p.height}mm</span>
          </button>
        ))}
      </div>

      {/* Custom inputs */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <label>
          宽 (mm)
          <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))}
            style={{ width: 80, marginLeft: 6 }} min={10} max={2000} />
        </label>
        <span>×</span>
        <label>
          高 (mm)
          <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))}
            style={{ width: 80, marginLeft: 6 }} min={10} max={2000} />
        </label>
        <label>
          出血位 (mm)
          <input type="number" value={bleed} onChange={(e) => setBleed(Number(e.target.value))}
            style={{ width: 60, marginLeft: 6 }} min={0} max={20} step={0.5} />
        </label>
      </div>

      <button onClick={handleCreate} style={{
        padding: '10px 32px',
        background: 'var(--color-primary)',
        border: 'none',
        color: '#fff',
        borderRadius: 6,
        fontSize: 14,
        cursor: 'pointer',
      }}>
        创建画布
      </button>
    </div>
  );
}
