import React from 'react';
import { GeolocationConfig } from '@/types';

interface GeolocationPanelProps {
  config: GeolocationConfig;
  onChange: (config: Partial<GeolocationConfig>) => void;
  isAutoSynced?: boolean;
}

const LOCATION_PRESETS = [
  { name: 'New York, USA', lat: 40.7128, lng: -74.0060 },
  { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
  { name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 },
  { name: 'Berlin, Germany', lat: 52.5200, lng: 13.4050 }
];

export const GeolocationPanel: React.FC<GeolocationPanelProps> = ({ config, onChange, isAutoSynced }) => {
  const handlePresetSelect = (preset: typeof LOCATION_PRESETS[0]) => {
    onChange({
      latitude: preset.lat,
      longitude: preset.lng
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
          <span className="toggle-label">
            Geolocation {isAutoSynced && <span style={{color: '#28a745', fontSize: '10px'}}>(Auto-synced)</span>}
          </span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          {!isAutoSynced && (
            <div className="form-group">
              <label>Location Preset</label>
              <select onChange={(e) => {
                const preset = LOCATION_PRESETS[parseInt(e.target.value)];
                if (preset) handlePresetSelect(preset);
              }}>
                <option value="">Select location...</option>
                {LOCATION_PRESETS.map((preset, index) => (
                  <option key={index} value={index}>{preset.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label>Latitude</label>
            <input
              type="number"
              value={config.latitude}
              onChange={(e) => onChange({ latitude: parseFloat(e.target.value) })}
              step="0.0001"
              min="-90"
              max="90"
              disabled={isAutoSynced}
              style={isAutoSynced ? {backgroundColor: '#f8f9fa', color: '#6c757d'} : {}}
            />
            {isAutoSynced && <small style={{color: '#6c757d'}}>Auto-synced with proxy IP</small>}
          </div>

          <div className="form-group">
            <label>Longitude</label>
            <input
              type="number"
              value={config.longitude}
              onChange={(e) => onChange({ longitude: parseFloat(e.target.value) })}
              step="0.0001"
              min="-180"
              max="180"
              disabled={isAutoSynced}
              style={isAutoSynced ? {backgroundColor: '#f8f9fa', color: '#6c757d'} : {}}
            />
            {isAutoSynced && <small style={{color: '#6c757d'}}>Auto-synced with proxy IP</small>}
          </div>

          <div className="form-group">
            <label>Accuracy (meters)</label>
            <input
              type="number"
              value={config.accuracy}
              onChange={(e) => onChange({ accuracy: parseInt(e.target.value) })}
              min="1"
              max="1000"
              disabled={isAutoSynced}
              style={isAutoSynced ? {backgroundColor: '#f8f9fa', color: '#6c757d'} : {}}
            />
            {isAutoSynced && <small style={{color: '#6c757d'}}>Auto-synced with proxy IP</small>}
          </div>
        </div>
      )}
    </div>
  );
};