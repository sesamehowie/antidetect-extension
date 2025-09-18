import { ProxyConfig } from '@/types';
import { GeolocationService } from '@/utils/geolocation';
import { saveConfig, loadConfig } from '@/utils/storage';

export class ProxyManager {
  private currentConfig: ProxyConfig | null = null;

  async setProxy(config: ProxyConfig): Promise<void> {
    if (!config.host || !config.port || config.port <= 0 || config.port > 65535) {
      throw new Error('Invalid proxy configuration: host and valid port (1-65535) required');
    }

    // Set up proxy authentication using declarativeNetRequest if credentials provided
    if (config.username && config.password) {
      await this.setupProxyAuth(config);
    }

    // Create PAC script for better DNS control
    const pacScript = this.generatePACScript(config);

    const proxyConfig: chrome.proxy.ProxyConfig = {
      mode: 'pac_script',
      pacScript: {
        data: pacScript
      }
    };

    return new Promise((resolve, reject) => {
      chrome.proxy.settings.set(
        { value: proxyConfig, scope: 'regular' },
        async () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            this.currentConfig = config;
            console.log(`Proxy set: ${config.type}://${config.host}:${config.port}`);

            // Auto-sync geolocation and timezone with proxy IP
            await this.autoSyncWithProxyIP();

            resolve();
          }
        }
      );
    });
  }

  private async setupProxyAuth(config: ProxyConfig): Promise<void> {
    try {
      // Clear any existing auth rules
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [1]
      });

      // Create authorization header
      const credentials = btoa(`${config.username}:${config.password}`);

      // Add proxy authorization rule
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: [{
          id: 1,
          priority: 1,
          action: {
            type: 'modifyHeaders' as chrome.declarativeNetRequest.RuleActionType,
            requestHeaders: [{
              header: 'Proxy-Authorization',
              operation: 'set' as chrome.declarativeNetRequest.HeaderOperation,
              value: `Basic ${credentials}`
            }]
          },
          condition: {
            resourceTypes: [
              'main_frame' as chrome.declarativeNetRequest.ResourceType,
              'sub_frame' as chrome.declarativeNetRequest.ResourceType,
              'stylesheet' as chrome.declarativeNetRequest.ResourceType,
              'script' as chrome.declarativeNetRequest.ResourceType,
              'image' as chrome.declarativeNetRequest.ResourceType,
              'font' as chrome.declarativeNetRequest.ResourceType,
              'object' as chrome.declarativeNetRequest.ResourceType,
              'xmlhttprequest' as chrome.declarativeNetRequest.ResourceType,
              'ping' as chrome.declarativeNetRequest.ResourceType,
              'csp_report' as chrome.declarativeNetRequest.ResourceType,
              'media' as chrome.declarativeNetRequest.ResourceType,
              'websocket' as chrome.declarativeNetRequest.ResourceType,
              'other' as chrome.declarativeNetRequest.ResourceType
            ]
          }
        }]
      });

      console.log('Proxy authentication configured');
    } catch (error) {
      console.warn('Failed to setup proxy auth via declarativeNetRequest:', error);
    }
  }

  private generatePACScript(config: ProxyConfig): string {
    // For auth proxies, use PROXY scheme which supports authentication
    const scheme = (config.username && config.password) ? 'PROXY' : config.type.toUpperCase();
    const proxyUrl = `${scheme} ${config.host}:${config.port}`;

    return `
      function FindProxyForURL(url, host) {
        // Block direct DNS queries and force everything through proxy
        if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) {
          return "DIRECT";
        }

        // Block known DNS leak URLs
        if (host.includes('dnsleaktest') || host.includes('ipleak') ||
            host.includes('whatismyip') || host.includes('ipinfo')) {
          return "${proxyUrl}";
        }

        // Force all external traffic through proxy
        return "${proxyUrl}";
      }
    `;
  }

  async clearProxy(): Promise<void> {
    // Clear any proxy auth rules first
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [1]
      });
    } catch (error) {
      console.warn('Failed to clear proxy auth rules:', error);
    }

    const proxyConfig: chrome.proxy.ProxyConfig = {
      mode: 'direct'
    };

    return new Promise((resolve, reject) => {
      chrome.proxy.settings.set(
        { value: proxyConfig, scope: 'regular' },
        () => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            this.currentConfig = null;
            console.log('Proxy cleared');
            resolve();
          }
        }
      );
    });
  }

  getCurrentConfig(): ProxyConfig | null {
    return this.currentConfig;
  }

  private async autoSyncWithProxyIP(): Promise<void> {
    try {
      console.log('Auto-syncing geolocation and timezone with proxy IP...');

      // Wait a moment for proxy to be fully active
      await new Promise(resolve => setTimeout(resolve, 2000));

      const location = await GeolocationService.getLocationFromIP(true);
      console.log('Detected proxy location:', location);

      const currentConfig = await loadConfig();

      // Update geolocation settings
      currentConfig.geolocation = {
        ...currentConfig.geolocation,
        latitude: location.latitude,
        longitude: location.longitude,
        enabled: true
      };

      // Update timezone
      currentConfig.language = {
        ...currentConfig.language,
        timezone: location.timezone,
        enabled: true
      };

      // Mark as auto-synced so UI can disable manual controls
      (currentConfig as any)._autoSynced = true;

      await saveConfig(currentConfig);

      console.log(`✅ Auto-synced to proxy IP: ${location.ip} (${location.city}, ${location.country})`);
      console.log(`Timezone: ${location.timezone}, Coords: ${location.latitude}, ${location.longitude}`);

    } catch (error) {
      console.error('Failed to auto-sync with proxy IP:', error);
    }
  }

}