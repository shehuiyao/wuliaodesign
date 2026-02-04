import { create } from 'zustand';
import type { CanvasConfig } from '../types/canvas';

interface CanvasState {
  config: CanvasConfig | null;
  zoom: number;
  panX: number;
  panY: number;

  setConfig: (config: CanvasConfig) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  fitToScreen: (viewportWidth: number, viewportHeight: number) => void;
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  config: null,
  zoom: 1,
  panX: 0,
  panY: 0,

  setConfig: (config) => set({ config }),

  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),

  setPan: (panX, panY) => set({ panX, panY }),

  fitToScreen: (viewportWidth, viewportHeight) => {
    const { config } = get();
    if (!config) return;
    const dpi = 96;
    const canvasW = config.width * (dpi / 25.4);
    const canvasH = config.height * (dpi / 25.4);
    const padding = 40;
    const scaleX = (viewportWidth - padding * 2) / canvasW;
    const scaleY = (viewportHeight - padding * 2) / canvasH;
    const zoom = Math.min(scaleX, scaleY, 5);
    const panX = (viewportWidth - canvasW * zoom) / 2;
    const panY = (viewportHeight - canvasH * zoom) / 2;
    set({ zoom, panX, panY });
  },
}));
