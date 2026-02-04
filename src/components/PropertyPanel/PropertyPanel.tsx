import { useElementStore } from '../../stores/elementStore';
import { PositionProps } from './PositionProps';
import { TextProps } from './TextProps';
import { StyleProps } from './StyleProps';

export function PropertyPanel() {
  const elements = useElementStore((s) => s.elements);
  const selectedIds = useElementStore((s) => s.selectedIds);

  const selected = selectedIds.length === 1
    ? elements.find((el) => el.id === selectedIds[0])
    : null;

  return (
    <div style={{
      flex: 1,
      overflow: 'auto',
      padding: 12,
      borderBottom: '1px solid var(--color-border)',
    }}>
      {!selected ? (
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 12, textAlign: 'center', marginTop: 20 }}>
          选择一个元素以编辑属性
        </p>
      ) : (
        <>
          <PositionProps element={selected} />
          {selected.type === 'text' && <TextProps element={selected} />}
          {(selected.type === 'shape' || selected.type === 'image') && <StyleProps element={selected} />}
        </>
      )}
    </div>
  );
}
