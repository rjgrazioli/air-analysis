import AwairService from './awairService.js';

class AirAnalysisService {
  constructor() {
    this.awairService = new AwairService();
  }

  /**
   * Initialize and test the service
   */
  async initialize() {
    console.log('🌬️  Air Analysis Service Starting...');
    
    try {
      const isConnected = await this.awairService.testConnection();
      if (!isConnected) {
        throw new Error('Failed to connect to Awair API');
      }
      
      console.log('✅ Service initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Service initialization failed:', error.message);
      return false;
    }
  }

  /**
   * Get current air quality data
   */
  async getCurrentAirQuality() {
    try {
      console.log('📊 Fetching current air quality data...');
      const data = await this.awairService.getCurrentData();
      
      if (data) {
        this.displayAirQualityData(data);
        return data;
      } else {
        console.log('⚠️  No air quality data available');
        return null;
      }
    } catch (error) {
      console.error('❌ Failed to get current air quality:', error.message);
      return null;
    }
  }

  /**
   * Get historical air quality data
   * @param {number} hours - Number of hours to look back
   */
  async getHistoricalAirQuality(hours = 24) {
    try {
      const to = new Date();
      const from = new Date(to.getTime() - (hours * 60 * 60 * 1000));
      
      console.log(`📈 Fetching air quality data from ${from.toISOString()} to ${to.toISOString()}`);
      
      const data = await this.awairService.getHistoricalData(
        from.toISOString(),
        to.toISOString(),
        100
      );
      
      if (data && data.length > 0) {
        console.log(`📊 Retrieved ${data.length} historical data points`);
        return data;
      } else {
        console.log('⚠️  No historical data available');
        return [];
      }
    } catch (error) {
      console.error('❌ Failed to get historical air quality:', error.message);
      return [];
    }
  }

  /**
   * Display formatted air quality data
   * @param {Object} data - Air quality data
   */
  displayAirQualityData(data) {
    console.log('\n🌬️  Current Air Quality Data');
    console.log('═'.repeat(50));
    console.log(`📅 Timestamp: ${data.timestamp.toLocaleString()}`);
    console.log(`🏠 Device ID: ${data.deviceId}`);
    console.log(`⭐ Overall Score: ${data.score}/100`);
    console.log('\n📊 Sensor Readings:');
    
    Object.entries(data.sensors).forEach(([key, sensor]) => {
      if (sensor && sensor.value !== undefined) {
        console.log(`   ${key.toUpperCase()}: ${sensor.value} ${sensor.unit}`);
      }
    });
    
    console.log('═'.repeat(50));
  }

  /**
   * Run continuous monitoring
   * @param {number} intervalMinutes - Monitoring interval in minutes
   */
  async startMonitoring(intervalMinutes = 5) {
    console.log(`🔄 Starting continuous monitoring (every ${intervalMinutes} minutes)`);
    
    const monitor = async () => {
      try {
        await this.getCurrentAirQuality();
      } catch (error) {
        console.error('❌ Monitoring error:', error.message);
      }
    };

    // Run immediately
    await monitor();
    
    // Then run at intervals
    setInterval(monitor, intervalMinutes * 60 * 1000);
  }

  /**
   * Get device information
   */
  async getDeviceInfo() {
    try {
      console.log('🔍 Fetching device information...');
      const info = await this.awairService.getDeviceInfo();
      
      console.log('\n🏠 Device Information');
      console.log('═'.repeat(30));
      console.log(`Name: ${info.name}`);
      console.log(`Type: ${info.deviceType}`);
      console.log(`MAC Address: ${info.macAddress}`);
      console.log(`Firmware: ${info.firmwareVersion}`);
      console.log('═'.repeat(30));
      
      return info;
    } catch (error) {
      console.error('❌ Failed to get device info:', error.message);
      return null;
    }
  }
}

// Main execution
async function main() {
  const service = new AirAnalysisService();
  
  // Initialize the service
  const initialized = await service.initialize();
  if (!initialized) {
    process.exit(1);
  }

  // Get command line arguments
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case 'current':
      await service.getCurrentAirQuality();
      break;
      
    case 'history':
      const hours = parseInt(args[1]) || 24;
      await service.getHistoricalAirQuality(hours);
      break;
      
    case 'device':
      await service.getDeviceInfo();
      break;
      
    case 'monitor':
      const interval = parseInt(args[1]) || 5;
      await service.startMonitoring(interval);
      break;
      
    default:
      console.log('🌬️  Air Analysis Service');
      console.log('Usage:');
      console.log('  node index.js current           - Get current air quality');
      console.log('  node index.js history [hours]  - Get historical data (default: 24 hours)');
      console.log('  node index.js device           - Get device information');
      console.log('  node index.js monitor [min]    - Start monitoring (default: 5 minutes)');
      break;
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down Air Analysis Service...');
  process.exit(0);
});

// Run the main function
main().catch(error => {
  console.error('❌ Fatal error:', error.message);
  process.exit(1);
});
