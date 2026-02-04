# Tasks: 画布编辑器 (Canvas Editor)

**Input**: Design documents from `/specs/001-canvas-editor/`
**Prerequisites**: plan.md, spec.md, data-model.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup (项目初始化)

**Purpose**: 搭建项目基础结构和开发环境

- [ ] T001 初始化 Vite + React + TypeScript 项目
  - 运行 `npm create vite@latest` 选择 react-ts 模板
  - 安装核心依赖：`konva`, `react-konva`, `zustand`
  - 安装开发依赖：`vitest`, `@types/react`
  - 配置 `vite.config.ts` 和 `tsconfig.json`
  - **Depends on**: None
  - **Requirement**: 基础设施

- [ ] T002 [P] 定义全局类型
  - 创建 `src/types/canvas.ts`：CanvasConfig 类型
  - 创建 `src/types/elements.ts`：BaseElement、TextElement、ImageElement、ShapeElement、DesignElement 联合类型
  - 按 data-model.md 中的 TypeScript 接口定义
  - **Depends on**: T001
  - **Requirement**: FR-001, FR-003

- [ ] T003 [P] 创建单位换算工具
  - 创建 `src/utils/units.ts`
  - 实现 `mmToPx(mm, dpi)` 和 `pxToMm(px, dpi)` 函数
  - 默认 DPI = 96
  - 编写单元测试验证换算精度（0.1mm）
  - **Depends on**: T001
  - **Requirement**: FR-001, SC-003

- [ ] T004 [P] 搭建应用布局骨架
  - 创建 `src/App.tsx`：整体布局（顶部 Toolbar + 左侧/中间 Canvas + 右侧 Panel）
  - 创建 `src/styles/global.css`：基础样式，全屏布局，暗色/亮色主题基础变量
  - 创建 `src/main.tsx`：应用入口
  - **Depends on**: T001
  - **Requirement**: 基础设施

**Checkpoint**: 项目可运行 `npm run dev` 显示空白布局骨架

---

## Phase 2: Foundational (基础设施)

**Purpose**: 所有用户故事依赖的核心 Store 和画布容器

**⚠️ CRITICAL**: 用户故事实现前必须完成此阶段

- [ ] T005 实现 canvasStore
  - 创建 `src/stores/canvasStore.ts`
  - 状态：config (CanvasConfig | null), zoom, panX, panY
  - Actions：setConfig, setZoom, setPan, fitToScreen
  - **Depends on**: T002
  - **Requirement**: FR-001, FR-007

- [ ] T006 实现 elementStore
  - 创建 `src/stores/elementStore.ts`
  - 状态：elements[], selectedIds[], activeTool
  - Actions - CRUD：addElement, updateElement, removeElement
  - Actions - 选择：selectElement, selectMultiple, clearSelection
  - Actions - 图层：moveToTop, moveToBottom, moveUp, moveDown, toggleVisibility
  - Actions - 工具：setActiveTool
  - **Depends on**: T002
  - **Requirement**: FR-003, FR-008

- [ ] T007 实现 CanvasStage 容器
  - 创建 `src/components/Canvas/CanvasStage.tsx`
  - 使用 react-konva 的 Stage + Layer 组件
  - 根据 canvasStore 的 config 渲染画布区域（白色矩形 = 设计稿区域）
  - 画布区域外显示灰色背景
  - 应用 zoom 和 pan 变换
  - **Depends on**: T003, T005
  - **Requirement**: FR-001, FR-007

- [ ] T008 实现新建画布对话框
  - 创建 `src/components/NewCanvasDialog/NewCanvasDialog.tsx`
  - 输入字段：宽度 (mm)、高度 (mm)、出血位 (mm, 默认 3)、背景色
  - 预设常用尺寸快捷按钮：A4 (210×297), A3 (297×420), 名片 (90×54), 自定义
  - 点击确认后调用 canvasStore.setConfig()
  - **Depends on**: T005
  - **Requirement**: FR-001, FR-002

**Checkpoint**: 可以新建指定尺寸画布，显示空白画布区域

---

## Phase 3: User Story 1 - 创建设计稿并放置元素 (Priority: P1) 🎯 MVP

**Goal**: 用户能在画布上添加文字、图片、形状，并通过拖拽调整位置和大小

**Independent Test**: 创建画布 → 添加文字/图片/形状 → 拖拽移动缩放 → 验证元素位置正确

### Implementation

- [ ] T009 实现 Toolbar 工具栏
  - 创建 `src/components/Toolbar/Toolbar.tsx`
  - 工具按钮：选择 (Select)、文字 (Text)、图片 (Image)、矩形 (Rect)、圆形 (Circle)、线条 (Line)
  - 点击切换 elementStore.activeTool
  - 高亮当前选中工具
  - **Depends on**: T006
  - **Requirement**: FR-003

- [ ] T010 实现 TextElement 渲染与创建
  - 创建 `src/components/Elements/TextElement.tsx`
  - 使用 react-konva 的 `<Text>` 组件渲染
  - mm → px 坐标换算
  - 当 activeTool='text' 时，点击画布在该位置创建文字元素（默认内容"双击编辑"）
  - 双击文字进入编辑模式（Konva 内置或 HTML textarea overlay）
  - **Depends on**: T007, T009
  - **Requirement**: FR-003, FR-006

- [ ] T011 [P] 实现 ImageElement 渲染与创建
  - 创建 `src/components/Elements/ImageElement.tsx`
  - 使用 react-konva 的 `<Image>` 组件渲染
  - 当 activeTool='image' 时，点击画布弹出文件选择对话框
  - 支持 JPG、PNG、SVG 格式筛选
  - 加载图片后按原始比例放置到画布，宽度默认适配画布宽度的 50%
  - 图片加载失败时显示占位矩形 + 错误提示文字
  - **Depends on**: T007, T009
  - **Requirement**: FR-003, FR-011

- [ ] T012 [P] 实现 ShapeElement 渲染与创建
  - 创建 `src/components/Elements/ShapeElement.tsx`
  - 使用 react-konva 的 `<Rect>`, `<Circle>`, `<Line>` 组件
  - 当 activeTool='rect'/'circle'/'line' 时，在画布上点击拖拽创建对应形状
  - 支持填充色和描边
  - **Depends on**: T007, T009
  - **Requirement**: FR-003

- [ ] T013 实现 TransformHandler 元素变换
  - 创建 `src/components/Canvas/TransformHandler.tsx`
  - 使用 Konva `<Transformer>` 组件
  - 选中元素后显示变换控件（8 个缩放点 + 旋转手柄）
  - 拖拽移动：更新元素 x, y
  - 缩放：更新元素 width, height
  - 旋转：更新元素 rotation
  - 所有变换结果换算回 mm 存入 store
  - **Depends on**: T010, T011, T012
  - **Requirement**: FR-004

- [ ] T014 实现出血位与安全区辅助线
  - 创建 `src/components/Canvas/CanvasGrid.tsx`
  - 在独立 Layer 上渲染（不影响元素层性能）
  - 出血位线（红色虚线）：画布边缘外扩 bleed mm
  - 安全区线（绿色虚线）：画布边缘内缩 bleed mm
  - 颜色和线型可辨识但不干扰设计
  - **Depends on**: T007
  - **Requirement**: FR-002

**Checkpoint**: 用户可创建画布，添加文字/图片/形状，拖拽移动和缩放元素

---

## Phase 4: User Story 2 - 画布导航与视图控制 (Priority: P1)

**Goal**: 用户能缩放和平移画布查看设计细节或整体效果

**Independent Test**: 滚轮缩放 → 空格键平移 → 点击"适合屏幕" → 验证视口变化正确

### Implementation

- [ ] T015 实现画布缩放
  - 创建 `src/hooks/useCanvasNavigation.ts`
  - 监听 Stage 的 wheel 事件
  - 以鼠标指针位置为中心缩放
  - 缩放范围：10% - 500%（zoom: 0.1 - 5.0）
  - 缩放步进：每次滚轮 ±10%
  - 更新 canvasStore.zoom
  - **Depends on**: T007
  - **Requirement**: FR-007

- [ ] T016 实现画布平移
  - 在 `src/hooks/useCanvasNavigation.ts` 中扩展
  - 按住空格键 + 鼠标左键拖拽平移
  - 切换鼠标光标为 grab/grabbing
  - 更新 canvasStore.panX, panY
  - **Depends on**: T015
  - **Requirement**: FR-007

- [ ] T017 实现"适合屏幕"功能
  - 在 `src/hooks/useCanvasNavigation.ts` 中扩展
  - 计算使画布完整显示在视口内的 zoom 和 pan 值
  - 在 Toolbar 添加"适合屏幕"按钮
  - 添加快捷键 Ctrl+0
  - **Depends on**: T016
  - **Requirement**: FR-007

- [ ] T018 在 Toolbar 显示缩放比例
  - 在 Toolbar 右侧区域显示当前缩放百分比（如 "100%"）
  - 可点击输入精确缩放值
  - 提供缩放快捷按钮：放大 (+)、缩小 (-)、适合屏幕
  - **Depends on**: T017
  - **Requirement**: FR-007

**Checkpoint**: 画布支持流畅的缩放和平移操作

---

## Phase 5: User Story 3 - 元素选择与属性编辑 (Priority: P2)

**Goal**: 用户通过属性面板精确编辑元素的位置、尺寸、旋转和样式

**Independent Test**: 选中元素 → 在属性面板修改 X/Y/宽/高/旋转 → 画布实时反映变化

### Implementation

- [ ] T019 实现 PropertyPanel 容器与位置属性
  - 创建 `src/components/PropertyPanel/PropertyPanel.tsx`：根据选中元素类型显示对应属性区
  - 创建 `src/components/PropertyPanel/PositionProps.tsx`
  - 输入字段：X (mm), Y (mm), 宽 (mm), 高 (mm), 旋转 (°)
  - 双向绑定：修改输入值 → 更新 store → 画布更新；画布拖拽 → 更新 store → 输入值更新
  - 数值精度 0.1mm
  - **Depends on**: T013
  - **Requirement**: FR-005, SC-003

- [ ] T020 实现文字属性面板
  - 创建 `src/components/PropertyPanel/TextProps.tsx`
  - 字段：字体选择（下拉，读取系统字体列表）、字号 (pt)、颜色（颜色选择器）、对齐方式（左/中/右）、粗体/斜体
  - 仅在选中 TextElement 时显示
  - **Depends on**: T019
  - **Requirement**: FR-006

- [ ] T021 [P] 实现样式属性面板
  - 创建 `src/components/PropertyPanel/StyleProps.tsx`
  - 字段：填充色、描边色、描边宽度、透明度、圆角（仅矩形）
  - 适用于 ShapeElement 和部分 ImageElement 属性
  - 颜色选择器组件（简单的十六进制输入 + 预设色板）
  - **Depends on**: T019
  - **Requirement**: FR-005

- [ ] T022 实现元素选择交互
  - 点击画布空白区域：clearSelection
  - 单击元素：selectElement
  - 按住 Shift 单击：多选/取消选中
  - Delete 键：删除选中元素
  - **Depends on**: T013
  - **Requirement**: FR-005

**Checkpoint**: 属性面板可精确编辑所有元素属性，双向同步

---

## Phase 6: User Story 4 - 图层管理 (Priority: P2)

**Goal**: 用户通过图层面板管理元素的层叠顺序和可见性

**Independent Test**: 打开图层面板 → 拖拽调整元素层级 → 点击眼睛图标隐藏/显示 → 验证画布更新

### Implementation

- [ ] T023 实现 LayerPanel 基础
  - 创建 `src/components/LayerPanel/LayerPanel.tsx`
  - 显示所有元素列表，按 zIndex 从高到低排列
  - 每个列表项显示：元素类型图标、名称/缩略信息、可见性开关（眼睛图标）
  - 点击列表项选中对应元素（同步 elementStore.selectedIds）
  - 当前选中元素高亮显示
  - **Depends on**: T006
  - **Requirement**: FR-008

- [ ] T024 实现图层拖拽排序
  - 在 LayerPanel 中支持拖拽列表项调整顺序
  - 拖拽完成后更新所有元素的 zIndex
  - 画布元素层叠顺序实时更新
  - **Depends on**: T023
  - **Requirement**: FR-008

- [ ] T025 [P] 实现图层快捷操作
  - 右键菜单或按钮：置顶、置底、上移一层、下移一层
  - 快捷键：Ctrl+] (上移), Ctrl+[ (下移)
  - 调用 elementStore 的 moveToTop/moveToBottom/moveUp/moveDown
  - **Depends on**: T023
  - **Requirement**: FR-008

**Checkpoint**: 图层面板可管理元素层叠顺序和可见性

---

## Phase 7: User Story 5 - 撤销与重做 (Priority: P2)

**Goal**: 用户可通过快捷键撤销和重做操作

**Independent Test**: 移动元素 → Ctrl+Z 撤销 → 元素回原位 → Ctrl+Shift+Z 重做 → 元素到新位置

### Implementation

- [ ] T026 实现 historyStore
  - 创建 `src/stores/historyStore.ts`
  - 使用 Zustand temporal middleware 或手动实现
  - 状态：past[] (撤销栈), future[] (重做栈)
  - 每次 elementStore 变更时自动记录快照
  - 上限 50 步，超出丢弃最早记录
  - undo(): 从 past 弹出并恢复到 elementStore，当前状态推入 future
  - redo(): 从 future 弹出并恢复，当前状态推入 past
  - **Depends on**: T006
  - **Requirement**: FR-009

- [ ] T027 实现快捷键绑定
  - 创建 `src/hooks/useKeyboardShortcuts.ts`
  - Ctrl+Z → undo
  - Ctrl+Shift+Z → redo
  - Delete / Backspace → 删除选中元素
  - Ctrl+A → 全选
  - 确保快捷键不与浏览器默认行为冲突
  - **Depends on**: T026
  - **Requirement**: FR-009

**Checkpoint**: 撤销重做功能正常工作，50 步历史

---

## Phase 8: User Story 6 - 辅助对齐 (Priority: P3)

**Goal**: 拖拽元素时显示智能对齐参考线并吸附

**Independent Test**: 拖拽元素靠近另一个元素边缘 → 出现参考线 → 元素吸附对齐

### Implementation

- [ ] T028 实现对齐吸附计算
  - 创建 `src/utils/snapping.ts`
  - 计算拖拽元素与其他元素的边缘/中心对齐关系
  - 对齐类型：左对齐、右对齐、上对齐、下对齐、水平居中、垂直居中
  - 吸附阈值：5px（屏幕像素）
  - 同时检测与画布边缘和画布中心的对齐
  - 返回吸附后的坐标和需要显示的参考线位置
  - **Depends on**: T003
  - **Requirement**: FR-010

- [ ] T029 实现对齐参考线渲染
  - 创建 `src/components/Canvas/AlignGuides.tsx`
  - 在独立 Layer 上渲染参考线（蓝色细线）
  - 仅在拖拽过程中显示，松开鼠标后消失
  - 在 TransformHandler 中集成：拖拽时调用 snapping 计算，显示参考线并修正元素位置
  - **Depends on**: T028, T013
  - **Requirement**: FR-010

**Checkpoint**: 拖拽时有智能对齐参考线辅助

---

## Phase 9: 文件系统与收尾

**Purpose**: 文件读写和跨功能优化

- [ ] T030 实现文件序列化/反序列化
  - 创建 `src/utils/fileFormat.ts`
  - `serialize(canvasStore, elementStore) → JSON string`
  - `deserialize(json) → { canvasConfig, elements }`
  - 处理版本兼容校验
  - 文件扩展名 `.wld`
  - **Depends on**: T002
  - **Requirement**: 本地优先原则

- [ ] T031 实现 File System Access API 封装
  - 创建 `src/hooks/useFileSystem.ts`
  - `saveFile()`：通过 `showSaveFilePicker` 写入 .wld 文件
  - `openFile()`：通过 `showOpenFilePicker` 读取 .wld 文件
  - 保存后记住文件句柄，后续 Ctrl+S 直接覆盖保存
  - 检测浏览器兼容性，不支持时显示提示
  - **Depends on**: T030
  - **Requirement**: 本地优先原则

- [ ] T032 实现文件操作快捷键与菜单
  - Ctrl+S → 保存（首次弹出保存对话框，之后直接保存）
  - Ctrl+Shift+S → 另存为
  - Ctrl+O → 打开文件
  - Ctrl+N → 新建（提示保存当前文件）
  - 在 Toolbar 添加文件操作按钮
  - **Depends on**: T031, T027
  - **Requirement**: 本地优先原则

- [ ] T033 浏览器兼容性检查页
  - 应用启动时检测 File System Access API 支持
  - 不支持时显示友好提示页：推荐使用 Chrome 或 Edge 浏览器
  - **Depends on**: T004
  - **Requirement**: 技术约束

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup)
  └── Phase 2 (Foundational): T005-T008
        ├── Phase 3 (US1 元素创建): T009-T014  ← MVP 核心
        ├── Phase 4 (US2 画布导航): T015-T018  ← MVP 核心
        ├── Phase 5 (US3 属性面板): T019-T022
        ├── Phase 6 (US4 图层管理): T023-T025
        ├── Phase 7 (US5 撤销重做): T026-T027
        ├── Phase 8 (US6 对齐吸附): T028-T029
        └── Phase 9 (文件系统): T030-T033
```

### 推荐执行顺序

1. **Phase 1** → **Phase 2** → 基础设施就绪
2. **Phase 3 + Phase 4** (P1 故事，可并行) → 核心画布能力可用
3. **Phase 5** → 精确编辑能力
4. **Phase 6 + Phase 7** (可并行) → 图层 + 撤销重做
5. **Phase 8** → 对齐辅助
6. **Phase 9** → 文件读写

### Parallel Opportunities

- T002, T003, T004 可并行（Phase 1 内）
- T010, T011, T012 可并行（三种元素类型）
- Phase 3 和 Phase 4 可并行
- Phase 6 和 Phase 7 可并行
- T020 和 T021 可并行（属性面板子区）
- T030 可与 Phase 3-8 并行

---

## Notes

- 共 33 个任务，覆盖 6 个用户故事 + 基础设施 + 文件系统
- MVP 最小可演示版本：Phase 1-4 完成（T001-T018, 18 个任务）
- 所有坐标操作需注意 mm ↔ px 换算，统一通过 `src/utils/units.ts`
- 每个 Phase 完成后建议 git commit
