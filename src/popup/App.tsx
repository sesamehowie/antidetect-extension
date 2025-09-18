import React, { useState, useEffect } from 'react';
import { AntidetectConfig } from '@/types';
import { loadConfig, saveConfig, updateConfigCategory } from '@/utils/storage';
import { GeolocationService } from '@/utils/geolocation';
import { ProxyPanel } from './components/ProxyPanel';
import { UserAgentPanel } from './components/UserAgentPanel';
import { WebGLPanel } from './components/WebGLPanel';
import { WebRTCPanel } from './components/WebRTCPanel';
import { GeolocationPanel } from './components/GeolocationPanel';
import { CanvasPanel } from './components/CanvasPanel';
import { LanguagePanel } from './components/LanguagePanel';
import { ScreenPanel } from './components/ScreenPanel';
import './styles.css';

export const App: React.FC = () => {
  const [config, setConfig] = useState<AntidetectConfig | null>(null);
  const [activeCount, setActiveCount] = useState(0);
  const [isAutoSynced, setIsAutoSynced] = useState(false);

  useEffect(() => {
    loadConfig().then(config => {
      setConfig(config);
      setIsAutoSynced(!!(config as any)._autoSynced);
    });
  }, []);

  useEffect(() => {
    if (config) {
      const count = Object.values(config).filter(c => c.enabled).length;
      setActiveCount(count);
    }
  }, [config]);

  const handleCategoryChange = async <K extends keyof AntidetectConfig>(
    category: K,
    updates: Partial<AntidetectConfig[K]>
  ) => {
    if (!config) return;

    // Auto-sync location/timezone when proxy is enabled
    if (category === 'proxy' && updates.enabled && !config.proxy.enabled) {
      await autoSyncLocationWithProxy();
    }

    // Reset auto-sync when proxy is disabled
    if (category === 'proxy' && updates.enabled === false) {
      setIsAutoSynced(false);
    }

    const newConfig = {
      ...config,
      [category]: { ...config[category], ...updates }
    };

    setConfig(newConfig);
    await updateConfigCategory(category, updates);

    sendMessageToTabs({
      type: 'CONFIG_UPDATE',
      category,
      config: newConfig[category]
    });
  };

  const autoSyncLocationWithProxy = async () => {
    try {
      console.log('Starting IP location detection...');

      // Force refresh to get current proxy IP
      const location = await GeolocationService.getLocationFromIP(true);

      console.log('Detected proxy location:', location);

      // Update geolocation settings with detected coordinates
      await updateConfigCategory('geolocation', {
        latitude: location.latitude,
        longitude: location.longitude,
        enabled: true
      });

      // Update language/timezone settings with detected timezone
      await updateConfigCategory('language', {
        timezone: location.timezone,
        enabled: true
      });

      // Simply update timezone to match proxy location
      await updateConfigCategory('language', {
        timezone: location.timezone,
        enabled: true
      });

      // Reload config to reflect all changes
      const updatedConfig = await loadConfig();
      setConfig(updatedConfig);
      setIsAutoSynced(true);

      console.log(`✅ Auto-synced fingerprint to match proxy IP: ${location.ip} (${location.city}, ${location.country})`);

      // Show success notification
      if (location.city && location.country) {
        alert(`✅ Fingerprint synced to proxy location: ${location.city}, ${location.country}\nTimezone: ${location.timezone}`);
      }

    } catch (error) {
      console.error('Failed to auto-sync location:', error);
      alert('❌ Failed to detect proxy location. Using default settings.');
    }
  };

  const sendMessageToTabs = (message: any) => {
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (chrome.runtime.lastError) {
          console.warn('Failed to query tabs:', chrome.runtime.lastError);
          return;
        }

        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, message, (response) => {
            if (chrome.runtime.lastError) {
              console.warn('Failed to send message to tab:', chrome.runtime.lastError);
            }
          });
        }
      });
    } catch (error) {
      console.warn('Error in sendMessageToTabs:', error);
    }
  };

  const handleSaveAll = async () => {
    if (config) {
      await saveConfig(config);
      window.close();
    }
  };

  const handleReset = async () => {
    const { getDefaultConfig } = await import('@/utils/storage');
    const defaultConfig = getDefaultConfig();
    setConfig(defaultConfig);
    setIsAutoSynced(false);
    await saveConfig(defaultConfig);
  };

  if (!config) {
    return <div className="app">Loading...</div>;
  }

  return (
    <div className="app">
      <div className="header">
        <h1>Antidetect Settings</h1>
        <div className="status">
          <div className="status-dot" />
          {activeCount} active
        </div>
      </div>

      <div className="content">
        <ProxyPanel
          config={config.proxy}
          onChange={(updates) => handleCategoryChange('proxy', updates)}
        />

        <UserAgentPanel
          config={config.userAgent}
          onChange={(updates) => handleCategoryChange('userAgent', updates)}
        />

        <WebGLPanel
          config={config.webgl}
          onChange={(updates) => handleCategoryChange('webgl', updates)}
        />

        <WebRTCPanel
          config={config.webrtc}
          onChange={(updates) => handleCategoryChange('webrtc', updates)}
        />

        <GeolocationPanel
          config={config.geolocation}
          onChange={(updates) => handleCategoryChange('geolocation', updates)}
          isAutoSynced={isAutoSynced}
        />

        <CanvasPanel
          config={config.canvas}
          onChange={(updates) => handleCategoryChange('canvas', updates)}
        />

        <LanguagePanel
          config={config.language}
          onChange={(updates) => handleCategoryChange('language', updates)}
          isAutoSynced={isAutoSynced}
        />

        <ScreenPanel
          config={config.screen}
          onChange={(updates) => handleCategoryChange('screen', updates)}
        />
      </div>

      <div className="footer">
        <button className="btn btn-secondary" onClick={handleReset}>
          Reset
        </button>
        <button className="btn btn-secondary" onClick={autoSyncLocationWithProxy}>
          Sync with Proxy IP
        </button>
        <button className="btn" onClick={handleSaveAll}>
          Save & Apply
        </button>
      </div>
    </div>
  );
};