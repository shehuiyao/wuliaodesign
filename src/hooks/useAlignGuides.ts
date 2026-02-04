import { useState } from 'react';

interface Guide {
  points: number[];
}

// Placeholder for align guides - will be enhanced in Phase 8
export function useAlignGuides() {
  const [guides] = useState<Guide[]>([]);
  return { guides };
}
