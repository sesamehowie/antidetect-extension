import React from 'react';
import { CanvasConfig } from '@/types';

interface CanvasPanelProps {
  config: CanvasConfig;
  onChange: (config: Partial<CanvasConfig>) => void;
}

export const CanvasPanel: React.FC<CanvasPanelProps> = ({ config, onChange }) => {
  return (
    <div className="panel">
      <div className="panel-header">
        <label className="toggle">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
          />
          <span className="toggle-label">Canvas Protection</span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.addNoise}
                onChange={(e) => onChange({ addNoise: e.target.checked })}
              />
              Add Noise to Canvas
            </label>
          </div>

          {config.addNoise && (
            <div className="form-group">
              <label>Noise Level (1-10)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={config.noiseLevel}
                onChange={(e) => onChange({ noiseLevel: parseInt(e.target.value) })}
              />
              <span className="range-value">{config.noiseLevel}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};