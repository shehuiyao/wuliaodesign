import type { CanvasConfig } from '../types/canvas';
import type { DesignElement } from '../types/elements';

interface WldFile {
  version: string;
  canvas: CanvasConfig;
  elements: DesignElement[];
}

export function serialize(config: CanvasConfig, elements: DesignElement[]): string {
  const data: WldFile = {
    version: '1.0',
    canvas: config,
    elements,
  };
  return JSON.stringify(data, null, 2);
}

export function deserialize(json: string): { canvasConfig: CanvasConfig; elements: DesignElement[] } {
  const data: WldFile = JSON.parse(json);
  if (!data.version || !data.canvas || !data.elements) {
    throw new Error('Invalid .wld file format');
  }
  return {
    canvasConfig: data.canvas,
    elements: data.elements,
  };
}
