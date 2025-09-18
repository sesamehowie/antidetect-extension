import { AntidetectConfig } from '@/types';
import { loadConfig } from '@/utils/storage';
import { ProxyManager } from './proxy';

class BackgroundService {
  private proxyManager: ProxyManager;

  constructor() {
    this.proxyManager = new ProxyManager();
    this.initialize();
  }

  private async initialize(): Promise<void> {
    console.log('Antidetect extension background service started');

    try {
      const config = await loadConfig();

      await this.applyConfiguration(config);

      this.setupMessageHandlers();
      this.setupStorageListener();
    } catch (error) {
      console.error('Failed to initialize background service:', error);
    }
  }

  private setupMessageHandlers(): void {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender)
        .then(sendResponse)
        .catch(error => {
          console.error('Message handler error:', error);
          sendResponse({ error: error.message });
        });
      return true;
    });
  }

  private setupStorageListener(): void {
    chrome.storage.onChanged.addListener(async (changes) => {
      if (changes.antidetect_config) {
        const config = changes.antidetect_config.newValue as AntidetectConfig;
        await this.applyConfiguration(config);
      }
    });
  }

  private async handleMessage(message: any, sender: chrome.runtime.MessageSender): Promise<any> {
    switch (message.type) {
      case 'GET_CONFIG':
        return await loadConfig();

      case 'PING':
        return { status: 'ok' };

      default:
        throw new Error(`Unknown message type: ${message.type}`);
    }
  }


  private async applyConfiguration(config: AntidetectConfig): Promise<void> {
    try {
      if (config?.proxy?.enabled) {
        await this.proxyManager.setProxy(config.proxy);
      } else {
        await this.proxyManager.clearProxy();
      }
    } catch (error) {
      console.error('Failed to apply configuration:', error);
    }
  }
}

new BackgroundService();