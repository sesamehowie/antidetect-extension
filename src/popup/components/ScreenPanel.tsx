import React from 'react';
import { ScreenConfig } from '@/types';

interface ScreenPanelProps {
  config: ScreenConfig;
  onChange: (config: Partial<ScreenConfig>) => void;
}

const SCREEN_PRESETS = [
  { name: '1920x1080 (FHD)', width: 1920, height: 1080, availWidth: 1920, availHeight: 1040 },
  { name: '1366x768 (HD)', width: 1366, height: 768, availWidth: 1366, availHeight: 728 },
  { name: '1536x864 (HD+)', width: 1536, height: 864, availWidth: 1536, availHeight: 824 },
  { name: '1440x900 (WXGA+)', width: 1440, height: 900, availWidth: 1440, availHeight: 860 },
  { name: '1280x1024 (SXGA)', width: 1280, height: 1024, availWidth: 1280, availHeight: 984 }
];

export const ScreenPanel: React.FC<ScreenPanelProps> = ({ config, onChange }) => {
  const handlePresetSelect = (preset: typeof SCREEN_PRESETS[0]) => {
    onChange({
      width: preset.width,
      height: preset.height,
      availWidth: preset.availWidth,
      availHeight: preset.availHeight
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
          <span className="toggle-label">Screen Resolution</span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label>Resolution Preset</label>
            <select onChange={(e) => {
              const preset = SCREEN_PRESETS[parseInt(e.target.value)];
              if (preset) handlePresetSelect(preset);
            }}>
              <option value="">Select resolution...</option>
              {SCREEN_PRESETS.map((preset, index) => (
                <option key={index} value={index}>{preset.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Width</label>
            <input
              type="number"
              value={config.width}
              onChange={(e) => onChange({ width: parseInt(e.target.value) })}
              min="800"
              max="4096"
            />
          </div>

          <div className="form-group">
            <label>Height</label>
            <input
              type="number"
              value={config.height}
              onChange={(e) => onChange({ height: parseInt(e.target.value) })}
              min="600"
              max="2160"
            />
          </div>

          <div className="form-group">
            <label>Available Width</label>
            <input
              type="number"
              value={config.availWidth}
              onChange={(e) => onChange({ availWidth: parseInt(e.target.value) })}
              min="800"
              max="4096"
            />
          </div>

          <div className="form-group">
            <label>Available Height</label>
            <input
              type="number"
              value={config.availHeight}
              onChange={(e) => onChange({ availHeight: parseInt(e.target.value) })}
              min="600"
              max="2160"
            />
          </div>

          <div className="form-group">
            <label>Color Depth</label>
            <select value={config.colorDepth} onChange={(e) => onChange({ colorDepth: parseInt(e.target.value) })}>
              <option value={24}>24-bit</option>
              <option value={32}>32-bit</option>
              <option value={16}>16-bit</option>
            </select>
          </div>

          <div className="form-group">
            <label>Pixel Depth</label>
            <select value={config.pixelDepth} onChange={(e) => onChange({ pixelDepth: parseInt(e.target.value) })}>
              <option value={24}>24-bit</option>
              <option value={32}>32-bit</option>
              <option value={16}>16-bit</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};