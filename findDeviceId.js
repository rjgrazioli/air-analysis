import axios from 'axios';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

class DeviceFinder {
  constructor() {
    this.apiToken = process.env.AWAIR_API_TOKEN;
    this.baseURL = process.env.AWAIR_API_BASE_URL || 'https://developer-apis.awair.is';
    
    if (!this.apiToken) {
      console.error('❌ AWAIR_API_TOKEN is required. Please set it in your .env file.');
      process.exit(1);
    }

    // Create axios instance
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
  }

  /**
   * Get all devices associated with your account
   */
  async getAllDevices() {
    try {
      console.log('🔍 Searching for your Awair devices...');
      const response = await this.client.get('/v1/users/self/devices');
      
      if (response.data && response.data.length > 0) {
        console.log(`\n✅ Found ${response.data.length} device(s):`);
        console.log('═'.repeat(60));
        
        response.data.forEach((device, index) => {
          console.log(`\n📱 Device ${index + 1}:`);
          console.log(`   Name: ${device.name}`);
          console.log(`   Device ID: ${device.deviceId}`);
          console.log(`   Type: ${device.deviceType}`);
          console.log(`   MAC Address: ${device.macAddress}`);
          console.log(`   Firmware: ${device.firmwareVersion}`);
          console.log(`   Status: ${device.connected ? '🟢 Connected' : '🔴 Disconnected'}`);
        });
        
        console.log('\n' + '═'.repeat(60));
        console.log('💡 Copy one of the Device IDs above and add it to your .env file:');
        console.log('   AWAIR_DEVICE_ID=your_device_id_here');
        
        return response.data;
      } else {
        console.log('⚠️  No devices found. Make sure your Awair device is:');
        console.log('   - Connected to WiFi');
        console.log('   - Registered to your account');
        console.log('   - The API token has the correct permissions');
        return [];
      }
    } catch (error) {
      console.error('❌ Failed to fetch devices:', error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        console.log('\n💡 This might be an authentication issue. Please check:');
        console.log('   - Your API token is correct');
        console.log('   - The token has not expired');
        console.log('   - You have the right permissions');
      }
      
      return [];
    }
  }

  /**
   * Test connection to a specific device
   * @param {string} deviceId - Device ID to test
   */
  async testDevice(deviceId) {
    try {
      console.log(`\n🧪 Testing connection to device: ${deviceId}`);
      const response = await this.client.get(`/v1/users/self/devices/${deviceId}`);
      
      console.log('✅ Device connection successful!');
      console.log(`   Name: ${response.data.name}`);
      console.log(`   Type: ${response.data.deviceType}`);
      console.log(`   Status: ${response.data.connected ? '🟢 Connected' : '🔴 Disconnected'}`);
      
      return true;
    } catch (error) {
      console.error(`❌ Failed to connect to device ${deviceId}:`, error.response?.data || error.message);
      return false;
    }
  }

  /**
   * Get current data from a device to verify it's working
   * @param {string} deviceId - Device ID to test
   */
  async testDeviceData(deviceId) {
    try {
      console.log(`\n📊 Testing data retrieval from device: ${deviceId}`);
      const response = await this.client.get(`/v1/users/self/devices/${deviceId}/air-data/latest`);
      
      if (response.data && response.data.data) {
        console.log('✅ Data retrieval successful!');
        console.log(`   Timestamp: ${new Date(response.data.data.timestamp).toLocaleString()}`);
        console.log(`   Score: ${response.data.data.score}/100`);
        
        if (response.data.data.sensors) {
          console.log('   Sensors:');
          response.data.data.sensors.forEach(sensor => {
            console.log(`     ${sensor.comp}: ${sensor.value}`);
          });
        }
        
        return true;
      } else {
        console.log('⚠️  No data available from device');
        return false;
      }
    } catch (error) {
      console.error(`❌ Failed to get data from device ${deviceId}:`, error.response?.data || error.message);
      return false;
    }
  }
}

// Main execution
async function main() {
  const finder = new DeviceFinder();
  
  console.log('🔍 Awair Device Finder');
  console.log('═'.repeat(30));
  
  // Get all devices
  const devices = await finder.getAllDevices();
  
  if (devices.length > 0) {
    // Test the first device if only one found
    if (devices.length === 1) {
      const device = devices[0];
      console.log(`\n🎯 Testing the only device found: ${device.name}`);
      
      await finder.testDevice(device.deviceId);
      await finder.testDeviceData(device.deviceId);
      
      console.log('\n✅ Setup complete! You can now use:');
      console.log(`   AWAIR_DEVICE_ID=${device.deviceId}`);
    } else {
      console.log('\n💡 Multiple devices found. You can test any device by running:');
      console.log('   node findDeviceId.js test <device_id>');
    }
  }
  
  // Handle command line arguments for testing specific devices
  const args = process.argv.slice(2);
  if (args[0] === 'test' && args[1]) {
    const deviceId = args[1];
    await finder.testDevice(deviceId);
    await finder.testDeviceData(deviceId);
  }
}

// Run the main function
main().catch(error => {
  console.error('❌ Fatal error:', error.message);
  process.exit(1);
});
