interface IPGeolocationResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  country_code: string;
  country_name: string;
  city: string;
}

export class GeolocationService {
  private static readonly FALLBACK_TIMEZONE = 'America/New_York';
  private static readonly FALLBACK_COORDS = { lat: 40.7128, lng: -74.0060 };

  static async getLocationFromIP(forceRefresh = false): Promise<{
    latitude: number;
    longitude: number;
    timezone: string;
    country: string;
    city: string;
    ip: string;
    isp: string;
  }> {
    try {
      // Try multiple IP geolocation services with more robust detection
      const services = [
        'https://ipapi.co/json/',
        'http://ip-api.com/json/?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query',
        'https://api.ipify.org?format=json', // Just for IP detection
        'https://httpbin.org/ip' // Another IP detection service
      ];

      let detectedIP = '';
      let locationData = null;

      // First, try to get detailed location data
      for (const serviceUrl of services) {
        try {
          const cacheBuster = forceRefresh ? `?_t=${Date.now()}` : '';
          const response = await fetch(serviceUrl + cacheBuster, {
            method: 'GET',
            cache: forceRefresh ? 'no-cache' : 'default',
            headers: {
              'Accept': 'application/json',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          });

          if (!response.ok) continue;

          const data = await response.json();
          console.log(`Geolocation service ${serviceUrl} response:`, data);

          // Handle different API response formats
          const result = this.normalizeResponse(data);
          if (result && result.ip) {
            detectedIP = result.ip;
            locationData = result;
            break;
          }

        } catch (error) {
          console.warn(`Geolocation service ${serviceUrl} failed:`, error);
          continue;
        }
      }

      if (locationData) {
        console.log('Detected proxy location:', locationData);
        return locationData;
      }

      throw new Error('All geolocation services failed');

    } catch (error) {
      console.error('Failed to detect location from IP:', error);

      // Return fallback location
      return {
        latitude: this.FALLBACK_COORDS.lat,
        longitude: this.FALLBACK_COORDS.lng,
        timezone: this.FALLBACK_TIMEZONE,
        country: 'US',
        city: 'New York',
        ip: '0.0.0.0',
        isp: 'Unknown ISP'
      };
    }
  }

  private static normalizeResponse(data: any): {
    latitude: number;
    longitude: number;
    timezone: string;
    country: string;
    city: string;
    ip: string;
    isp: string;
  } | null {
    try {
      // Handle ipapi.co format
      if (data.latitude && data.longitude && data.timezone) {
        return {
          latitude: parseFloat(data.latitude),
          longitude: parseFloat(data.longitude),
          timezone: data.timezone,
          country: data.country_code || data.country || 'US',
          city: data.city || 'Unknown',
          ip: data.ip || '0.0.0.0',
          isp: data.org || data.isp || 'Unknown ISP'
        };
      }

      // Handle ip-api.com format
      if (data.lat && data.lon && data.timezone) {
        return {
          latitude: parseFloat(data.lat),
          longitude: parseFloat(data.lon),
          timezone: data.timezone,
          country: data.countryCode || data.country || 'US',
          city: data.city || 'Unknown',
          ip: data.query || data.ip || '0.0.0.0',
          isp: data.isp || data.org || 'Unknown ISP'
        };
      }

      // Handle simple IP-only responses
      if (data.ip && !data.latitude) {
        return {
          latitude: this.FALLBACK_COORDS.lat,
          longitude: this.FALLBACK_COORDS.lng,
          timezone: this.FALLBACK_TIMEZONE,
          country: 'US',
          city: 'Unknown',
          ip: data.ip,
          isp: 'Unknown ISP'
        };
      }

      // Handle httpbin.org format
      if (data.origin) {
        return {
          latitude: this.FALLBACK_COORDS.lat,
          longitude: this.FALLBACK_COORDS.lng,
          timezone: this.FALLBACK_TIMEZONE,
          country: 'US',
          city: 'Unknown',
          ip: data.origin,
          isp: 'Unknown ISP'
        };
      }

      return null;
    } catch (error) {
      return null;
    }
  }

  static async getTimezoneFromCoordinates(lat: number, lng: number): Promise<string> {
    try {
      // Simple timezone approximation based on longitude
      const timezoneOffset = Math.round(lng / 15);

      // Map to common timezone names
      const timezoneMap: Record<number, string> = {
        '-12': 'Pacific/Kwajalein',
        '-11': 'Pacific/Midway',
        '-10': 'Pacific/Honolulu',
        '-9': 'America/Anchorage',
        '-8': 'America/Los_Angeles',
        '-7': 'America/Denver',
        '-6': 'America/Chicago',
        '-5': 'America/New_York',
        '-4': 'America/Halifax',
        '-3': 'America/Argentina/Buenos_Aires',
        '-2': 'Atlantic/South_Georgia',
        '-1': 'Atlantic/Azores',
        '0': 'Europe/London',
        '1': 'Europe/Berlin',
        '2': 'Europe/Helsinki',
        '3': 'Europe/Moscow',
        '4': 'Asia/Dubai',
        '5': 'Asia/Karachi',
        '6': 'Asia/Dhaka',
        '7': 'Asia/Bangkok',
        '8': 'Asia/Shanghai',
        '9': 'Asia/Tokyo',
        '10': 'Australia/Sydney',
        '11': 'Pacific/Guadalcanal',
        '12': 'Pacific/Fiji'
      };

      return timezoneMap[timezoneOffset.toString()] || this.FALLBACK_TIMEZONE;

    } catch (error) {
      return this.FALLBACK_TIMEZONE;
    }
  }
}