import React from 'react';
import { UserAgentConfig } from '@/types';

interface UserAgentPanelProps {
  config: UserAgentConfig;
  onChange: (config: Partial<UserAgentConfig>) => void;
}

const COMMON_USER_AGENTS = [
  {
    name: 'Chrome Windows',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    platform: 'Win32'
  },
  {
    name: 'Chrome macOS',
    ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    platform: 'MacIntel'
  },
  {
    name: 'Firefox Windows',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
    platform: 'Win32'
  }
];

export const UserAgentPanel: React.FC<UserAgentPanelProps> = ({ config, onChange }) => {
  const handlePresetSelect = (preset: typeof COMMON_USER_AGENTS[0]) => {
    onChange({
      userAgent: preset.ua,
      platform: preset.platform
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
          <span className="toggle-label">User Agent</span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label>Preset</label>
            <select onChange={(e) => {
              const preset = COMMON_USER_AGENTS[parseInt(e.target.value)];
              if (preset) handlePresetSelect(preset);
            }}>
              <option value="">Select preset...</option>
              {COMMON_USER_AGENTS.map((preset, index) => (
                <option key={index} value={index}>{preset.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>User Agent</label>
            <textarea
              value={config.userAgent}
              onChange={(e) => onChange({ userAgent: e.target.value })}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Platform</label>
            <input
              type="text"
              value={config.platform}
              onChange={(e) => onChange({ platform: e.target.value })}
            />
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
            <label>Language</label>
            <input
              type="text"
              value={config.language}
              onChange={(e) => onChange({ language: e.target.value })}
            />
          </div>
        </div>
      )}
    </div>
  );
};