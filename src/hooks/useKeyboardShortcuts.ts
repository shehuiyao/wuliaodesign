import { useEffect } from 'react';
import { useElementStore } from '../stores/elementStore';
import { useHistoryStore } from '../stores/historyStore';
import { useCanvasStore } from '../stores/canvasStore';
import { useFileSystem } from './useFileSystem';

export function useKeyboardShortcuts() {
  const { saveFile, openFile } = useFileSystem();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isInput = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (isInput) return;

      const ctrl = e.ctrlKey || e.metaKey;

      // Ctrl+Z = undo
      if (ctrl && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        useHistoryStore.getState().undo();
        return;
      }

      // Ctrl+Shift+Z = redo
      if (ctrl && e.shiftKey && e.key === 'z') {
        e.preventDefault();
        useHistoryStore.getState().redo();
        return;
      }

      // Ctrl+S = save
      if (ctrl && e.key === 's') {
        e.preventDefault();
        saveFile();
        return;
      }

      // Ctrl+O = open
      if (ctrl && e.key === 'o') {
        e.preventDefault();
        openFile();
        return;
      }

      // Ctrl+0 = fit to screen
      if (ctrl && e.key === '0') {
        e.preventDefault();
        const el = document.querySelector('[data-canvas-viewport]');
        if (el) useCanvasStore.getState().fitToScreen(el.clientWidth, el.clientHeight);
        return;
      }

      // Ctrl+A = select all
      if (ctrl && e.key === 'a') {
        e.preventDefault();
        const ids = useElementStore.getState().elements.map((el) => el.id);
        useElementStore.setState({ selectedIds: ids });
        return;
      }

      // Delete / Backspace = remove selected
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        const { selectedIds } = useElementStore.getState();
        if (selectedIds.length > 0) {
          useHistoryStore.getState().pushSnapshot();
          useElementStore.getState().removeSelected();
        }
        return;
      }

      // Ctrl+] = move up
      if (ctrl && e.key === ']') {
        e.preventDefault();
        const ids = useElementStore.getState().selectedIds;
        if (ids.length === 1) useElementStore.getState().moveUp(ids[0]);
        return;
      }

      // Ctrl+[ = move down
      if (ctrl && e.key === '[') {
        e.preventDefault();
        const ids = useElementStore.getState().selectedIds;
        if (ids.length === 1) useElementStore.getState().moveDown(ids[0]);
        return;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [saveFile, openFile]);
}
