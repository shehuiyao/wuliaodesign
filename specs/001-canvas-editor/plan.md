# Implementation Plan: 画布编辑器 (Canvas Editor)

**Branch**: `001-canvas-editor` | **Date**: 2026-02-04 | **Spec**: [spec.md](./spec.md)

## Summary

构建一个基于浏览器的物料设计画布编辑器，支持在指定尺寸的画布上放置和编辑文字、图片、形状元素，提供拖拽、缩放、旋转、图层管理、撤销重做等核心设计能力。MVP 阶段为纯 Web 应用，使用 React + Konva.js 技术栈。

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: React 18, Konva.js + react-konva, Zustand (状态管理), Vite (构建工具)
**Storage**: 本地文件系统 (File System Access API)，项目文件格式为 JSON
**Testing**: Vitest (单元测试) + Playwright (E2E 测试)
**Target Platform**: 现代浏览器 (Chrome/Edge, 支持 File System Access API)
**Project Type**: Single Web Application (SPA)
**Performance Goals**: 画布操作 60fps，50 个元素下拖拽流畅
**Constraints**: 纯前端，无后端依赖，离线可用
**Scale/Scope**: MVP 阶段，单用户本地使用

## Constitution Check

| 原则 | 对齐情况 | 说明 |
|------|---------|------|
| I. 本地优先 | ✅ 对齐 | File System Access API 直接读写本地 JSON 文件，无网络依赖 |
| II. 印刷精确 | ⚠️ 部分对齐 | mm 单位、出血位/安全区已支持；CMYK 推迟到后续版本（Clarify Q2 已确认） |
| III. 简洁实用 | ✅ 对齐 | MVP 聚焦核心画布编辑，技术选型轻量 |
| IV. 可视化操作 | ✅ 对齐 | Konva.js 提供完整的画布交互能力 |
| V. 可扩展性 | ✅ 对齐 | 模块化架构，渲染层与业务逻辑分离 |

## Technology Choices

### 画布引擎：Konva.js

**选择理由**：
- 内置元素变换控件（拖拽、缩放、旋转），开箱即用
- 官方 `react-konva` 提供声明式 React 组件，集成顺畅
- 内置对齐吸附 (snapping) 支持
- 原生 JSON 序列化能力
- 包体积小（~55KB gzipped），性能适合 50+ 元素场景
- 层级管理是核心架构特性

**对比 Fabric.js**：Fabric.js 社区更大、有 SVG 导出能力，但包体积更大（~96KB），React 集成不如 Konva 原生。MVP 阶段 Konva 更合适。

### 前端框架：React 18 + TypeScript

**选择理由**：
- react-konva 官方支持，声明式画布操作
- TypeScript 保证类型安全（Constitution 要求）
- 生态成熟，组件库丰富

### 状态管理：Zustand

**选择理由**：
- 轻量，API 简洁，适合中小型应用
- 支持中间件（撤销重做可用 temporal middleware）
- 与 React 集成自然，无 boilerplate

### 构建工具：Vite

**选择理由**：
- 开发体验好，HMR 快速
- TypeScript 原生支持
- 构建产物优化

## Project Structure

### Documentation (this feature)

```text
specs/001-canvas-editor/
├── plan.md              # 本文件
├── data-model.md        # 数据模型定义
├── research.md          # 技术调研（已完成）
└── tasks.md             # 实施任务（Phase 5 生成）
```

### Source Code (repository root)

```text
src/
├── main.tsx                    # 应用入口
├── App.tsx                     # 根组件，路由/布局
├── types/                      # 全局类型定义
│   ├── canvas.ts               #   画布相关类型
│   └── elements.ts             #   元素相关类型
├── stores/                     # Zustand 状态管理
│   ├── canvasStore.ts          #   画布状态（尺寸、缩放、视口）
│   ├── elementStore.ts         #   元素状态（CRUD、选中、图层）
│   └── historyStore.ts         #   撤销重做历史
├── components/                 # UI 组件
│   ├── Canvas/                 #   画布核心
│   │   ├── CanvasStage.tsx     #     Konva Stage 容器
│   │   ├── CanvasGrid.tsx      #     出血位/安全区辅助线
│   │   ├── AlignGuides.tsx     #     对齐参考线
│   │   └── TransformHandler.tsx#     元素变换控件
│   ├── Elements/               #   元素渲染
│   │   ├── TextElement.tsx     #     文字元素
│   │   ├── ImageElement.tsx    #     图片元素
│   │   └── ShapeElement.tsx    #     形状元素
│   ├── Toolbar/                #   顶部工具栏
│   │   └── Toolbar.tsx         #     工具选择（选择/文字/图片/形状）
│   ├── PropertyPanel/          #   右侧属性面板
│   │   ├── PropertyPanel.tsx   #     属性面板容器
│   │   ├── PositionProps.tsx   #     位置/尺寸/旋转属性
│   │   ├── TextProps.tsx       #     文字专属属性
│   │   └── StyleProps.tsx      #     样式属性（颜色、描边）
│   ├── LayerPanel/             #   图层面板
│   │   └── LayerPanel.tsx      #     图层列表与操作
│   └── NewCanvasDialog/        #   新建画布对话框
│       └── NewCanvasDialog.tsx #     尺寸/出血位输入
├── hooks/                      # 自定义 Hooks
│   ├── useCanvasNavigation.ts  #   画布缩放/平移逻辑
│   ├── useKeyboardShortcuts.ts #   快捷键绑定
│   ├── useHistory.ts           #   撤销重做 hook
│   └── useFileSystem.ts        #   File System Access API 封装
├── utils/                      # 工具函数
│   ├── units.ts                #   单位换算（mm ↔ px）
│   ├── snapping.ts             #   对齐吸附计算
│   └── fileFormat.ts           #   文件序列化/反序列化
└── styles/                     # 样式文件
    └── global.css

index.html                      # HTML 入口
vite.config.ts                  # Vite 配置
tsconfig.json                   # TypeScript 配置
package.json
```

**Structure Decision**: 单一 Web 应用结构，纯前端无后端。按功能模块组织目录：`stores/` 管理状态，`components/` 按 UI 区域划分，`hooks/` 封装可复用逻辑，`utils/` 放纯函数工具。

## Architecture Design

### 整体架构

```
┌─────────────────────────────────────────────────────────┐
│                      App Shell                          │
│  ┌──────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │ Toolbar  │  │   Canvas Stage   │  │ Property Panel│  │
│  │          │  │  ┌────────────┐  │  │               │  │
│  │ - Select │  │  │ Konva Layer│  │  │ - Position    │  │
│  │ - Text   │  │  │  Elements  │  │  │ - Size        │  │
│  │ - Image  │  │  │  Guides    │  │  │ - Rotation    │  │
│  │ - Shape  │  │  │  Grid      │  │  │ - Text Props  │  │
│  │          │  │  └────────────┘  │  │ - Style       │  │
│  └──────────┘  └──────────────────┘  ├───────────────┤  │
│                                      │ Layer Panel   │  │
│                                      │ - Order       │  │
│                                      │ - Visibility  │  │
│                                      └───────────────┘  │
└─────────────────────────────────────────────────────────┘
                         │
              ┌──────────┴──────────┐
              │   Zustand Stores    │
              │ ┌────────────────┐  │
              │ │ canvasStore    │  │  画布尺寸、缩放、视口
              │ │ elementStore   │  │  元素列表、选中状态、图层
              │ │ historyStore   │  │  撤销/重做栈
              │ └────────────────┘  │
              └──────────┬──────────┘
                         │
              ┌──────────┴──────────┐
              │   File System API   │  本地 JSON 读写
              └─────────────────────┘
```

### 数据流

1. **用户操作** → Toolbar/Canvas/PropertyPanel 触发 action
2. **Action** → 更新 Zustand store（elementStore/canvasStore）
3. **History** → 每次 store 变更前记录快照到 historyStore
4. **渲染** → React 组件订阅 store 变化，react-konva 自动重渲染画布
5. **文件** → 保存时将 store 状态序列化为 JSON，写入本地文件

### 单位系统

画布使用毫米 (mm) 作为逻辑单位，渲染时按 DPI 换算为像素 (px)：
- 逻辑坐标/尺寸：mm（用户看到和输入的值）
- 渲染坐标：px = mm × (屏幕 DPI / 25.4)
- 默认使用 96 DPI 作为屏幕预览分辨率
- 所有元素属性存储 mm 值，渲染时动态换算

### 撤销重做策略

采用**状态快照**方式（而非命令模式）：
- 每次操作前保存 elementStore 的完整状态快照
- 撤销：恢复上一个快照
- 重做：恢复下一个快照
- 上限 50 步，超出丢弃最早记录
- 使用 Zustand temporal middleware 简化实现

### 文件格式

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
      "id": "uuid",
      "type": "text",
      "x": 50,
      "y": 100,
      "width": 80,
      "height": 20,
      "rotation": 0,
      "zIndex": 1,
      "visible": true,
      "props": {
        "text": "标题文字",
        "fontSize": 24,
        "fontFamily": "PingFang SC",
        "fill": "#000000",
        "align": "center"
      }
    }
  ]
}
```

文件扩展名：`.wld`（wuliao design）

## Performance Strategy

- **Konva Layer 分层**：静态辅助线（出血位/安全区/网格）放在独立 Layer，减少重绘
- **元素缓存**：对不在编辑状态的元素使用 `cache()` 减少重绘开销
- **节流**：拖拽和缩放事件使用 `requestAnimationFrame` 节流
- **按需渲染**：仅变更区域重绘（Konva 内置脏区域检测）

## Error Handling

- 图片加载失败：显示占位图标 + 错误提示
- 文件读写失败：Toast 提示用户，不丢失当前编辑状态
- 浏览器不支持 File System Access API：显示明确的浏览器要求提示

## Complexity Tracking

无 Constitution 违规，无需额外复杂度。
