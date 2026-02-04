import { useElementStore } from '../../stores/elementStore';

const typeLabels: Record<string, string> = {
  text: '文字',
  image: '图片',
  shape: '形状',
};

export function LayerPanel() {
  const elements = useElementStore((s) => s.elements);
  const selectedIds = useElementStore((s) => s.selectedIds);
  const selectElement = useElementStore((s) => s.selectElement);
  const toggleVisibility = useElementStore((s) => s.toggleVisibility);
  const reorderElements = useElementStore((s) => s.reorderElements);

  // Display from top (highest zIndex) to bottom
  const sortedElements = [...elements].sort((a, b) => b.zIndex - a.zIndex);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDrop = (e: React.DragEvent, toDisplayIndex: number) => {
    e.preventDefault();
    const fromDisplayIndex = Number(e.dataTransfer.getData('text/plain'));
    // Convert display indices back to actual array indices
    const fromActual = elements.length - 1 - fromDisplayIndex;
    const toActual = elements.length - 1 - toDisplayIndex;
    reorderElements(fromActual, toActual);
  };

  return (
    <div style={{
      height: 200,
      minHeight: 120,
      overflow: 'auto',
      borderTop: '1px solid var(--color-border)',
      padding: 8,
    }}>
      <h4 style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginBottom: 8, textTransform: 'uppercase' }}>
        图层
      </h4>
      {sortedElements.length === 0 ? (
        <p style={{ fontSize: 11, color: 'var(--color-text-secondary)', textAlign: 'center' }}>暂无元素</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {sortedElements.map((el, displayIndex) => (
            <div
              key={el.id}
              draggable
              onDragStart={(e) => handleDragStart(e, displayIndex)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, displayIndex)}
              onClick={() => selectElement(el.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 6px',
                borderRadius: 4,
                cursor: 'pointer',
                background: selectedIds.includes(el.id) ? 'var(--color-primary)' : 'transparent',
                fontSize: 12,
              }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); toggleVisibility(el.id); }}
                style={{
                  width: 20, height: 20, padding: 0, fontSize: 12, border: 'none',
                  background: 'transparent', cursor: 'pointer',
                  opacity: el.visible ? 1 : 0.3,
                  color: 'var(--color-text)',
                }}
                title={el.visible ? '隐藏' : '显示'}
              >
                ◉
              </button>
              <span style={{ opacity: el.visible ? 1 : 0.4 }}>
                {typeLabels[el.type] || el.type}
              </span>
              <span style={{ fontSize: 10, opacity: 0.5, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {el.type === 'text' ? (el as any).props.text?.slice(0, 10) : ''}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
