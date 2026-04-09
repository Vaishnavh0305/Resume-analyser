# AI Driving Personality Analyzer - Web Application

## 🚗 Overview

A complete **Usage-Based Insurance (UBI)** web application that simulates smartphone sensor data collection, analyzes driving behavior using AI/ML algorithms, and dynamically calculates insurance premiums. Built with React, TypeScript, and Tailwind CSS.

## ✨ Features

### Core Functionality
- **🎯 Real-time Trip Recording**: Simulates sensor data collection (GPS, accelerometer, gyroscope)
- **🧠 AI Risk Analysis**: Hybrid rule-based + ML-inspired scoring algorithm
- **💰 Dynamic Premium Calculation**: Insurance pricing based on driving behavior
- **📊 Analytics Dashboard**: Comprehensive driving statistics and trends
- **📈 Data Visualization**: Interactive charts for speed, acceleration, and performance
- **🏆 Gamification**: Achievements and progress tracking
- **📱 Mobile-Responsive**: Optimized for mobile devices

### Technical Features
- **Feature Engineering**: Extracts 8+ driving metrics from raw sensor data
- **Risk Scoring**: 0-100 scale with driver classification (Safe/Moderate/Risky)
- **Local Storage**: Browser-based data persistence
- **Sensor Simulation**: Realistic driving behavior generation
- **Route Tracking**: GPS coordinate simulation

---

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **Charts**: Recharts
- **UI Components**: Radix UI + shadcn/ui
- **State Management**: React Hooks + Local Storage

### Project Structure
```
/src/app
├── types/              # TypeScript interfaces
├── utils/              # Core business logic
│   ├── sensorSimulator.ts      # Sensor data generation
│   ├── featureEngineering.ts   # Feature extraction
│   ├── riskAnalysis.ts         # AI/ML risk scoring
│   └── storage.ts              # Local storage management
├── pages/              # Application screens
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── RecordTrip.tsx
│   ├── TripDetail.tsx
│   ├── History.tsx
│   └── Stats.tsx
├── components/         # Reusable UI components
├── routes.tsx          # Route configuration
└── App.tsx            # Main application
```

---

## 🧮 Feature Engineering

The app extracts the following features from raw sensor data:

| Feature | Description | Threshold |
|---------|-------------|-----------|
| `average_speed` | Mean speed during trip | - |
| `max_speed` | Maximum speed reached | - |
| `harsh_braking_count` | Rapid deceleration events | < -3 m/s² |
| `rapid_acceleration_count` | Aggressive acceleration | > 3 m/s² |
| `sharp_turns` | Sudden directional changes | \|gyroZ\| > 1.0 rad/s |
| `night_driving_percentage` | % of trip during 8PM-6AM | - |
| `trip_duration` | Total trip time (minutes) | - |
| `distance` | Total distance (km) | Haversine formula |
| `overspeeding_events` | Speed limit violations | > 80 km/h |

---

## 🎯 Risk Analysis Algorithm

### 1. Rule-Based Model
```
risk_score = 100 - (
  0.30 × braking_penalty +
  0.25 × speeding_penalty +
  0.20 × turns_penalty +
  0.15 × acceleration_penalty +
  0.10 × night_penalty
)
```

### 2. ML-Inspired Model
Decision tree logic with conditional scoring:
- Base score: 70
- Deductions for harsh events
- Bonuses for smooth driving
- Range: 0-100

### 3. Hybrid Score
Weighted combination:
```
final_score = (rule_based × 0.6) + (ml_score × 0.4)
```

---

## 🚦 Driver Classification

| Risk Score | Classification | Risk Multiplier | Premium Impact |
|------------|----------------|-----------------|----------------|
| 80-100 | Safe Driver | 0.8x | -20% discount |
| 50-79 | Moderate Driver | 1.2x | +20% increase |
| 0-49 | Risky Driver | 1.8x | +80% increase |

---

## 💰 Premium Calculation

```
Annual Premium = Base Premium × Risk Multiplier

Example:
- Base: $2,000
- Safe Driver: $2,000 × 0.8 = $1,600 (-$400)
- Risky Driver: $2,000 × 1.8 = $3,600 (+$1,600)
```

---

## 🎮 How to Use

### 1. Login/Registration
- Enter email and name (demo mode)
- Click "Sign In" to access the app

### 2. Record a Trip
1. Navigate to "Record Trip"
2. Select driving style simulation:
   - **Safe**: Minimal harsh events
   - **Moderate**: Occasional harsh events
   - **Risky**: Frequent harsh events
3. Click "Start Recording"
4. Wait for at least 30 seconds
5. Click "Stop Recording"
6. View your driving score and analysis

### 3. View Trip Details
- Click on any trip to see:
  - Detailed risk analysis
  - Speed and acceleration charts
  - Event breakdown
  - Premium calculation
  - Improvement tips

### 4. Analyze Stats
- View overall performance
- Track score trends
- See trip distribution
- Unlock achievements

---

## 📊 Simulated Sensor Data

The app generates realistic sensor data:

```typescript
interface SensorData {
  timestamp: string;
  latitude: number;        // GPS coordinates
  longitude: number;
  speed: number;           // km/h
  accelerationX: number;   // m/s² (lateral)
  accelerationY: number;   // m/s² (forward/backward)
  accelerationZ: number;   // m/s² (vertical)
  gyroX: number;          // rad/s (pitch)
  gyroY: number;          // rad/s (roll)
  gyroZ: number;          // rad/s (yaw/turning)
}
```

### Driving Style Variations
- **Safe**: Smooth acceleration, rare harsh events
- **Moderate**: Normal driving with occasional harsh events
- **Risky**: Aggressive driving, frequent harsh events

---

## 🔌 API Design (Reference)

If this were connected to a real backend, the API would be:

### POST /api/upload-data
```json
{
  "user_id": "123",
  "sensor_data": [{ "timestamp": "...", "speed": 45, ... }]
}
```

### POST /api/analyze
```json
{
  "user_id": "123",
  "trip_id": "456"
}
```

**Response:**
```json
{
  "risk_score": 72,
  "driver_type": "Moderate Driver",
  "premium": 2400,
  "features": { ... }
}
```

### GET /api/history/:userId
```json
{
  "trips": [{ "id": "...", "risk_score": 85, ... }]
}
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Modern web browser

### Installation
```bash
# The app is already configured
# Just start using it in the browser!
```

### Usage
1. Open the application
2. Sign in with demo credentials
3. Start recording trips
4. View your driving analysis

---

## 🎨 UI/UX Features

- **Mobile-First Design**: Optimized for smartphone use
- **Bottom Navigation**: Easy thumb-friendly navigation
- **Real-time Feedback**: Live event counting during trips
- **Color-Coded Scoring**: Visual risk indication
- **Progressive Disclosure**: Detailed analysis on demand
- **Responsive Charts**: Touch-friendly data visualization

---

## 🔒 Data Storage

Data is stored locally in the browser using `localStorage`:
- User profile
- Trip history
- Sensor data
- Analytics

**Note**: Data persists across sessions but is device-specific.

---

## 🎯 Future Enhancements

### Potential Integrations
1. **Google Maps API**: Real route tracking and visualization
2. **Firebase**:
   - Authentication (real user accounts)
   - Firestore (cloud data persistence)
   - Cloud Messaging (push notifications)
3. **Azure Anomaly Detector**: Advanced anomaly detection
4. **Real Sensors**: Actual smartphone sensor integration
5. **Social Features**: Compare with friends, leaderboards

### Advanced Features
- Weather conditions impact
- Traffic density analysis
- Road type classification
- Predictive maintenance alerts
- Telematics hardware integration

---

## 📱 Mobile Sensor Integration (Reference)

If implementing with real sensors (Flutter/React Native):

```javascript
// Accelerometer
const subscription = accelerometer.subscribe({
  next: (data) => {
    // data.x, data.y, data.z
  }
});

// Gyroscope
gyroscope.subscribe({
  next: (data) => {
    // data.x, data.y, data.z (rotation rates)
  }
});

// GPS
Geolocation.watchPosition({
  next: (position) => {
    // position.coords.latitude, longitude, speed
  }
});
```

---

## 🧪 Testing Scenarios

### Test Different Driving Styles
1. **Safe Driver**: 
   - Long trips (2-5 minutes)
   - Select "Safe" style
   - Expected score: 85-95

2. **Moderate Driver**:
   - Medium trips (1-3 minutes)
   - Select "Moderate" style
   - Expected score: 60-75

3. **Risky Driver**:
   - Any duration
   - Select "Risky" style
   - Expected score: 30-55

---

## 📊 Analytics & Insights

The app provides:
- **Score Trends**: 14-day rolling average
- **Trip Distribution**: Safe/Moderate/Risky breakdown
- **Monthly Activity**: Trip frequency over time
- **Achievements**: Gamification elements
- **Personalized Tips**: Improvement recommendations

---

## 🏆 Achievements System

- 🚗 **First Trip**: Complete 1 trip
- 🎯 **Frequent Driver**: Complete 10 trips
- 🛡️ **Safe Streak**: 5 consecutive safe trips
- 🏆 **Road Warrior**: Drive 100+ km total

---

## 🔧 Technical Implementation

### Key Algorithms

#### Haversine Distance Calculation
```typescript
distance = 2 × R × arcsin(√(sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2)))
```

#### Risk Score Normalization
```typescript
normalized_score = max(0, min(100, raw_score))
```

#### Penalty Calculation
```typescript
event_rate = event_count / trip_duration
penalty = min(100, event_rate × severity_factor)
```

---

## 🎓 Educational Value

This app demonstrates:
- **IoT Data Processing**: Handling sensor streams
- **Machine Learning**: Feature engineering & scoring
- **Financial Modeling**: Insurance premium calculation
- **Data Visualization**: Interactive charts
- **UX Design**: Mobile-first interfaces
- **State Management**: Local data persistence

---

## 📝 License

This is a demonstration project for educational purposes.

---

## 👨‍💻 Credits

Built with:
- React + TypeScript
- Tailwind CSS
- Recharts
- Radix UI
- shadcn/ui components

---

## 🆘 Support

For questions or issues:
1. Check the trip recording requirements (minimum 30 seconds)
2. Ensure browser localStorage is enabled
3. Try different driving style simulations
4. Clear browser data and start fresh if needed

---

**Happy Safe Driving! 🚗💨**
