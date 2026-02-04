import type { DesignElement } from '../../types/elements';
import { useElementStore } from '../../stores/elementStore';
import { useHistoryStore } from '../../stores/historyStore';

interface Props {
  element: DesignElement;
}

export function PositionProps({ element }: Props) {
  const updateElement = useElementStore((s) => s.updateElement);
  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);

  const handleChange = (field: string, value: number) => {
    pushSnapshot();
    updateElement(element.id, { [field]: value });
  };

  const fields = [
    { label: 'X (mm)', field: 'x', value: element.x },
    { label: 'Y (mm)', field: 'y', value: element.y },
    { label: '宽 (mm)', field: 'width', value: element.width },
    { label: '高 (mm)', field: 'height', value: element.height },
    { label: '旋转 (°)', field: 'rotation', value: element.rotation },
  ];

  return (
    <div style={{ marginBottom: 16 }}>
      <h4 style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>
        位置与尺寸
      </h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {fields.map((f) => (
          <label key={f.field} style={{ display: 'flex', flexDirection: 'column', fontSize: 11, gap: 2 }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>{f.label}</span>
            <input
              type="number"
              value={Math.round(f.value * 10) / 10}
              step={0.1}
              onChange={(e) => handleChange(f.field, Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
