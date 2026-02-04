import { create } from 'zustand';
import type { DesignElement } from '../types/elements';
import { useElementStore } from './elementStore';

interface Snapshot {
  elements: DesignElement[];
  selectedIds: string[];
}

interface HistoryState {
  past: Snapshot[];
  future: Snapshot[];
  maxHistory: number;

  pushSnapshot: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clear: () => void;
}

function takeSnapshot(): Snapshot {
  const { elements, selectedIds } = useElementStore.getState();
  return {
    elements: JSON.parse(JSON.stringify(elements)),
    selectedIds: [...selectedIds],
  };
}

function restoreSnapshot(snapshot: Snapshot) {
  useElementStore.setState({
    elements: snapshot.elements,
    selectedIds: snapshot.selectedIds,
  });
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  maxHistory: 50,

  pushSnapshot: () => {
    const snapshot = takeSnapshot();
    set((s) => ({
      past: [...s.past.slice(-(s.maxHistory - 1)), snapshot],
      future: [],
    }));
  },

  undo: () => {
    const { past } = get();
    if (past.length === 0) return;
    const current = takeSnapshot();
    const previous = past[past.length - 1];
    set((s) => ({
      past: s.past.slice(0, -1),
      future: [...s.future, current],
    }));
    restoreSnapshot(previous);
  },

  redo: () => {
    const { future } = get();
    if (future.length === 0) return;
    const current = takeSnapshot();
    const next = future[future.length - 1];
    set((s) => ({
      past: [...s.past, current],
      future: s.future.slice(0, -1),
    }));
    restoreSnapshot(next);
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
  clear: () => set({ past: [], future: [] }),
}));
