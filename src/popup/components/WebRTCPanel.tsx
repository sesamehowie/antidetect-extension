import React from 'react';
import { WebRTCConfig } from '@/types';

interface WebRTCPanelProps {
  config: WebRTCConfig;
  onChange: (config: Partial<WebRTCConfig>) => void;
}

export const WebRTCPanel: React.FC<WebRTCPanelProps> = ({ config, onChange }) => {
  return (
    <div className="panel">
      <div className="panel-header">
        <label className="toggle">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
          />
          <span className="toggle-label">WebRTC</span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.blockLocalIPs}
                onChange={(e) => onChange({ blockLocalIPs: e.target.checked })}
              />
              Block Local IP Enumeration
            </label>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={config.fakeMediaDevices}
                onChange={(e) => onChange({ fakeMediaDevices: e.target.checked })}
              />
              Fake Media Devices
            </label>
          </div>
        </div>
      )}
    </div>
  );
};