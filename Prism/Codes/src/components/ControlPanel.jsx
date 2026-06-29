import React from 'react';
import { BUILT_IN_PRESETS, SHAPES, PARAM_LABELS, PARAM_KEYS } from '../presets';

const ParameterControl = ({ label, hint, value, setter, disabled }) => (
  <div className={`control-group ${disabled ? 'control-group--disabled' : ''}`}>
    <div className="control-header">
      <div>
        <label className="control-label">{label}</label>
        {hint && <p className="control-hint">{hint}</p>}
      </div>
      <span className="control-value">{Math.round(value * 100)}%</span>
    </div>
    <input
      type="range"
      min="0"
      max="1"
      step="0.01"
      value={value}
      disabled={disabled}
      onChange={(e) => setter(parseFloat(e.target.value))}
      className="custom-slider"
    />
  </div>
);

export default function ControlPanel({
  params,
  shape,
  autopilot,
  activePresetId,
  customPresets,
  panelOpen,
  texturePreview,
  hasImage,
  onParamChange,
  onShapeChange,
  onApplyPreset,
  onRandomize,
  onReset,
  onToggleAutopilot,
  onTogglePanel,
  onImageSelect,
  onClearImage,
  onSavePreset,
  onRemovePreset,
  onExport,
  onShare,
  saveName,
  onSaveNameChange,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
}) {
  const allPresets = [...BUILT_IN_PRESETS, ...customPresets];

  return (
    <>
      <button
        type="button"
        className={`panel-toggle ${panelOpen ? 'panel-toggle--open' : ''}`}
        onClick={onTogglePanel}
        aria-label={panelOpen ? 'Hide panel' : 'Show panel'}
      >
        {panelOpen ? '‹' : '›'}
      </button>

      <aside className={`panel ${panelOpen ? 'panel--open' : ''}`}>
        <header className="panel-header">
          <h1>Prism</h1>
          <p>Turn photos into living 3D art</p>
        </header>

        <div className="panel-body">
          <section>
            <p className="section-label">Your Photo</p>
            <div
              className={`drop-zone ${isDragging ? 'drop-zone--active' : ''} ${hasImage ? 'drop-zone--filled' : ''}`}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
            >
              {texturePreview ? (
                <div className="drop-preview">
                  <img src={texturePreview} alt="Uploaded preview" />
                  <div className="drop-preview-actions">
                    <label className="drop-replace">
                      Replace
                      <input type="file" accept="image/*" hidden onChange={onImageSelect} />
                    </label>
                    <button type="button" className="drop-remove" onClick={onClearImage}>
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="drop-empty">
                  <span className="drop-icon">↑</span>
                  <span className="drop-title">Drop an image here</span>
                  <span className="drop-sub">or click to browse · JPG, PNG, WebP</span>
                  <input type="file" accept="image/*" hidden onChange={onImageSelect} />
                </label>
              )}
            </div>
          </section>

          <section>
            <p className="section-label">Shape</p>
            <div className="shape-grid">
              {SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`shape-btn ${shape === s.id ? 'shape-btn--active' : ''}`}
                  onClick={() => onShapeChange(s.id)}
                  title={s.description}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </section>

          <section>
            <p className="section-label">Styles</p>
            <div className="preset-grid">
              {allPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className={`preset-pill ${activePresetId === preset.id ? 'preset-pill--active' : ''}`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </section>

          <section className="controls-stack">
            {PARAM_KEYS.map((key) => (
              <ParameterControl
                key={key}
                label={PARAM_LABELS[key].label}
                hint={PARAM_LABELS[key].hint}
                value={params[key]}
                setter={(v) => onParamChange(key, v)}
                disabled={autopilot}
              />
            ))}
          </section>

          <section className="action-row">
            <button type="button" className="action-btn" onClick={onRandomize}>
              Randomize
            </button>
            <button type="button" className="action-btn" onClick={onReset}>
              Reset
            </button>
          </section>

          <section>
            <p className="section-label">Save Style</p>
            <div className="save-row">
              <input
                type="text"
                value={saveName}
                onChange={(e) => onSaveNameChange(e.target.value)}
                placeholder="My style name…"
                className="preset-input"
                onKeyDown={(e) => e.key === 'Enter' && onSavePreset()}
              />
              <button type="button" className="action-btn" onClick={onSavePreset}>
                Save
              </button>
            </div>
            {customPresets.length > 0 && (
              <div className="custom-list">
                {customPresets.map((preset) => (
                  <div key={preset.id} className="custom-preset-row">
                    <button type="button" className="custom-preset-load" onClick={() => onApplyPreset(preset)}>
                      {preset.name}
                    </button>
                    <button
                      type="button"
                      className="custom-preset-delete"
                      onClick={() => onRemovePreset(preset.id)}
                      aria-label={`Delete ${preset.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <footer className="panel-footer">
          <button
            type="button"
            className={`primary-btn ${autopilot ? 'primary-btn--active' : ''}`}
            onClick={onToggleAutopilot}
          >
            {autopilot ? 'Stop Autopilot' : 'Start Autopilot'}
          </button>
          <div className="action-row">
            <button type="button" className="action-btn flex-1" onClick={onExport}>
              Download PNG
            </button>
            <button type="button" className="action-btn flex-1" onClick={onShare}>
              Copy Link
            </button>
          </div>
          <p className="shortcuts-hint">
            Space · autopilot · R · random · S · download · H · hide panel · F · fullscreen
          </p>
        </footer>
      </aside>
    </>
  );
}
