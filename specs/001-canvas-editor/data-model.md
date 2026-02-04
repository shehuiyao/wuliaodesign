# Data Model: 画布编辑器 (Canvas Editor)

## Entity Relationship

```
┌──────────────┐
│   Project    │  .wld 文件
│  (文件级别)   │
└──────┬───────┘
       │ 1:1
       ▼
┌──────────────┐       ┌──────────────┐
│    Canvas    │  1:N  │   Element    │
│   (画布)     │──────▶│   (元素)     │
└──────────────┘       └──────┬───────┘
                              │
                    ┌─────────┼─────────┐
                    ▼         ▼         ▼
              ┌──────────┐ ┌────────┐ ┌──────────┐
              │TextElement│ │ Image  │ │  Shape   │
              │  (文字)   │ │Element │ │ Element  │
              │          │ │ (图片) │ │  (形状)  │
              └──────────┘ └────────┘ └──────────┘
```

## Type Definitions

### Canvas (画布)

```typescript
interface CanvasConfig {
  width: number;          // 画布宽度 (mm)
  height: number;         // 画布高度 (mm)
  bleed: number;          // 出血位 (mm)，默认 3
  unit: 'mm';             // 单位，MVP 固定为 mm
  backgroundColor: string; // 背景色，默认 "#ffffff"
}
```

### Element (元素基类)

```typescript
type ElementType = 'text' | 'image' | 'shape';

interface BaseElement {
  id: string;             // UUID
  type: ElementType;      // 元素类型
  x: number;              // X 坐标 (mm)
  y: number;              // Y 坐标 (mm)
  width: number;          // 宽度 (mm)
  height: number;         // 高度 (mm)
  rotation: number;       // 旋转角度 (度)，默认 0
  zIndex: number;         // 层叠顺序
  visible: boolean;       // 是否可见，默认 true
  locked: boolean;        // 是否锁定，默认 false
}
```

### TextElement (文字元素)

```typescript
interface TextElementProps {
  text: string;           // 文字内容
  fontSize: number;       // 字号 (pt)
  fontFamily: string;     // 字体名称（系统字体）
  fill: string;           // 文字颜色 (hex)
  align: 'left' | 'center' | 'right';  // 水平对齐
  fontStyle: 'normal' | 'bold' | 'italic' | 'bold italic'; // 字体样式
  lineHeight: number;     // 行高倍数，默认 1.2
}

interface TextElement extends BaseElement {
  type: 'text';
  props: TextElementProps;
}
```

### ImageElement (图片元素)

```typescript
interface ImageElementProps {
  src: string;            // 图片路径（相对于项目目录）或 base64
  originalWidth: number;  // 原始宽度 (px)
  originalHeight: number; // 原始高度 (px)
  opacity: number;        // 透明度 0-1，默认 1
}

interface ImageElement extends BaseElement {
  type: 'image';
  props: ImageElementProps;
}
```

### ShapeElement (形状元素)

```typescript
type ShapeType = 'rect' | 'circle' | 'line';

interface ShapeElementProps {
  shapeType: ShapeType;   // 形状类型
  fill: string;           // 填充色 (hex)，可为空
  stroke: string;         // 描边色 (hex)
  strokeWidth: number;    // 描边宽度 (mm)
  cornerRadius: number;   // 圆角半径 (mm)，仅 rect
  opacity: number;        // 透明度 0-1，默认 1
}

interface ShapeElement extends BaseElement {
  type: 'shape';
  props: ShapeElementProps;
}
```

### 联合类型

```typescript
type DesignElement = TextElement | ImageElement | ShapeElement;
```

## Store State

### canvasStore

```typescript
interface CanvasState {
  // 画布配置
  config: CanvasConfig | null;

  // 视口状态（不持久化到文件）
  zoom: number;           // 缩放比例，默认 1.0 (100%)
  panX: number;           // 视口平移 X (px)
  panY: number;           // 视口平移 Y (px)

  // Actions
  setConfig: (config: CanvasConfig) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  fitToScreen: (viewportWidth: number, viewportHeight: number) => void;
}
```

### elementStore

```typescript
interface ElementState {
  // 元素列表
  elements: DesignElement[];

  // 选中状态
  selectedIds: string[];

  // 当前工具
  activeTool: 'select' | 'text' | 'image' | 'rect' | 'circle' | 'line';

  // Actions - CRUD
  addElement: (element: DesignElement) => void;
  updateElement: (id: string, updates: Partial<DesignElement>) => void;
  removeElement: (id: string) => void;

  // Actions - 选择
  selectElement: (id: string) => void;
  selectMultiple: (ids: string[]) => void;
  clearSelection: () => void;

  // Actions - 图层
  moveToTop: (id: string) => void;
  moveToBottom: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  toggleVisibility: (id: string) => void;

  // Actions - 工具
  setActiveTool: (tool: string) => void;
}
```

### historyStore

```typescript
interface HistoryState {
  past: ElementState[];    // 撤销栈
  future: ElementState[];  // 重做栈
  maxHistory: number;      // 上限，默认 50

  // Actions
  pushState: (state: ElementState) => void;
  undo: () => ElementState | null;
  redo: () => ElementState | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clear: () => void;
}
```

## File Format (.wld)

### 完整示例

```json
{
  "version": "1.0",
  "canvas": {
    "width": 210,
    "height": 297,
    "bleed": 3,
    "unit": "mm",
    "backgroundColor": "#ffffff"
  },
  "elements": [
    {
      "id": "a1b2c3d4",
      "type": "text",
      "x": 30,
      "y": 50,
      "width": 150,
      "height": 20,
      "rotation": 0,
      "zIndex": 2,
      "visible": true,
      "locked": false,
      "props": {
        "text": "物料设计标题",
        "fontSize": 36,
        "fontFamily": "PingFang SC",
        "fill": "#333333",
        "align": "center",
        "fontStyle": "bold",
        "lineHeight": 1.2
      }
    },
    {
      "id": "e5f6g7h8",
      "type": "image",
      "x": 20,
      "y": 80,
      "width": 170,
      "height": 120,
      "rotation": 0,
      "zIndex": 1,
      "visible": true,
      "locked": false,
      "props": {
        "src": "data:image/png;base64,...",
        "originalWidth": 1920,
        "originalHeight": 1080,
        "opacity": 1
      }
    },
    {
      "id": "i9j0k1l2",
      "type": "shape",
      "x": 10,
      "y": 10,
      "width": 190,
      "height": 277,
      "rotation": 0,
      "zIndex": 0,
      "visible": true,
      "locked": false,
      "props": {
        "shapeType": "rect",
        "fill": "",
        "stroke": "#cccccc",
        "strokeWidth": 0.5,
        "cornerRadius": 0,
        "opacity": 1
      }
    }
  ]
}
```

### 注意事项

- 所有坐标和尺寸值以 mm 为单位存储
- 图片内容以 base64 嵌入文件（MVP 阶段简化方案，保证文件独立可移植）
- `zIndex` 值越大越在上层
- 文件版本号 `version` 用于未来格式升级时的兼容处理
