import { AntidetectConfig } from '@/types';

class InjectedScript {
  private config: AntidetectConfig;

  constructor() {
    try {
      // CRITICAL: Apply basic overrides immediately before anything else
      this.applyEmergencyOverrides();

      const configElement = document.querySelector('script[data-config]') as HTMLScriptElement;
      const configData = configElement?.dataset.config;

      if (configData) {
        this.config = JSON.parse(configData);
      } else {
        this.config = this.getDefaultConfig();
      }

      this.validateConfig();
      this.applyOverrides();
      this.setupUpdateListener();
    } catch (error) {
      console.error('Failed to initialize injected script:', error);
      this.config = this.getDefaultConfig();
      this.applyEmergencyOverrides();
      this.applyOverrides();
      this.setupUpdateListener();
    }
  }

  private applyEmergencyOverrides(): void {
    // Apply basic overrides IMMEDIATELY but don't break legitimate functionality

    // MINIMAL: Only block exact known leak APIs
    const originalFetch = window.fetch;
    window.fetch = function(input: RequestInfo | URL, init?: RequestInit) {
      const url = input.toString();

      // Only block very specific IP detection APIs
      const blockedApis = ['api.ipify.org', 'ifconfig.me/ip', 'icanhazip.com'];
      if (blockedApis.some(api => url.includes(api))) {
        console.log('🚫 Blocked IP API:', url);
        return Promise.reject(new Error('Blocked for privacy'));
      }

      return originalFetch.call(this, input, init);
    };

    // Minimal XHR blocking
    const originalXhrOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method: string, url: string | URL, async?: boolean, username?: string | null, password?: string | null) {
      const urlStr = url.toString();

      // Only block very specific IP detection APIs
      const blockedApis = ['api.ipify.org', 'ifconfig.me/ip', 'icanhazip.com'];
      if (blockedApis.some(api => urlStr.includes(api))) {
        console.log('🚫 XHR blocked IP API:', url);
        throw new Error('Blocked for privacy');
      }

      return originalXhrOpen.call(this, method, url, async, username, password);
    };

    // Override screen dimensions immediately (safe)
    if (window.screen) {
      Object.defineProperty(window.screen, 'width', {
        get: () => 1920,
        configurable: true
      });
      Object.defineProperty(window.screen, 'height', {
        get: () => 1080,
        configurable: true
      });
      Object.defineProperty(window.screen, 'availWidth', {
        get: () => 1920,
        configurable: true
      });
      Object.defineProperty(window.screen, 'availHeight', {
        get: () => 1040,
        configurable: true
      });
    }

    // Override timezone immediately (safe)
    Date.prototype.getTimezoneOffset = function() {
      return -300; // EST as default
    };

    // Override window dimensions immediately (safe)
    Object.defineProperty(window, 'innerWidth', {
      get: () => 1920,
      configurable: true
    });
    Object.defineProperty(window, 'innerHeight', {
      get: () => 1040,
      configurable: true
    });

    // EMERGENCY: Ultra-aggressive WebRTC blocking BEFORE any scripts run
    const webrtcApis = [
      'RTCPeerConnection', 'webkitRTCPeerConnection', 'mozRTCPeerConnection',
      'RTCIceCandidate', 'RTCSessionDescription', 'RTCDataChannel',
      'RTCRtpSender', 'RTCRtpReceiver', 'RTCStatsReport', 'RTCCertificate'
    ];

    // Level 1: Immediate deletion
    webrtcApis.forEach(api => {
      if ((window as any)[api]) {
        (window as any)[api] = undefined;
        delete (window as any)[api];
      }
    });

    // Level 2: Preventative redefinition with non-configurable locks
    webrtcApis.forEach(api => {
      try {
        Object.defineProperty(window, api, {
          get: () => {
            console.log(`🚫 EMERGENCY: ${api} access blocked`);
            throw new Error(`${api} has been permanently disabled`);
          },
          set: () => {
            console.log(`🚫 EMERGENCY: ${api} assignment blocked`);
          },
          configurable: false,
          enumerable: false
        });
      } catch (e) {
        // If property already exists and can't be redefined, try to nullify
        try {
          (window as any)[api] = null;
        } catch (e2) {}
      }
    });

    // Level 3: Block network access to STUN servers immediately
    if (window.fetch) {
      const originalFetch = window.fetch;
      window.fetch = function(input: RequestInfo | URL, init?: RequestInit) {
        const url = input.toString();
        if (url.includes('stun:') || url.includes('turn:') ||
            url.includes('8.8.8.8') || url.includes('8.8.4.4') ||
            url.match(/\d+\.\d+\.\d+\.\d+:\d{4,5}/)) {
          console.log('🚫 EMERGENCY: Blocked STUN/server request:', url);
          return Promise.reject(new Error('Network request blocked'));
        }
        return originalFetch.call(this, input, init);
      };
    }

    // Level 4: Block getUserMedia family with extreme prejudice
    if (navigator.mediaDevices) {
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        get: () => {
          console.log('🚫 EMERGENCY: getUserMedia blocked');
          throw new Error('getUserMedia permanently disabled');
        },
        set: () => {},
        configurable: false
      });

      Object.defineProperty(navigator.mediaDevices, 'enumerateDevices', {
        get: () => {
          console.log('🚫 EMERGENCY: enumerateDevices blocked');
          return async () => [];
        },
        set: () => {},
        configurable: false
      });
    }

    // Level 5: Block creation of any WebRTC-related constructors
    ['RTCPeerConnection', 'webkitRTCPeerConnection', 'mozRTCPeerConnection'].forEach(constructor => {
      if ((window as any)[constructor]) {
        try {
          (window as any)[constructor] = function() {
            throw new Error(`${constructor} constructor blocked`);
          };
          (window as any)[constructor].prototype = null;
        } catch (e) {}
      }
    });

    console.log('🚫 EMERGENCY: WebRTC ULTRA-NUCLEAR ANNIHILATION COMPLETE');
  }

  private getDefaultConfig(): AntidetectConfig {
    return {
      proxy: { type: 'http', host: '', port: 8080, enabled: false },
      userAgent: { userAgent: navigator.userAgent, platform: navigator.platform || 'Win32', vendor: navigator.vendor || 'Google Inc.', language: navigator.language, enabled: false },
      webgl: { vendor: 'Google Inc. (NVIDIA)', renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)', enabled: false },
      webrtc: { blockLocalIPs: true, fakeMediaDevices: true, enabled: false },
      geolocation: { latitude: 40.7128, longitude: -74.0060, accuracy: 10, enabled: false },
      canvas: { addNoise: true, noiseLevel: 0.5, enabled: false },
      language: { languages: ['en-US', 'en'], timezone: 'America/New_York', enabled: false },
      screen: { width: 1920, height: 1080, availWidth: 1920, availHeight: 1040, colorDepth: 24, pixelDepth: 24, enabled: false }
    };
  }

  private validateConfig(): void {
    const defaultConfig = this.getDefaultConfig();

    // Ensure all required properties exist with proper defaults
    if (!this.config.userAgent || typeof this.config.userAgent.enabled === 'undefined') {
      this.config.userAgent = defaultConfig.userAgent;
    }
    if (!this.config.webgl || typeof this.config.webgl.enabled === 'undefined') {
      this.config.webgl = defaultConfig.webgl;
    }
    if (!this.config.webrtc || typeof this.config.webrtc.enabled === 'undefined') {
      this.config.webrtc = defaultConfig.webrtc;
    }
    if (!this.config.geolocation || typeof this.config.geolocation.enabled === 'undefined') {
      this.config.geolocation = defaultConfig.geolocation;
    }
    if (!this.config.canvas || typeof this.config.canvas.enabled === 'undefined') {
      this.config.canvas = defaultConfig.canvas;
    }
    if (!this.config.language || typeof this.config.language.enabled === 'undefined') {
      this.config.language = defaultConfig.language;
    }
    if (!this.config.proxy || typeof this.config.proxy.enabled === 'undefined') {
      this.config.proxy = defaultConfig.proxy;
    }
    if (!this.config.screen || typeof this.config.screen.enabled === 'undefined') {
      this.config.screen = defaultConfig.screen;
    }
  }

  private applyOverrides(): void {
    this.overrideUserAgent();
    this.overrideWebGL();
    this.overrideWebRTC();
    this.overrideGeolocation();
    this.overrideCanvas();
    this.overrideLanguage();
    this.overrideScreen();
    this.overrideHeaders();
    this.overrideHardwareAPIs();
    this.overrideWindowsDNSLeaks();
    this.overrideDNSLeaks();
    this.overrideIPLeaks();
  }

  private overrideUserAgent(): void {
    if (!this.config?.userAgent?.enabled) return;

    const { userAgent, platform, vendor, language } = this.config.userAgent;

    Object.defineProperty(Navigator.prototype, 'userAgent', {
      get: () => userAgent,
      configurable: true
    });

    Object.defineProperty(Navigator.prototype, 'platform', {
      get: () => platform,
      configurable: true
    });

    Object.defineProperty(Navigator.prototype, 'vendor', {
      get: () => vendor,
      configurable: true
    });

    Object.defineProperty(Navigator.prototype, 'language', {
      get: () => language,
      configurable: true
    });
  }

  private overrideWebGL(): void {
    if (!this.config?.webgl?.enabled) return;

    const { vendor, renderer } = this.config.webgl;

    // Override both WebGL1 and WebGL2 contexts with comprehensive spoofing
    [WebGLRenderingContext, WebGL2RenderingContext].forEach(Context => {
      if (!Context) return;

      const getExtension = Context.prototype.getExtension;
      Context.prototype.getExtension = function(name: string) {
        if (name === 'WEBGL_debug_renderer_info') {
          // Return a fake extension object with controlled values
          return {
            UNMASKED_VENDOR_WEBGL: 37445,
            UNMASKED_RENDERER_WEBGL: 37446
          };
        }
        return getExtension.call(this, name);
      };

      const getParameter = Context.prototype.getParameter;
      Context.prototype.getParameter = function(parameter: number) {
        // Return spoofed values for renderer info
        if (parameter === 37445) return vendor; // UNMASKED_VENDOR_WEBGL
        if (parameter === 37446) return renderer; // UNMASKED_RENDERER_WEBGL

        // Return consistent spoofed values for basic info
        if (parameter === 7936) return vendor; // VENDOR
        if (parameter === 7937) return renderer; // RENDERER
        if (parameter === 7938) return 'WebGL 1.0 (OpenGL ES 2.0 Chromium)'; // VERSION

        // Spoof shader language version to match
        if (parameter === 35724) return 'WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)'; // SHADING_LANGUAGE_VERSION

        // Override capabilities to match spoofed hardware
        if (parameter === 3379) return 16384; // MAX_TEXTURE_SIZE
        if (parameter === 34024) return 16384; // MAX_CUBE_MAP_TEXTURE_SIZE
        if (parameter === 34076) return 4096; // MAX_RENDERBUFFER_SIZE
        if (parameter === 34930) return 16; // MAX_VERTEX_TEXTURE_IMAGE_UNITS
        if (parameter === 34921) return 16; // MAX_TEXTURE_IMAGE_UNITS
        if (parameter === 35660) return 32; // MAX_COMBINED_TEXTURE_IMAGE_UNITS
        if (parameter === 36347) return 4096; // MAX_VERTEX_UNIFORM_VECTORS
        if (parameter === 36348) return 1024; // MAX_FRAGMENT_UNIFORM_VECTORS
        if (parameter === 36349) return 16; // MAX_VARYING_VECTORS

        // Override precision info to be consistent
        if (parameter === 36338 || parameter === 36337 || parameter === 36336) { // VERTEX_SHADER precision
          return new Int32Array([23, 127, 127]);
        }
        if (parameter === 36341 || parameter === 36340 || parameter === 36339) { // FRAGMENT_SHADER precision
          return new Int32Array([23, 127, 127]);
        }

        return getParameter.call(this, parameter);
      };

      // Override getShaderPrecisionFormat to return consistent values
      const getShaderPrecisionFormat = Context.prototype.getShaderPrecisionFormat;
      Context.prototype.getShaderPrecisionFormat = function(shaderType: number, precisionType: number) {
        return {
          rangeMin: 127,
          rangeMax: 127,
          precision: 23
        } as WebGLShaderPrecisionFormat;
      };

      // Override getSupportedExtensions to return controlled list
      const getSupportedExtensions = Context.prototype.getSupportedExtensions;
      Context.prototype.getSupportedExtensions = function() {
        // Return a realistic but controlled extension list
        return [
          'ANGLE_instanced_arrays',
          'EXT_blend_minmax',
          'EXT_color_buffer_half_float',
          'EXT_disjoint_timer_query',
          'EXT_frag_depth',
          'EXT_shader_texture_lod',
          'EXT_texture_filter_anisotropic',
          'WEBKIT_EXT_texture_filter_anisotropic',
          'EXT_sRGB',
          'OES_element_index_uint',
          'OES_standard_derivatives',
          'OES_texture_float',
          'OES_texture_half_float',
          'OES_vertex_array_object',
          'WEBGL_color_buffer_float',
          'WEBGL_compressed_texture_s3tc',
          'WEBGL_debug_renderer_info',
          'WEBGL_debug_shaders',
          'WEBGL_depth_texture',
          'WEBGL_draw_buffers',
          'WEBGL_lose_context'
        ];
      };
    });
  }

  private overrideWebRTC(): void {
    if (!this.config?.webrtc?.enabled) return;

    if (this.config.webrtc.blockLocalIPs) {
      // ULTRA NUCLEAR OPTION: Multiple levels of WebRTC annihilation

      // Level 1: Define property blockers that prevent ANY access
      const webrtcApis = [
        'RTCPeerConnection', 'webkitRTCPeerConnection', 'mozRTCPeerConnection',
        'RTCIceCandidate', 'RTCSessionDescription', 'RTCDataChannel',
        'RTCRtpSender', 'RTCRtpReceiver', 'RTCStatsReport', 'RTCCertificate'
      ];

      webrtcApis.forEach(api => {
        Object.defineProperty(window, api, {
          get: () => {
            console.log(`🚫 ${api} access blocked`);
            throw new Error(`${api} is not available`);
          },
          set: () => {
            console.log(`🚫 ${api} assignment blocked`);
          },
          configurable: false,
          enumerable: false
        });
      });

      // Level 2: SDP Filtering - Intercept any potential SDP data
      const originalStringify = JSON.stringify;
      JSON.stringify = function(value: any, ...args: any[]) {
        if (typeof value === 'object' && value !== null) {
          const str = originalStringify(value);
          // Block SDP data that contains IP addresses
          if (str.includes('candidate:') || str.includes('a=candidate')) {
            console.log('🚫 Blocked SDP data containing IP candidates');
            return originalStringify({blocked: 'SDP_filtered'});
          }
        }
        return originalStringify.call(this, value, ...args);
      };

      // Level 3: Deep prototype pollution to prevent any WebRTC reconstruction
      try {
        if (typeof RTCPeerConnection !== 'undefined') {
          RTCPeerConnection.prototype = null;
          (window as any).RTCPeerConnection = null;
        }
      } catch (e) {}

      try {
        if (typeof (window as any).webkitRTCPeerConnection !== 'undefined') {
          (window as any).webkitRTCPeerConnection.prototype = null;
          (window as any).webkitRTCPeerConnection = null;
        }
      } catch (e) {}

      // Level 4: Block WebRTC-related events at the deepest level
      const originalAddEventListener = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function(type: string, listener: any, options?: any) {
        const webrtcEvents = ['icecandidate', 'icecandidateerror', 'iceconnectionstatechange',
                             'icegatheringstatechange', 'negotiationneeded', 'datachannel', 'track'];
        if (webrtcEvents.includes(type)) {
          console.log(`🚫 Blocked WebRTC event listener: ${type}`);
          return;
        }
        return originalAddEventListener.call(this, type, listener, options);
      };

      // Level 5: Completely destroy getUserMedia family
      if (navigator.mediaDevices) {
        Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
          get: () => {
            console.log('🚫 getUserMedia access blocked');
            throw new Error('getUserMedia is not available');
          },
          set: () => {},
          configurable: false
        });

        Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', {
          get: () => {
            console.log('🚫 getDisplayMedia access blocked');
            throw new Error('getDisplayMedia is not available');
          },
          set: () => {},
          configurable: false
        });

        // Block enumerateDevices too
        Object.defineProperty(navigator.mediaDevices, 'enumerateDevices', {
          get: () => {
            console.log('🚫 enumerateDevices access blocked');
            return async () => [];
          },
          set: () => {},
          configurable: false
        });
      }

      // Level 6: Block legacy getUserMedia variants
      ['getUserMedia', 'webkitGetUserMedia', 'mozGetUserMedia'].forEach(method => {
        Object.defineProperty(navigator, method, {
          get: () => {
            console.log(`🚫 ${method} access blocked`);
            throw new Error(`${method} is not available`);
          },
          set: () => {},
          configurable: false
        });
      });

      // Level 7: Block STUN/TURN server access via network interception
      const originalFetch = window.fetch;
      window.fetch = function(input: RequestInfo | URL, init?: RequestInit) {
        const url = input.toString();
        if (url.includes('stun:') || url.includes('turn:') ||
            url.includes('.stun.') || url.includes('.turn.') ||
            url.match(/:\d{3434}/) || url.match(/stun\d+/)) {
          console.log('🚫 Blocked STUN/TURN server request:', url);
          return Promise.reject(new Error('STUN/TURN blocked'));
        }
        return originalFetch.call(this, input, init);
      };

      console.log('🚫 WebRTC ULTRA NUCLEAR ERADICATION COMPLETE');
    }

    if (this.config.webrtc.fakeMediaDevices && navigator.mediaDevices?.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices = async () => {
        return [
          {
            deviceId: 'default',
            groupId: 'group1',
            kind: 'audioinput' as MediaDeviceKind,
            label: 'Default - Microphone',
            toJSON: () => ({
              deviceId: 'default',
              groupId: 'group1',
              kind: 'audioinput' as MediaDeviceKind,
              label: 'Default - Microphone'
            })
          } as MediaDeviceInfo,
          {
            deviceId: 'default',
            groupId: 'group2',
            kind: 'videoinput' as MediaDeviceKind,
            label: 'Default - Camera',
            toJSON: () => ({
              deviceId: 'default',
              groupId: 'group2',
              kind: 'videoinput' as MediaDeviceKind,
              label: 'Default - Camera'
            })
          } as MediaDeviceInfo
        ];
      };
    }
  }

  private overrideGeolocation(): void {
    if (!this.config?.geolocation?.enabled) return;

    const { latitude, longitude, accuracy } = this.config.geolocation;

    Object.defineProperty(Navigator.prototype, 'geolocation', {
      value: {
        getCurrentPosition: (success: PositionCallback) => {
          const position = {
            coords: {
              latitude,
              longitude,
              accuracy,
              altitude: null,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
              toJSON: function() {
                return {
                  latitude: this.latitude,
                  longitude: this.longitude,
                  accuracy: this.accuracy,
                  altitude: this.altitude,
                  altitudeAccuracy: this.altitudeAccuracy,
                  heading: this.heading,
                  speed: this.speed
                };
              }
            },
            timestamp: Date.now(),
            toJSON: function() {
              return {
                coords: this.coords,
                timestamp: this.timestamp
              };
            }
          } as GeolocationPosition;
          success(position);
        },
        watchPosition: () => {
          return this.config.geolocation.enabled ? 1 : 0;
        },
        clearWatch: () => {}
      },
      configurable: true
    });
  }

  private overrideCanvas(): void {
    if (!this.config?.canvas?.enabled || !this.config?.canvas?.addNoise) return;

    const getImageData = CanvasRenderingContext2D.prototype.getImageData;
    const self = this;
    CanvasRenderingContext2D.prototype.getImageData = function(sx: number, sy: number, sw: number, sh: number, settings?: ImageDataSettings) {
      const imageData = getImageData.call(this, sx, sy, sw, sh, settings);

      const noise = self.config?.canvas?.noiseLevel || 0.5;
      // Apply extremely subtle, deterministic noise based on canvas content
      const seed = imageData.data[0] + imageData.data[1] + imageData.data[2];
      let pseudoRandom = seed;

      for (let i = 0; i < imageData.data.length; i += 4) {
        // Create deterministic pseudo-random for consistency
        pseudoRandom = (pseudoRandom * 9301 + 49297) % 233280;
        const rand = pseudoRandom / 233280;

        // Only modify a tiny percentage of pixels very subtly
        if (rand < 0.05) {
          const variation = (rand - 0.5) * noise * 0.1; // Extremely small variation
          imageData.data[i] = Math.max(0, Math.min(255, Math.round(imageData.data[i] + variation)));
          imageData.data[i + 1] = Math.max(0, Math.min(255, Math.round(imageData.data[i + 1] + variation)));
          imageData.data[i + 2] = Math.max(0, Math.min(255, Math.round(imageData.data[i + 2] + variation)));
        }
      }

      return imageData;
    };

    const toDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function(...args: any[]) {
      const ctx = this.getContext('2d');
      if (ctx) {
        const imageData = ctx.getImageData(0, 0, this.width, this.height);
        ctx.putImageData(imageData, 0, 0);
      }
      return toDataURL.apply(this, args);
    };
  }

  private overrideLanguage(): void {
    if (!this.config?.language?.enabled) return;

    const { languages, timezone } = this.config.language;

    Object.defineProperty(Navigator.prototype, 'languages', {
      get: () => languages,
      configurable: true
    });

    // Comprehensive timezone override
    if (Intl.DateTimeFormat) {
      const resolvedOptions = Intl.DateTimeFormat.prototype.resolvedOptions;
      Intl.DateTimeFormat.prototype.resolvedOptions = function() {
        const options = resolvedOptions.call(this);
        options.timeZone = timezone;
        return options;
      };

      // Override constructor to force timezone
      const OriginalDateTimeFormat = Intl.DateTimeFormat;
      Intl.DateTimeFormat = function(locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
        const enhancedOptions = {
          ...options,
          timeZone: timezone
        };
        return new OriginalDateTimeFormat(locales, enhancedOptions);
      } as any;
    }

    // COMPREHENSIVE: Override ALL timezone detection methods
    Date.prototype.getTimezoneOffset = function() {
      try {
        // Calculate accurate timezone offset for spoofed timezone
        const testDate = new Date('2024-01-15T12:00:00Z'); // Use consistent date
        const utcTime = testDate.getTime();
        const localTime = new Date(testDate.toLocaleString('en-CA', { timeZone: timezone })).getTime();
        const offset = (utcTime - localTime) / (1000 * 60);
        return Math.round(offset);
      } catch (e) {
        return -300; // Default to EST if calculation fails
      }
    };

    // Override ALL date formatting methods
    const originalToLocaleString = Date.prototype.toLocaleString;
    Date.prototype.toLocaleString = function(locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
      const enhancedOptions = { ...options, timeZone: timezone };
      return originalToLocaleString.call(this, locales, enhancedOptions);
    };

    const originalToLocaleDateString = Date.prototype.toLocaleDateString;
    Date.prototype.toLocaleDateString = function(locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
      const enhancedOptions = { ...options, timeZone: timezone };
      return originalToLocaleDateString.call(this, locales, enhancedOptions);
    };

    const originalToLocaleTimeString = Date.prototype.toLocaleTimeString;
    Date.prototype.toLocaleTimeString = function(locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
      const enhancedOptions = { ...options, timeZone: timezone };
      return originalToLocaleTimeString.call(this, locales, enhancedOptions);
    };

    // Override toString methods to reflect timezone
    Date.prototype.toString = function() {
      const localDate = new Date(this.toLocaleString('en-CA', { timeZone: timezone }));
      const offsetMinutes = this.getTimezoneOffset();
      const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
      const offsetMins = Math.abs(offsetMinutes) % 60;
      const offsetSign = offsetMinutes <= 0 ? '+' : '-';
      const offsetStr = `GMT${offsetSign}${offsetHours.toString().padStart(2, '0')}${offsetMins.toString().padStart(2, '0')}`;

      return localDate.toDateString() + ' ' + localDate.toTimeString().split(' ')[0] + ' ' + offsetStr;
    };

    // Override toTimeString
    Date.prototype.toTimeString = function() {
      return this.toString().split(' ').slice(1).join(' ');
    };

    // Override Temporal API if available (future web standard)
    if ('Temporal' in window && (window as any).Temporal?.Now) {
      (window as any).Temporal.Now.timeZone = () => timezone;
    }

    // Also override Intl.locale
    try {
      Object.defineProperty(Intl, 'locale', {
        get: () => languages[0],
        configurable: true
      });
    } catch (e) {
      // Ignore if not supported
    }
  }

  private overrideScreen(): void {
    if (!this.config?.screen?.enabled) return;

    const { width, height, availWidth, availHeight, colorDepth, pixelDepth } = this.config.screen;

    // Override screen properties
    Object.defineProperty(Screen.prototype, 'width', {
      get: () => width,
      configurable: true
    });

    Object.defineProperty(Screen.prototype, 'height', {
      get: () => height,
      configurable: true
    });

    Object.defineProperty(Screen.prototype, 'availWidth', {
      get: () => availWidth,
      configurable: true
    });

    Object.defineProperty(Screen.prototype, 'availHeight', {
      get: () => availHeight,
      configurable: true
    });

    Object.defineProperty(Screen.prototype, 'colorDepth', {
      get: () => colorDepth,
      configurable: true
    });

    Object.defineProperty(Screen.prototype, 'pixelDepth', {
      get: () => pixelDepth,
      configurable: true
    });

    // Override additional screen properties for consistency
    Object.defineProperty(Screen.prototype, 'orientation', {
      get: () => ({
        angle: width > height ? 0 : 90,
        type: width > height ? 'landscape-primary' : 'portrait-primary'
      }),
      configurable: true
    });

    // COMPREHENSIVE: Override ALL screen dimension detection methods
    Object.defineProperty(window, 'innerWidth', {
      get: () => availWidth,
      configurable: true
    });

    Object.defineProperty(window, 'innerHeight', {
      get: () => availHeight,
      configurable: true
    });

    Object.defineProperty(window, 'outerWidth', {
      get: () => width,
      configurable: true
    });

    Object.defineProperty(window, 'outerHeight', {
      get: () => height,
      configurable: true
    });

    // Override document dimensions
    Object.defineProperty(document.documentElement, 'clientWidth', {
      get: () => availWidth,
      configurable: true
    });

    Object.defineProperty(document.documentElement, 'clientHeight', {
      get: () => availHeight,
      configurable: true
    });

    Object.defineProperty(document.documentElement, 'scrollWidth', {
      get: () => availWidth,
      configurable: true
    });

    Object.defineProperty(document.documentElement, 'scrollHeight', {
      get: () => availHeight,
      configurable: true
    });

    Object.defineProperty(document.documentElement, 'offsetWidth', {
      get: () => availWidth,
      configurable: true
    });

    Object.defineProperty(document.documentElement, 'offsetHeight', {
      get: () => availHeight,
      configurable: true
    });

    // Override document.body dimensions if it exists
    const overrideBodyDimensions = () => {
      if (document.body) {
        Object.defineProperty(document.body, 'clientWidth', {
          get: () => availWidth,
          configurable: true
        });

        Object.defineProperty(document.body, 'clientHeight', {
          get: () => availHeight,
          configurable: true
        });

        Object.defineProperty(document.body, 'scrollWidth', {
          get: () => availWidth,
          configurable: true
        });

        Object.defineProperty(document.body, 'scrollHeight', {
          get: () => availHeight,
          configurable: true
        });

        Object.defineProperty(document.body, 'offsetWidth', {
          get: () => availWidth,
          configurable: true
        });

        Object.defineProperty(document.body, 'offsetHeight', {
          get: () => availHeight,
          configurable: true
        });
      }
    };

    // Override immediately and also when DOM loads
    overrideBodyDimensions();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', overrideBodyDimensions);
    }

    // Override getBoundingClientRect for document elements
    const originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function() {
      const result = originalGetBoundingClientRect.call(this);

      // Override for html and body elements
      if (this === document.documentElement || this === document.body) {
        return {
          ...result,
          width: availWidth,
          height: availHeight,
          right: availWidth,
          bottom: availHeight
        } as DOMRect;
      }

      return result;
    };

    // Override CSS media queries for screen resolution
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = function(query: string) {
      // Override width/height queries to match our spoofed dimensions
      if (query.includes('width')) {
        const widthMatch = query.match(/\((?:max-|min-)?width:\s*(\d+)px\)/);
        if (widthMatch) {
          const queryWidth = parseInt(widthMatch[1]);
          if (query.includes('max-width')) {
            return { matches: availWidth <= queryWidth, media: query } as MediaQueryList;
          } else if (query.includes('min-width')) {
            return { matches: availWidth >= queryWidth, media: query } as MediaQueryList;
          } else {
            return { matches: availWidth === queryWidth, media: query } as MediaQueryList;
          }
        }
      }
      if (query.includes('height')) {
        const heightMatch = query.match(/\((?:max-|min-)?height:\s*(\d+)px\)/);
        if (heightMatch) {
          const queryHeight = parseInt(heightMatch[1]);
          if (query.includes('max-height')) {
            return { matches: availHeight <= queryHeight, media: query } as MediaQueryList;
          } else if (query.includes('min-height')) {
            return { matches: availHeight >= queryHeight, media: query } as MediaQueryList;
          } else {
            return { matches: availHeight === queryHeight, media: query } as MediaQueryList;
          }
        }
      }
      return originalMatchMedia.call(this, query);
    };
  }

  private overrideHeaders(): void {
    // Override XMLHttpRequest to add consistent headers
    const originalXhrOpen = XMLHttpRequest.prototype.open;
    const originalXhrSetRequestHeader = XMLHttpRequest.prototype.setRequestHeader;

    XMLHttpRequest.prototype.open = function(method: string, url: string | URL, async?: boolean, username?: string | null, password?: string | null) {
      this._url = url.toString();
      return originalXhrOpen.call(this, method, url, async, username, password);
    };

    XMLHttpRequest.prototype.setRequestHeader = function(name: string, value: string) {
      // Block headers that could leak information
      const blockedHeaders = ['x-forwarded-for', 'x-real-ip', 'client-ip'];
      if (blockedHeaders.includes(name.toLowerCase())) {
        return;
      }
      return originalXhrSetRequestHeader.call(this, name, value);
    };

    // Override fetch to control headers
    const originalFetch = window.fetch;
    window.fetch = function(input: RequestInfo | URL, init?: RequestInit) {
      const enhancedInit: RequestInit = {
        ...init,
        cache: 'no-cache',
        headers: {
          ...init?.headers,
          // Add consistent browser headers
          'Sec-CH-UA': '"Chromium";v="130", "Google Chrome";v="130", "Not?A_Brand";v="99"',
          'Sec-CH-UA-Mobile': '?0',
          'Sec-CH-UA-Platform': '"Windows"',
          'Sec-Fetch-Dest': 'empty',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Site': 'same-origin'
        }
      };

      // Remove blocked headers
      if (enhancedInit.headers) {
        const headers = new Headers(enhancedInit.headers);
        headers.delete('x-forwarded-for');
        headers.delete('x-real-ip');
        headers.delete('client-ip');
        enhancedInit.headers = headers;
      }

      return originalFetch.call(this, input, enhancedInit);
    };
  }

  private overrideHardwareAPIs(): void {
    // Override hardware-related APIs that can reveal fingerprint spoofing

    // Override memory information
    if ('deviceMemory' in navigator) {
      Object.defineProperty(Navigator.prototype, 'deviceMemory', {
        get: () => 8, // Common value
        configurable: true
      });
    }

    // Override hardware concurrency (CPU cores)
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', {
      get: () => {
        // Return a reasonable value based on spoofed hardware
        const cores = this.config?.userAgent?.userAgent?.includes('Mobile') ? 4 : 8;
        return cores;
      },
      configurable: true
    });

    // Override connection information
    if ('connection' in navigator) {
      Object.defineProperty(Navigator.prototype, 'connection', {
        get: () => ({
          effectiveType: '4g',
          downlink: 10,
          rtt: 50,
          saveData: false
        }),
        configurable: true
      });
    }

    // Override performance API timing to be less detectable
    if (window.performance && window.performance.now) {
      const originalNow = window.performance.now;
      let timeOffset = 0;

      window.performance.now = function() {
        const realTime = originalNow.call(this);
        // Add small random variation to make timing attacks harder
        timeOffset += (Math.random() - 0.5) * 0.1;
        return Math.max(0, realTime + timeOffset);
      };
    }

    // Override requestIdleCallback to avoid timing-based detection
    if (window.requestIdleCallback) {
      const originalRequestIdleCallback = window.requestIdleCallback;
      window.requestIdleCallback = function(callback: IdleRequestCallback, options?: IdleRequestOptions) {
        // Add slight delay to avoid timing patterns
        return originalRequestIdleCallback.call(this, (deadline: any) => {
          setTimeout(() => callback(deadline), Math.random() * 2);
        }, options);
      };
    }

    // Override Notification permission to avoid permission-based fingerprinting
    if (window.Notification) {
      Object.defineProperty(Notification, 'permission', {
        get: () => 'default',
        configurable: true
      });
    }

    // Override clipboard API to avoid permission leaks
    if ('clipboard' in navigator) {
      Object.defineProperty(Navigator.prototype, 'clipboard', {
        get: () => ({
          readText: () => Promise.reject(new Error('Access denied')),
          writeText: () => Promise.reject(new Error('Access denied')),
          read: () => Promise.reject(new Error('Access denied')),
          write: () => Promise.reject(new Error('Access denied'))
        }),
        configurable: true
      });
    }

    // Override vibrate API
    if ('vibrate' in navigator) {
      Navigator.prototype.vibrate = function() {
        return false;
      };
    }

    // Override gamepad API
    if ('getGamepads' in navigator) {
      Navigator.prototype.getGamepads = function() {
        return [null, null, null, null];
      };
    }
  }

  private overrideWindowsDNSLeaks(): void {
    // MINIMAL Windows-specific DNS leak prevention - only critical blocks

    // Only block direct DNS server requests via EventSource
    if (window.EventSource) {
      const OriginalEventSource = window.EventSource;
      window.EventSource = function(url: string | URL, eventSourceInitDict?: EventSourceInit) {
        try {
          const urlObj = new URL(url.toString(), window.location.origin);
          // Only block very specific DNS servers
          const blockedDns = ['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1'];
          if (blockedDns.includes(urlObj.hostname)) {
            console.log('🚫 Blocked EventSource to DNS server:', urlObj.hostname);
            throw new Error('DNS EventSource blocked');
          }
        } catch (e) {
          if (e.message && e.message.includes('blocked')) {
            throw e;
          }
        }
        return new OriginalEventSource(url, eventSourceInitDict);
      } as any;
    }
  }

  private overrideDNSLeaks(): void {
    // Enhanced DNS leak prevention
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const element = node as Element;
            if (element.tagName === 'LINK') {
              const rel = element.getAttribute('rel');
              if (rel === 'dns-prefetch' || rel === 'preconnect' || rel === 'prefetch') {
                console.log('Blocked DNS leak link:', element);
                element.remove();
              }
            }
          }
        });
      });
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    // Remove existing DNS prefetch links
    document.querySelectorAll('link[rel="dns-prefetch"], link[rel="preconnect"], link[rel="prefetch"]').forEach(link => {
      console.log('Removed DNS leak link:', link);
      link.remove();
    });

    // Block IPv6 DNS leaks (Windows Teredo tunneling)
    if (window.WebSocket) {
      const OriginalWebSocket = window.WebSocket;
      window.WebSocket = function(url: string | URL, protocols?: string | string[]) {
        const urlStr = url.toString();

        // Block IPv6 addresses that could bypass VPN
        if (urlStr.includes('[') && urlStr.includes(']')) {
          console.log('🚫 Blocked IPv6 WebSocket:', urlStr);
          throw new Error('IPv6 connections blocked for DNS leak prevention');
        }

        // Allow localhost and secure connections
        if (urlStr.includes('localhost') || urlStr.includes('127.0.0.1') ||
            urlStr.startsWith('wss://') && !urlStr.includes('stun')) {
          return new OriginalWebSocket(url, protocols);
        }

        console.log('WebSocket connection blocked for privacy:', url);
        throw new Error('WebSocket connection blocked for privacy');
      } as any;
    }

    // MINIMAL DNS leak protection - only block specific known leak APIs
    // Main fetch override is already handled in emergency overrides

    // Block navigator.sendBeacon that could leak to ISP
    if (navigator.sendBeacon) {
      const originalSendBeacon = navigator.sendBeacon;
      navigator.sendBeacon = function(url: string | URL) {
        try {
          const urlObj = new URL(url.toString(), window.location.origin);

          // Block beacon to ISP or DNS servers
          if (urlObj.hostname.match(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/) ||
              urlObj.hostname.includes('.local')) {
            console.log('🚫 Blocked sendBeacon to:', urlObj.hostname);
            return false;
          }
        } catch (e) {
          // Block unparseable URLs as they might be malformed leak attempts
          console.log('🚫 Blocked malformed sendBeacon URL');
          return false;
        }

        return originalSendBeacon.call(this, url);
      };
    }
  }

  private overrideIPLeaks(): void {
    // Comprehensive IP leak protection including port scanning

    // Block WebSocket connections to non-standard ports (port scanning)
    if (window.WebSocket) {
      const OriginalWebSocket = window.WebSocket;
      window.WebSocket = function(url: string | URL, protocols?: string | string[]) {
        const urlStr = url.toString();
        const urlObj = new URL(urlStr);

        // Allow only standard ports and localhost
        const allowedPorts = ['80', '443', '8080', '8443', '3000', '3001', '4200', '5000'];
        const port = urlObj.port || (urlObj.protocol === 'wss:' ? '443' : '80');

        if (urlObj.hostname === 'localhost' || urlObj.hostname === '127.0.0.1') {
          return new OriginalWebSocket(url, protocols);
        }

        if (!allowedPorts.includes(port)) {
          console.log('WebSocket blocked - suspicious port:', port);
          throw new Error('Connection blocked for security');
        }

        return new OriginalWebSocket(url, protocols);
      } as any;
    }

    // SELECTIVE: Block only specific XHR leak detection
    const originalXhrOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method: string, url: string | URL, async?: boolean, username?: string | null, password?: string | null) {
      try {
        const urlObj = new URL(url.toString(), window.location.origin);

        // Only block known leak APIs (NOT fingerprinting test sites)
        const leakDomains = [
          'api.ipify.org', 'ifconfig.me', 'icanhazip.com',
          'myexternalip.com', 'wtfismyip.com', 'whoismyip.org', 'ipchicken.com'
        ];

        // Only block very specific patterns
        const leakPatterns = [
          'whatismyip', 'myip.', '/json/ip', 'getmyip', 'findmyip'
        ];

        // Block leak domains (exact matches)
        if (leakDomains.some(domain => urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain))) {
          console.log('🚫 XHR blocked leak domain:', urlObj.hostname);
          throw new Error('Blocked for privacy');
        }

        // Block leak patterns (only if external)
        if (urlObj.origin !== window.location.origin &&
            leakPatterns.some(pattern => url.toString().toLowerCase().includes(pattern))) {
          console.log('🚫 XHR blocked leak pattern:', url);
          throw new Error('Blocked for privacy');
        }

      } catch (e) {
        if (e.message && e.message.includes('Blocked for privacy')) {
          throw e; // Re-throw our intentional blocks
        }
        // Continue with original if URL parsing fails
      }

      return originalXhrOpen.call(this, method, url, async, username, password);
    };

    // Port scanning protection is already handled in the main fetch override above

    // SELECTIVE: Block only known Image-based leak detection
    const originalImageSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (originalImageSrc) {
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        get: originalImageSrc.get,
        set: function(value: string) {
          try {
            const urlObj = new URL(value, window.location.origin);

            // Only block known leak APIs (NOT fingerprinting test sites)
            const leakDomains = [
              'api.ipify.org', 'icanhazip.com', 'whoismyip.org', 'ipchicken.com'
            ];

            if (leakDomains.some(domain => urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain))) {
              console.log('🚫 Image blocked leak domain:', urlObj.hostname);
              return;
            }

            // Only block very specific patterns from external sources
            if (urlObj.origin !== window.location.origin) {
              const leakPatterns = ['whatismyip', 'myip.', '/json/ip'];
              if (leakPatterns.some(pattern => value.toLowerCase().includes(pattern))) {
                console.log('🚫 Image blocked leak pattern:', value);
                return;
              }
            }

          } catch (e) {
            // Allow if URL parsing fails (could be relative)
          }

          if (originalImageSrc.set) {
            originalImageSrc.set.call(this, value);
          }
        },
        configurable: true
      });
    }

    // Dynamic image creation is already handled by the src property override above

    // Override navigator.sendBeacon to prevent leaks
    if (navigator.sendBeacon) {
      navigator.sendBeacon = function(url: string | URL) {
        console.log('sendBeacon blocked for privacy:', url);
        return false;
      };
    }

    // Override Battery API (fingerprinting)
    if ('getBattery' in navigator) {
      (navigator as any).getBattery = function() {
        return Promise.reject(new Error('Battery API not available'));
      };
    }

    // Block device motion events
    const originalAddEventListener = window.addEventListener;
    window.addEventListener = function(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) {
      if (type === 'devicemotion' || type === 'deviceorientation') {
        console.log(`Device ${type} event blocked for privacy`);
        return;
      }
      return originalAddEventListener.call(this, type, listener, options);
    };

    // Block server-sent events to unusual ports
    if (window.EventSource) {
      const OriginalEventSource = window.EventSource;
      window.EventSource = function(url: string | URL, eventSourceInitDict?: EventSourceInit) {
        try {
          const urlObj = new URL(url.toString(), window.location.origin);
          const port = urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80');

          const suspiciousPorts = ['22', '23', '21', '25', '53', '110', '143', '993', '995', '1433', '1521', '3306', '3389', '5432', '6379', '27017'];
          if (suspiciousPorts.includes(port) && urlObj.hostname !== 'localhost') {
            console.log('EventSource blocked - port scan attempt to port:', port);
            throw new Error('Connection blocked for security');
          }
        } catch (e) {
          // Continue if URL parsing fails
        }

        return new OriginalEventSource(url, eventSourceInitDict);
      } as any;
    }
  }

  private setupUpdateListener(): void {
    window.addEventListener('message', (event) => {
      if (event.data.type === 'ANTIDETECT_CONFIG_UPDATE') {
        this.config[event.data.category as keyof AntidetectConfig] = event.data.config;
        this.applyOverrides();
      }
    });
  }
}

new InjectedScript();