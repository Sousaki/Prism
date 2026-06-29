import React, { useState, useRef, useCallback, useEffect } from 'react';
import ControlPanel from './components/ControlPanel';
import VisualCore from './components/VisualCore';
import { randomParams, getParamsSnapshot } from './presets';
import { useAuraStore } from './store/useAuraStore';
import { buildShareUrl, readShareFromUrl } from './utils/share';

export default function App() {
  const store = useAuraStore();
  const {
    intensity,
    distortion,
    noise,
    decay,
    resonance,
    shape,
    autopilot,
    activePresetId,
    customPresets,
    panelOpen,
    setParam,
    setParams,
    setShape,
    reset,
    toggleAutopilot,
    togglePanel,
    saveCustomPreset,
    removeCustomPreset,
  } = store;

  const params = { intensity, distortion, noise, decay, resonance };

  const [textureUrl, setTextureUrl] = useState(null);
  const [textureKey, setTextureKey] = useState(0);
  const [texturePreview, setTexturePreview] = useState(null);
  const [sceneStats, setSceneStats] = useState({ fps: 60 });
  const [saveName, setSaveName] = useState('');
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const textureRef = useRef(null);
  const canvasElRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const revokeTexture = useCallback(() => {
    if (textureRef.current) {
      URL.revokeObjectURL(textureRef.current);
      textureRef.current = null;
    }
  }, []);

  const loadImageFile = useCallback(
    (file) => {
      if (!file?.type.startsWith('image/')) {
        showToast('Please upload an image file');
        return;
      }

      revokeTexture();
      const url = URL.createObjectURL(file);
      textureRef.current = url;
      setTextureUrl(url);
      setTexturePreview(url);
      setTextureKey((k) => k + 1);
      showToast('Photo loaded');
    },
    [revokeTexture, showToast],
  );

  const clearImage = useCallback(() => {
    revokeTexture();
    setTextureUrl(null);
    setTexturePreview(null);
    setTextureKey((k) => k + 1);
    showToast('Photo removed');
  }, [revokeTexture, showToast]);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  const applyPreset = useCallback(
    (preset) => {
      setParams(
        {
          intensity: preset.intensity,
          distortion: preset.distortion,
          noise: preset.noise,
          decay: preset.decay,
          resonance: preset.resonance,
        },
        preset.id,
      );
    },
    [setParams],
  );

  const handleRandomize = useCallback(() => {
    setParams(randomParams());
    showToast('Random style applied');
  }, [setParams, showToast]);

  const handleExport = useCallback(() => {
    const canvas = canvasElRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `prism-${Date.now()}.png`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('Image downloaded');
    }, 'image/png');
  }, [showToast]);

  const handleShare = useCallback(async () => {
    const url = buildShareUrl(getParamsSnapshot(store), shape);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Share link copied');
    } catch {
      showToast('Could not copy link');
    }
  }, [store, shape, showToast]);

  const handleSavePreset = () => {
    if (saveCustomPreset(saveName)) {
      showToast(`Saved "${saveName.trim()}"`);
      setSaveName('');
    }
  };

  const handleCanvasReady = useCallback((el) => {
    canvasElRef.current = el;
  }, []);

  const handleSceneUpdate = useCallback((stats) => {
    setSceneStats(stats);
  }, []);

  useEffect(() => {
    const shared = readShareFromUrl();
    if (shared) {
      setParams(shared.params);
      setShape(shared.shape);
      showToast('Loaded shared settings');
    }
  }, []);

  useEffect(() => () => revokeTexture(), [revokeTexture]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type !== 'range') return;

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          toggleAutopilot();
          break;
        case 'r':
          handleRandomize();
          break;
        case 's':
          if (!e.ctrlKey && !e.metaKey) handleExport();
          break;
        case 'h':
          togglePanel();
          break;
        case 'f':
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.();
          } else {
            document.exitFullscreen?.();
          }
          break;
        case 'escape':
          if (autopilot) toggleAutopilot();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleAutopilot, togglePanel, handleRandomize, handleExport, autopilot]);

  return (
    <div className="app-shell">
      <ControlPanel
        params={params}
        shape={shape}
        autopilot={autopilot}
        activePresetId={activePresetId}
        customPresets={customPresets}
        panelOpen={panelOpen}
        texturePreview={texturePreview}
        hasImage={Boolean(textureUrl)}
        onParamChange={setParam}
        onShapeChange={setShape}
        onApplyPreset={applyPreset}
        onRandomize={handleRandomize}
        onReset={reset}
        onToggleAutopilot={toggleAutopilot}
        onTogglePanel={togglePanel}
        onImageSelect={handleImageSelect}
        onClearImage={clearImage}
        onSavePreset={handleSavePreset}
        onRemovePreset={removeCustomPreset}
        onExport={handleExport}
        onShare={handleShare}
        saveName={saveName}
        onSaveNameChange={setSaveName}
        isDragging={isDragging}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      />

      <main className={`viewport ${panelOpen ? '' : 'viewport--full'}`}>
        <VisualCore
          textureUrl={textureUrl}
          textureKey={textureKey}
          onCanvasReady={handleCanvasReady}
          onSceneUpdate={handleSceneUpdate}
        />

        <div className="viewport-meta">
          {textureUrl ? 'Photo mode' : 'Abstract mode'} · {sceneStats.fps} fps
        </div>

        {toast && <div className="toast">{toast}</div>}
      </main>
    </div>
  );
}
