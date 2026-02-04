import type { TextElement } from '../../types/elements';
import { useElementStore } from '../../stores/elementStore';
import { useHistoryStore } from '../../stores/historyStore';

interface Props {
  element: TextElement;
}

export function TextProps({ element }: Props) {
  const updateElement = useElementStore((s) => s.updateElement);
  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);

  const handlePropChange = (key: string, value: string | number) => {
    pushSnapshot();
    updateElement(element.id, {
      props: { ...element.props, [key]: value },
    } as Partial<TextElement>);
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <h4 style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>
        文字属性
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>字体</span>
          <input
            type="text"
            value={element.props.fontFamily}
            onChange={(e) => handlePropChange('fontFamily', e.target.value)}
          />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>字号 (pt)</span>
            <input
              type="number"
              value={element.props.fontSize}
              min={1}
              onChange={(e) => handlePropChange('fontSize', Number(e.target.value))}
            />
          </label>
          <label style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ color: 'var(--color-text-secondary)' }}>颜色</span>
            <input
              type="color"
              value={element.props.fill}
              onChange={(e) => handlePropChange('fill', e.target.value)}
              style={{ width: '100%', height: 28, padding: 0, border: 'none', cursor: 'pointer' }}
            />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['left', 'center', 'right'] as const).map((a) => (
            <button
              key={a}
              className={element.props.align === a ? 'active' : ''}
              onClick={() => handlePropChange('align', a)}
              style={{ flex: 1, fontSize: 11 }}
            >
              {a === 'left' ? '左' : a === 'center' ? '中' : '右'}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {([
            { value: 'normal', label: '常规' },
            { value: 'bold', label: '粗体' },
            { value: 'italic', label: '斜体' },
          ] as const).map((s) => (
            <button
              key={s.value}
              className={element.props.fontStyle === s.value ? 'active' : ''}
              onClick={() => handlePropChange('fontStyle', s.value)}
              style={{ flex: 1, fontSize: 11 }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
