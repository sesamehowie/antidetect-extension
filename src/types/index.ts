export interface ProxyConfig {
  type: 'http' | 'https' | 'socks4' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
  enabled: boolean;
}

export interface UserAgentConfig {
  userAgent: string;
  platform: string;
  vendor: string;
  language: string;
  enabled: boolean;
}

export interface WebGLConfig {
  vendor: string;
  renderer: string;
  enabled: boolean;
}

export interface WebRTCConfig {
  blockLocalIPs: boolean;
  fakeMediaDevices: boolean;
  enabled: boolean;
}

export interface GeolocationConfig {
  latitude: number;
  longitude: number;
  accuracy: number;
  enabled: boolean;
}

export interface CanvasConfig {
  addNoise: boolean;
  noiseLevel: number;
  enabled: boolean;
}

export interface LanguageConfig {
  languages: string[];
  timezone: string;
  enabled: boolean;
}

export interface ScreenConfig {
  width: number;
  height: number;
  availWidth: number;
  availHeight: number;
  colorDepth: number;
  pixelDepth: number;
  enabled: boolean;
}

export interface AntidetectConfig {
  proxy: ProxyConfig;
  userAgent: UserAgentConfig;
  webgl: WebGLConfig;
  webrtc: WebRTCConfig;
  geolocation: GeolocationConfig;
  canvas: CanvasConfig;
  language: LanguageConfig;
  screen: ScreenConfig;
}

export const StorageKeys = {
  CONFIG: 'antidetect_config'
} as const;

export type ConfigCategory = keyof Omit<AntidetectConfig, 'enabled'>;