export type ElementType = 'text' | 'image' | 'shape';
export type ShapeType = 'rect' | 'circle' | 'line';
export type ToolType = 'select' | 'text' | 'image' | 'rect' | 'circle' | 'line';

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;              // mm
  y: number;              // mm
  width: number;          // mm
  height: number;         // mm
  rotation: number;       // degrees
  zIndex: number;
  visible: boolean;
  locked: boolean;
}

export interface TextElementProps {
  text: string;
  fontSize: number;       // pt
  fontFamily: string;
  fill: string;
  align: 'left' | 'center' | 'right';
  fontStyle: 'normal' | 'bold' | 'italic' | 'bold italic';
  lineHeight: number;
}

export interface ImageElementProps {
  src: string;
  originalWidth: number;  // px
  originalHeight: number; // px
  opacity: number;
}

export interface ShapeElementProps {
  shapeType: ShapeType;
  fill: string;
  stroke: string;
  strokeWidth: number;    // mm
  cornerRadius: number;   // mm
  opacity: number;
}

export interface TextElement extends BaseElement {
  type: 'text';
  props: TextElementProps;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  props: ImageElementProps;
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  props: ShapeElementProps;
}

export type DesignElement = TextElement | ImageElement | ShapeElement;
