import React from 'react';
import { ProxyConfig } from '@/types';

interface ProxyPanelProps {
  config: ProxyConfig;
  onChange: (config: Partial<ProxyConfig>) => void;
}

export const ProxyPanel: React.FC<ProxyPanelProps> = ({ config, onChange }) => {
  return (
    <div className="panel">
      <div className="panel-header">
        <label className="toggle">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
          />
          <span className="toggle-label">Proxy</span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label>Type</label>
            <select
              value={config.type}
              onChange={(e) => onChange({ type: e.target.value as ProxyConfig['type'] })}
            >
              <option value="http">HTTP</option>
              <option value="https">HTTPS</option>
              <option value="socks4">SOCKS4</option>
              <option value="socks5">SOCKS5</option>
            </select>
          </div>

          <div className="form-group">
            <label>Host</label>
            <input
              type="text"
              value={config.host}
              onChange={(e) => onChange({ host: e.target.value })}
              placeholder="127.0.0.1"
            />
          </div>

          <div className="form-group">
            <label>Port</label>
            <input
              type="number"
              value={config.port}
              onChange={(e) => onChange({ port: parseInt(e.target.value) })}
              min="1"
              max="65535"
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={config.username || ''}
              onChange={(e) => onChange({ username: e.target.value })}
              placeholder="Optional"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={config.password || ''}
              onChange={(e) => onChange({ password: e.target.value })}
              placeholder="Optional"
            />
          </div>
        </div>
      )}
    </div>
  );
};