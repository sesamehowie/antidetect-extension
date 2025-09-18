import { AntidetectConfig } from '@/types';

class ContentScript {
  private config: AntidetectConfig | null = null;

  constructor() {
    this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      this.config = await this.getConfig();
      this.injectScript();
      this.setupMessageListener();
    } catch (error) {
      console.error('Content script initialization failed:', error);
    }
  }

  private async getConfig(): Promise<AntidetectConfig> {
    return new Promise((resolve, reject) => {
      try {
        chrome.runtime.sendMessage({ type: 'GET_CONFIG' }, (response) => {
          if (chrome.runtime.lastError) {
            console.warn('Failed to get config from background:', chrome.runtime.lastError);
            // Use default config if background script is not available
            resolve(this.getDefaultConfig());
          } else {
            resolve(response || this.getDefaultConfig());
          }
        });
      } catch (error) {
        console.warn('Error sending message to background:', error);
        resolve(this.getDefaultConfig());
      }
    });
  }

  private getDefaultConfig(): AntidetectConfig {
    return {
      proxy: { type: 'http', host: '', port: 8080, enabled: false },
      userAgent: { userAgent: navigator.userAgent, platform: navigator.platform, vendor: navigator.vendor, language: navigator.language, enabled: false },
      webgl: { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1060 6GB Direct3D11 vs_5_0 ps_5_0)', enabled: false },
      webrtc: { blockLocalIPs: true, fakeMediaDevices: true, enabled: false },
      geolocation: { latitude: 40.7128, longitude: -74.0060, accuracy: 10, enabled: false },
      canvas: { addNoise: true, noiseLevel: 1, enabled: false },
      language: { languages: ['en-US', 'en'], timezone: 'America/New_York', enabled: false }
    };
  }

  private injectScript(): void {
    if (!this.config) return;

    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('inject.js');
    script.dataset.config = JSON.stringify(this.config);

    (document.head || document.documentElement).appendChild(script);
    script.remove();
  }

  private setupMessageListener(): void {
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'CONFIG_UPDATE') {
        this.handleConfigUpdate(message.category, message.config);
      }
    });
  }

  private handleConfigUpdate(category: string, config: any): void {
    if (!this.config) return;

    this.config[category as keyof AntidetectConfig] = config;

    window.postMessage({
      type: 'ANTIDETECT_CONFIG_UPDATE',
      category,
      config
    }, '*');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new ContentScript());
} else {
  new ContentScript();
}