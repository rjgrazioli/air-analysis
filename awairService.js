import axios from 'axios';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

class AwairService {
  constructor() {
    this.apiToken = process.env.AWAIR_API_TOKEN;
    this.deviceId = process.env.AWAIR_DEVICE_ID;
    this.baseURL = process.env.AWAIR_API_BASE_URL || 'https://developer-apis.awair.is';
    
    if (!this.apiToken) {
      throw new Error('AWAIR_API_TOKEN is required. Please set it in your .env file.');
    }
    
    if (!this.deviceId) {
      throw new Error('AWAIR_DEVICE_ID is required. Please set it in your .env file.');
    }

    // Create axios instance with default headers
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10 second timeout
    });
  }

  /**
   * Get current air quality data from the device
   * @returns {Promise<Object>} Current air quality data
   */
  async getCurrentData() {
    try {
      const response = await this.client.get(`/v1/users/self/devices/${this.deviceId}/air-data/latest`);
      return this.formatAirData(response.data);
    } catch (error) {
      this.handleError('Failed to fetch current air quality data', error);
    }
  }

  /**
   * Get historical air quality data
   * @param {string} from - Start date (ISO 8601 format)
   * @param {string} to - End date (ISO 8601 format)
   * @param {number} limit - Number of records to return (max 100)
   * @returns {Promise<Array>} Historical air quality data
   */
  async getHistoricalData(from, to, limit = 100) {
    try {
      const params = new URLSearchParams({
        from,
        to,
        limit: limit.toString()
      });

      const response = await this.client.get(`/v1/users/self/devices/${this.deviceId}/air-data/raw?${params}`);
      return response.data.data.map(item => this.formatAirData(item));
    } catch (error) {
      this.handleError('Failed to fetch historical air quality data', error);
    }
  }

  /**
   * Get device information
   * @returns {Promise<Object>} Device information
   */
  async getDeviceInfo() {
    try {
      const response = await this.client.get(`/v1/users/self/devices/${this.deviceId}`);
      return response.data;
    } catch (error) {
      this.handleError('Failed to fetch device information', error);
    }
  }

  /**
   * Format raw air data into a more readable structure
   * @param {Object} rawData - Raw data from API
   * @returns {Object} Formatted air data
   */
  formatAirData(rawData) {
    if (!rawData || !rawData.data) {
      return null;
    }

    const data = rawData.data;
    const timestamp = new Date(data.timestamp);
    
    // Map sensor data to readable format
    const sensors = {};
    if (data.sensors) {
      data.sensors.forEach(sensor => {
        sensors[sensor.comp] = {
          value: sensor.value,
          unit: this.getSensorUnit(sensor.comp)
        };
      });
    }

    return {
      timestamp,
      deviceId: data.deviceId,
      score: data.score,
      sensors: {
        temperature: sensors.temp,
        humidity: sensors.humid,
        co2: sensors.co2,
        voc: sensors.voc,
        pm25: sensors.pm25,
        pm10: sensors.pm10,
        lux: sensors.lux,
        spl: sensors.spl
      },
      raw: data
    };
  }

  /**
   * Get unit for sensor component
   * @param {string} component - Sensor component name
   * @returns {string} Unit string
   */
  getSensorUnit(component) {
    const units = {
      temp: '°C',
      humid: '%',
      co2: 'ppm',
      voc: 'ppb',
      pm25: 'μg/m³',
      pm10: 'μg/m³',
      lux: 'lux',
      spl: 'dB'
    };
    return units[component] || '';
  }

  /**
   * Handle API errors
   * @param {string} message - Error message
   * @param {Error} error - Original error
   */
  handleError(message, error) {
    console.error(`${message}:`, error.response?.data || error.message);
    throw new Error(`${message}: ${error.response?.data?.message || error.message}`);
  }

  /**
   * Test API connection
   * @returns {Promise<boolean>} Connection status
   */
  async testConnection() {
    try {
      await this.getDeviceInfo();
      console.log('✅ Awair API connection successful');
      return true;
    } catch (error) {
      console.error('❌ Awair API connection failed:', error.message);
      return false;
    }
  }
}

export default AwairService;
