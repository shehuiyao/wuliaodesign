import { useCanvasStore } from './stores/canvasStore';
import { Toolbar } from './components/Toolbar/Toolbar';
import { CanvasStage } from './components/Canvas/CanvasStage';
import { PropertyPanel } from './components/PropertyPanel/PropertyPanel';
import { LayerPanel } from './components/LayerPanel/LayerPanel';
import { NewCanvasDialog } from './components/NewCanvasDialog/NewCanvasDialog';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import './styles/global.css';

export default function App() {
  useKeyboardShortcuts();
  const config = useCanvasStore((s) => s.config);

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar />
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div style={{ flex: 1, position: 'relative', background: '#1a1a1a' }}>
          {config ? <CanvasStage /> : <NewCanvasDialog />}
        </div>
        {config && (
          <div style={{
            width: 260,
            minWidth: 260,
            background: 'var(--color-surface)',
            borderLeft: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}>
            <PropertyPanel />
            <LayerPanel />
          </div>
        )}
      </div>
    </div>
  );
}
