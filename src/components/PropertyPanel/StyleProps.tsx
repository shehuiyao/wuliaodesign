import type { DesignElement, ShapeElement, ImageElement } from '../../types/elements';
import { useElementStore } from '../../stores/elementStore';
import { useHistoryStore } from '../../stores/historyStore';

interface Props {
  element: DesignElement;
}

export function StyleProps({ element }: Props) {
  const updateElement = useElementStore((s) => s.updateElement);
  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);

  const handlePropChange = (key: string, value: string | number) => {
    pushSnapshot();
    const props = element.type === 'shape'
      ? { ...(element as ShapeElement).props, [key]: value }
      : { ...(element as ImageElement).props, [key]: value };
    updateElement(element.id, { props } as Partial<DesignElement>);
  };

  if (element.type === 'image') {
    return (
      <div style={{ marginBottom: 16 }}>
        <h4 style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>
          图片属性
        </h4>
        <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>透明度</span>
          <input
            type="range"
            min={0} max={1} step={0.05}
            value={(element as ImageElement).props.opacity}
            onChange={(e) => handlePropChange('opacity', Number(e.target.value))}
          />
        </label>
      </div>
    );
  }

  const shape = element as ShapeElement;

  return (
    <div style={{ marginBottom: 16 }}>
      <h4 style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>
        样式
      </h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>填充色</span>
          <input
            type="color"
            value={shape.props.fill || '#ffffff'}
            onChange={(e) => handlePropChange('fill', e.target.value)}
            style={{ width: '100%', height: 28, padding: 0, border: 'none', cursor: 'pointer' }}
          />
        </label>
        <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>描边色</span>
          <input
            type="color"
            value={shape.props.stroke}
            onChange={(e) => handlePropChange('stroke', e.target.value)}
            style={{ width: '100%', height: 28, padding: 0, border: 'none', cursor: 'pointer' }}
          />
        </label>
        <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>描边宽 (mm)</span>
          <input
            type="number"
            value={shape.props.strokeWidth}
            min={0} step={0.1}
            onChange={(e) => handlePropChange('strokeWidth', Number(e.target.value))}
          />
        </label>
        <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>透明度</span>
          <input
            type="range"
            min={0} max={1} step={0.05}
            value={shape.props.opacity}
            onChange={(e) => handlePropChange('opacity', Number(e.target.value))}
          />
        </label>
        {shape.props.shapeType === 'rect' && (
          <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>圆角 (mm)</span>
            <input
              type="number"
              value={shape.props.cornerRadius}
              min={0} step={0.5}
              onChange={(e) => handlePropChange('cornerRadius', Number(e.target.value))}
            />
          </label>
        )}
      </div>
    </div>
  );
}
