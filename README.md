# Air Analysis Service

A JavaScript service for pulling air quality data from your Awair device using the Awair API.

## Features

- 📊 Get current air quality readings
- 📈 Fetch historical data
- 🔄 Continuous monitoring
- 🏠 Device information
- ⚡ Real-time data processing

## Setup

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Configure your Awair API credentials:**

   ```bash
   cp env.example .env
   ```

   Edit `.env` and add your credentials:

   ```
   AWAIR_API_TOKEN=your_awair_api_token_here
   AWAIR_DEVICE_ID=your_device_id_here
   ```

3. **Get your Awair API credentials:**
   - Go to [Awair Developer Portal](https://developer.getawair.com/)
   - Create an account and generate an API token
   - Find your device ID in the Awair app or API

## Usage

### Command Line Interface

```bash
# Get current air quality data
pnpm start current

# Get historical data (last 24 hours)
pnpm start history

# Get historical data (last 6 hours)
pnpm start history 6

# Get device information
pnpm start device

# Start continuous monitoring (every 5 minutes)
pnpm start monitor

# Start monitoring with custom interval (every 2 minutes)
pnpm start monitor 2
```

### Programmatic Usage

```javascript
import AwairService from "./awairService.js";

const awair = new AwairService();

// Get current data
const currentData = await awair.getCurrentData();

// Get historical data
const historicalData = await awair.getHistoricalData(
  "2024-01-01T00:00:00Z",
  "2024-01-02T00:00:00Z"
);
```

## Data Format

The service returns formatted air quality data with the following structure:

```javascript
{
  timestamp: Date,
  deviceId: string,
  score: number, // Overall air quality score (0-100)
  sensors: {
    temperature: { value: number, unit: '°C' },
    humidity: { value: number, unit: '%' },
    co2: { value: number, unit: 'ppm' },
    voc: { value: number, unit: 'ppb' },
    pm25: { value: number, unit: 'μg/m³' },
    pm10: { value: number, unit: 'μg/m³' },
    lux: { value: number, unit: 'lux' },
    spl: { value: number, unit: 'dB' }
  }
}
```

## Development

```bash
# Run in development mode with auto-restart
pnpm run dev

# Install new dependencies
pnpm add <package-name>
```

## Error Handling

The service includes comprehensive error handling for:

- API connection issues
- Invalid credentials
- Network timeouts
- Data parsing errors

## Requirements

- Node.js 14+ (ES modules support)
- Valid Awair API token
- Awair device ID

## License

MIT
# air-analysis
