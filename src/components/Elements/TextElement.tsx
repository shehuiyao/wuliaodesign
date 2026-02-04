import { useRef } from 'react';
import { Text } from 'react-konva';
import type Konva from 'konva';
import type { TextElement } from '../../types/elements';
import { useElementStore } from '../../stores/elementStore';
import { useHistoryStore } from '../../stores/historyStore';
import { mmToPx } from '../../utils/units';

interface Props {
  element: TextElement;
}

export function TextElementComp({ element }: Props) {
  const nodeRef = useRef<Konva.Text>(null);
  const selectElement = useElementStore((s) => s.selectElement);
  const updateElement = useElementStore((s) => s.updateElement);
  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);

  const handleDblClick = () => {
    const node = nodeRef.current;
    if (!node) return;
    const stage = node.getStage();
    if (!stage) return;

    const textPos = node.absolutePosition();
    const stageBox = stage.container().getBoundingClientRect();

    const textarea = document.createElement('textarea');
    textarea.value = element.props.text;
    textarea.style.position = 'fixed';
    textarea.style.left = `${stageBox.left + textPos.x}px`;
    textarea.style.top = `${stageBox.top + textPos.y}px`;
    textarea.style.width = `${node.width() * node.getAbsoluteScale().x}px`;
    textarea.style.height = `${node.height() * node.getAbsoluteScale().y + 20}px`;
    textarea.style.fontSize = `${element.props.fontSize * node.getAbsoluteScale().x}px`;
    textarea.style.fontFamily = element.props.fontFamily;
    textarea.style.color = element.props.fill;
    textarea.style.border = '2px solid var(--color-primary)';
    textarea.style.padding = '2px';
    textarea.style.background = 'white';
    textarea.style.outline = 'none';
    textarea.style.resize = 'none';
    textarea.style.zIndex = '1000';
    textarea.style.lineHeight = String(element.props.lineHeight);

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    const handleBlur = () => {
      pushSnapshot();
      updateElement(element.id, {
        props: { ...element.props, text: textarea.value },
      } as Partial<TextElement>);
      document.body.removeChild(textarea);
    };

    textarea.addEventListener('blur', handleBlur);
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') textarea.blur();
    });
  };

  return (
    <Text
      ref={nodeRef}
      id={element.id}
      x={mmToPx(element.x)}
      y={mmToPx(element.y)}
      width={mmToPx(element.width)}
      height={mmToPx(element.height)}
      rotation={element.rotation}
      text={element.props.text}
      fontSize={element.props.fontSize}
      fontFamily={element.props.fontFamily}
      fill={element.props.fill}
      align={element.props.align}
      fontStyle={element.props.fontStyle}
      lineHeight={element.props.lineHeight}
      draggable
      onClick={() => selectElement(element.id)}
      onTap={() => selectElement(element.id)}
      onDblClick={handleDblClick}
      onDblTap={handleDblClick}
    />
  );
}
