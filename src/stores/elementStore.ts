import { create } from 'zustand';
import type { DesignElement, ToolType } from '../types/elements';

interface ElementState {
  elements: DesignElement[];
  selectedIds: string[];
  activeTool: ToolType;

  addElement: (element: DesignElement) => void;
  updateElement: (id: string, updates: Partial<DesignElement>) => void;
  removeElement: (id: string) => void;
  removeSelected: () => void;

  selectElement: (id: string) => void;
  toggleSelect: (id: string) => void;
  clearSelection: () => void;

  moveToTop: (id: string) => void;
  moveToBottom: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  toggleVisibility: (id: string) => void;
  reorderElements: (fromIndex: number, toIndex: number) => void;

  setActiveTool: (tool: ToolType) => void;
}

function reindex(elements: DesignElement[]): DesignElement[] {
  return elements.map((el, i) => ({ ...el, zIndex: i }));
}

export const useElementStore = create<ElementState>((set, get) => ({
  elements: [],
  selectedIds: [],
  activeTool: 'select',

  addElement: (element) =>
    set((s) => ({
      elements: [...s.elements, { ...element, zIndex: s.elements.length }],
    })),

  updateElement: (id, updates) =>
    set((s) => ({
      elements: s.elements.map((el) =>
        el.id === id ? { ...el, ...updates } as DesignElement : el
      ),
    })),

  removeElement: (id) =>
    set((s) => ({
      elements: reindex(s.elements.filter((el) => el.id !== id)),
      selectedIds: s.selectedIds.filter((sid) => sid !== id),
    })),

  removeSelected: () => {
    const { selectedIds } = get();
    if (selectedIds.length === 0) return;
    set((s) => ({
      elements: reindex(s.elements.filter((el) => !selectedIds.includes(el.id))),
      selectedIds: [],
    }));
  },

  selectElement: (id) => set({ selectedIds: [id] }),

  toggleSelect: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id)
        ? s.selectedIds.filter((sid) => sid !== id)
        : [...s.selectedIds, id],
    })),

  clearSelection: () => set({ selectedIds: [] }),

  moveToTop: (id) =>
    set((s) => {
      const el = s.elements.find((e) => e.id === id);
      if (!el) return s;
      const rest = s.elements.filter((e) => e.id !== id);
      return { elements: reindex([...rest, el]) };
    }),

  moveToBottom: (id) =>
    set((s) => {
      const el = s.elements.find((e) => e.id === id);
      if (!el) return s;
      const rest = s.elements.filter((e) => e.id !== id);
      return { elements: reindex([el, ...rest]) };
    }),

  moveUp: (id) =>
    set((s) => {
      const idx = s.elements.findIndex((e) => e.id === id);
      if (idx < 0 || idx >= s.elements.length - 1) return s;
      const arr = [...s.elements];
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      return { elements: reindex(arr) };
    }),

  moveDown: (id) =>
    set((s) => {
      const idx = s.elements.findIndex((e) => e.id === id);
      if (idx <= 0) return s;
      const arr = [...s.elements];
      [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]];
      return { elements: reindex(arr) };
    }),

  toggleVisibility: (id) =>
    set((s) => ({
      elements: s.elements.map((el) =>
        el.id === id ? { ...el, visible: !el.visible } : el
      ),
    })),

  reorderElements: (fromIndex, toIndex) =>
    set((s) => {
      const arr = [...s.elements];
      const [moved] = arr.splice(fromIndex, 1);
      arr.splice(toIndex, 0, moved);
      return { elements: reindex(arr) };
    }),

  setActiveTool: (activeTool) => set({ activeTool }),
}));
