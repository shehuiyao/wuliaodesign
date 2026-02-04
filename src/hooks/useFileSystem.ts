import { useRef, useCallback } from 'react';
import { useCanvasStore } from '../stores/canvasStore';
import { useElementStore } from '../stores/elementStore';
import { useHistoryStore } from '../stores/historyStore';
import { serialize, deserialize } from '../utils/fileFormat';

export function useFileSystem() {
  const fileHandleRef = useRef<FileSystemFileHandle | null>(null);

  const saveFile = useCallback(async () => {
    const config = useCanvasStore.getState().config;
    const elements = useElementStore.getState().elements;
    if (!config) return;

    const json = serialize(config, elements);

    try {
      let handle = fileHandleRef.current;
      if (!handle) {
        handle = await window.showSaveFilePicker({
          suggestedName: 'design.wld',
          types: [{
            description: 'WuliaoDesign File',
            accept: { 'application/json': ['.wld'] },
          }],
        });
        fileHandleRef.current = handle;
      }
      const writable = await handle.createWritable();
      await writable.write(json);
      await writable.close();
    } catch (e: any) {
      if (e.name !== 'AbortError') console.error('Save failed:', e);
    }
  }, []);

  const openFile = useCallback(async () => {
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{
          description: 'WuliaoDesign File',
          accept: { 'application/json': ['.wld'] },
        }],
      });
      const file = await handle.getFile();
      const text = await file.text();
      const { canvasConfig, elements } = deserialize(text);

      useHistoryStore.getState().clear();
      useCanvasStore.getState().setConfig(canvasConfig);
      useElementStore.setState({ elements, selectedIds: [] });
      fileHandleRef.current = handle;

      requestAnimationFrame(() => {
        const el = document.querySelector('[data-canvas-viewport]');
        if (el) useCanvasStore.getState().fitToScreen(el.clientWidth, el.clientHeight);
      });
    } catch (e: any) {
      if (e.name !== 'AbortError') console.error('Open failed:', e);
    }
  }, []);

  return { saveFile, openFile };
}
