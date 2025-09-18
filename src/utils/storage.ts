import { AntidetectConfig, StorageKeys } from '@/types';

export const getDefaultConfig = (): AntidetectConfig => ({
  proxy: {
    type: 'http',
    host: '',
    port: 8080,
    username: '',
    password: '',
    enabled: false
  },
  userAgent: {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    vendor: navigator.vendor,
    language: navigator.language,
    enabled: false
  },
  webgl: {
    vendor: 'Google Inc. (NVIDIA)',
    renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    enabled: false
  },
  webrtc: {
    blockLocalIPs: true,
    fakeMediaDevices: true,
    enabled: false
  },
  geolocation: {
    latitude: 40.7128,
    longitude: -74.0060,
    accuracy: 10,
    enabled: false
  },
  canvas: {
    addNoise: true,
    noiseLevel: 0.5, // More subtle noise
    enabled: false
  },
  language: {
    languages: ['en-US', 'en'],
    timezone: 'America/New_York',
    enabled: false
  },
  screen: {
    width: 1920,
    height: 1080,
    availWidth: 1920,
    availHeight: 1040,
    colorDepth: 24,
    pixelDepth: 24,
    enabled: false
  }
});

export const saveConfig = async (config: AntidetectConfig): Promise<void> => {
  await chrome.storage.sync.set({ [StorageKeys.CONFIG]: config });
};

export const loadConfig = async (): Promise<AntidetectConfig> => {
  const result = await chrome.storage.sync.get(StorageKeys.CONFIG);
  return result[StorageKeys.CONFIG] || getDefaultConfig();
};

export const updateConfigCategory = async <K extends keyof AntidetectConfig>(
  category: K,
  updates: Partial<AntidetectConfig[K]>
): Promise<void> => {
  const config = await loadConfig();
  config[category] = { ...config[category], ...updates };
  await saveConfig(config);
};