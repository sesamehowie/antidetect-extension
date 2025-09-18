import React from 'react';
import { WebGLConfig } from '@/types';

interface WebGLPanelProps {
  config: WebGLConfig;
  onChange: (config: Partial<WebGLConfig>) => void;
}

const WEBGL_PRESETS = [
  {
    name: 'NVIDIA RTX 3060',
    vendor: 'Google Inc. (NVIDIA)',
    renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)'
  },
  {
    name: 'NVIDIA GTX 1650',
    vendor: 'Google Inc. (NVIDIA)',
    renderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Direct3D11 vs_5_0 ps_5_0, D3D11)'
  },
  {
    name: 'AMD RX 6600',
    vendor: 'Google Inc. (AMD)',
    renderer: 'ANGLE (AMD, AMD Radeon RX 6600 Direct3D11 vs_5_0 ps_5_0, D3D11)'
  },
  {
    name: 'Intel Iris Xe',
    vendor: 'Google Inc. (Intel)',
    renderer: 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)'
  },
  {
    name: 'Apple M1',
    vendor: 'Google Inc. (Apple)',
    renderer: 'ANGLE (Apple, Apple M1, OpenGL 4.1 Metal - 76.3)'
  }
];

export const WebGLPanel: React.FC<WebGLPanelProps> = ({ config, onChange }) => {
  const handlePresetSelect = (preset: typeof WEBGL_PRESETS[0]) => {
    onChange({
      vendor: preset.vendor,
      renderer: preset.renderer
    });
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <label className="toggle">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
          />
          <span className="toggle-label">WebGL</span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label>Preset</label>
            <select onChange={(e) => {
              const preset = WEBGL_PRESETS[parseInt(e.target.value)];
              if (preset) handlePresetSelect(preset);
            }}>
              <option value="">Select preset...</option>
              {WEBGL_PRESETS.map((preset, index) => (
                <option key={index} value={index}>{preset.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Vendor</label>
            <input
              type="text"
              value={config.vendor}
              onChange={(e) => onChange({ vendor: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Renderer</label>
            <textarea
              value={config.renderer}
              onChange={(e) => onChange({ renderer: e.target.value })}
              rows={2}
            />
          </div>
        </div>
      )}
    </div>
  );
};