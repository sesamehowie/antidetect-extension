import React from 'react';
import { LanguageConfig } from '@/types';

interface LanguagePanelProps {
  config: LanguageConfig;
  onChange: (config: Partial<LanguageConfig>) => void;
  isAutoSynced?: boolean;
}

const LANGUAGE_PRESETS = [
  { name: 'English (US)', langs: ['en-US', 'en'], tz: 'America/New_York' },
  { name: 'English (UK)', langs: ['en-GB', 'en'], tz: 'Europe/London' },
  { name: 'German', langs: ['de-DE', 'de', 'en'], tz: 'Europe/Berlin' },
  { name: 'French', langs: ['fr-FR', 'fr', 'en'], tz: 'Europe/Paris' },
  { name: 'Japanese', langs: ['ja-JP', 'ja', 'en'], tz: 'Asia/Tokyo' }
];

export const LanguagePanel: React.FC<LanguagePanelProps> = ({ config, onChange, isAutoSynced }) => {
  const handlePresetSelect = (preset: typeof LANGUAGE_PRESETS[0]) => {
    onChange({
      languages: preset.langs,
      timezone: preset.tz
    });
  };

  const handleLanguageChange = (value: string) => {
    const languages = value.split(',').map(lang => lang.trim()).filter(Boolean);
    onChange({ languages });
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
            Language & Locale {isAutoSynced && <span style={{color: '#28a745', fontSize: '10px'}}>(Auto-synced)</span>}
          </span>
        </label>
      </div>

      {config.enabled && (
        <div className="panel-content">
          <div className="form-group">
            <label>Language Preset</label>
            <select onChange={(e) => {
              const preset = LANGUAGE_PRESETS[parseInt(e.target.value)];
              if (preset) handlePresetSelect(preset);
            }}>
              <option value="">Select preset...</option>
              {LANGUAGE_PRESETS.map((preset, index) => (
                <option key={index} value={index}>{preset.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Languages (comma-separated)</label>
            <input
              type="text"
              value={config.languages.join(', ')}
              onChange={(e) => handleLanguageChange(e.target.value)}
              placeholder="en-US, en"
            />
          </div>

          <div className="form-group">
            <label>Timezone</label>
            <input
              type="text"
              value={config.timezone}
              onChange={(e) => onChange({ timezone: e.target.value })}
              placeholder="America/New_York"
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