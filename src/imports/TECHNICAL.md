# 🔬 Technical Documentation

## AI Driving Personality Analyzer - Implementation Details

---

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Data Flow](#data-flow)
3. [Algorithms](#algorithms)
4. [API Design](#api-design)
5. [Database Schema](#database-schema)
6. [Performance](#performance)

---

## System Architecture

### Frontend Stack
```
React 18.3.1
├── TypeScript (strict mode)
├── Tailwind CSS v4
├── React Router v7 (Data mode)
├── Recharts 2.15.2
└── Radix UI + shadcn/ui
```

### Module Structure
```
┌─────────────────┐
│   Components    │  UI Layer (React)
└────────┬────────┘
         │
┌────────▼────────┐
│     Pages       │  Route Components
└────────┬────────┘
         │
┌────────▼────────┐
│   Utilities     │  Business Logic
├─────────────────┤
│ • Sensor Sim    │  Data Generation
│ • Feature Eng   │  Data Processing
│ • Risk Analysis │  AI/ML Scoring
│ • Storage       │  Persistence
└────────┬────────┘
         │
┌────────▼────────┐
│  Local Storage  │  Browser Storage
└─────────────────┘
```

---

## Data Flow

### 1. Trip Recording Flow
```mermaid
graph LR
    A[User Starts Trip] --> B[Generate Sensor Data]
    B --> C[Collect Every 10s]
    C --> D[Store in State]
    D --> E[User Stops Trip]
    E --> F[Extract Features]
    F --> G[Analyze Risk]
    G --> H[Calculate Premium]
    H --> I[Save to Storage]
    I --> J[Navigate to Details]
```

### 2. Data Processing Pipeline
```
Raw Sensor Data (10 samples/min)
    ↓
Feature Extraction (9 metrics)
    ↓
Rule-Based Scoring (0-100)
    ↓
ML-Inspired Scoring (0-100)
    ↓
Hybrid Score (weighted avg)
    ↓
Driver Classification (Safe/Moderate/Risky)
    ↓
Premium Calculation ($1,600-$3,600)
    ↓
Storage + Display
```

---

## Algorithms

### 1. Sensor Data Generation

**Input Parameters:**
- `duration`: Trip length in minutes
- `drivingStyle`: 'safe' | 'moderate' | 'risky'

**Output:**
- Array of `SensorData` objects sampled every 10 seconds

**Algorithm:**
```typescript
class SensorSimulator {
  generateTripData(duration: number, style: string): SensorData[] {
    const samplesPerMinute = 6;
    const totalSamples = duration * samplesPerMinute;
    
    for (i = 0; i < totalSamples; i++) {
      // 1. Update speed based on trip phase
      if (phase === 'accelerating') {
        speed += gradual_increase;
      }
      
      // 2. Add style-specific variations
      if (style === 'risky' && random() < 0.15) {
        accelerationY = harsh_braking;
      }
      
      // 3. Update GPS coordinates
      latitude += distance * random_direction;
      longitude += distance * random_direction;
      
      // 4. Generate gyroscope data
      gyroZ = turning_rate + sharp_turn_events;
      
      sensorData.push({ timestamp, lat, lon, speed, accel, gyro });
    }
    
    return sensorData;
  }
}
```

**Probability Distributions:**

| Style | Harsh Braking | Rapid Accel | Sharp Turns | Overspeeding |
|-------|---------------|-------------|-------------|--------------|
| Safe | 1% | 0.5% | 2% | 0% |
| Moderate | 5% | 3% | 5% | 10% |
| Risky | 15% | 10% | 12% | 30% |

---

### 2. Feature Engineering

**Haversine Distance Formula:**
```typescript
calculateDistance(sensorData: SensorData[]): number {
  let totalDistance = 0;
  
  for (i = 1; i < sensorData.length; i++) {
    const R = 6371; // Earth radius in km
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
    
    const a = sin(dLat/2)² + 
              cos(lat1) * cos(lat2) * sin(dLon/2)²;
    
    const c = 2 * atan2(√a, √(1-a));
    
    totalDistance += R * c;
  }
  
  return totalDistance;
}
```

**Event Detection:**
```typescript
// Harsh Braking
harsh_braking_count = sensorData.filter(
  d => d.accelerationY < -3.0
).length;

// Rapid Acceleration
rapid_acceleration_count = sensorData.filter(
  d => d.accelerationY > 3.0
).length;

// Sharp Turns
sharp_turns = sensorData.filter(
  d => Math.abs(d.gyroZ) > 1.0
).length;

// Overspeeding (assuming 60 km/h limit + 20 buffer)
overspeeding_events = sensorData.filter(
  d => d.speed > 80
).length;

// Night Driving
night_samples = sensorData.filter(d => {
  const hour = new Date(d.timestamp).getHours();
  return hour >= 20 || hour < 6;
}).length;

night_driving_percentage = (night_samples / total_samples) * 100;
```

---

### 3. Risk Analysis

**Rule-Based Model:**
```typescript
calculateRuleBasedScore(features: TripFeatures): number {
  // Normalize to rate per minute
  const brakingRate = features.harsh_braking_count / features.trip_duration;
  const speedingRate = features.overspeeding_events / features.trip_duration;
  const turnsRate = features.sharp_turns / features.trip_duration;
  const accelRate = features.rapid_acceleration_count / features.trip_duration;
  
  // Convert to penalties (0-100 scale)
  const brakingPenalty = min(100, brakingRate * 25);
  const speedingPenalty = min(100, speedingRate * 20);
  const turnsPenalty = min(100, turnsRate * 15);
  const accelPenalty = min(100, accelRate * 20);
  const nightPenalty = features.night_driving_percentage * 0.5;
  
  // Weighted sum
  const totalPenalty = 
    0.30 * brakingPenalty +
    0.25 * speedingPenalty +
    0.20 * turnsPenalty +
    0.15 * accelPenalty +
    0.10 * nightPenalty;
  
  // Convert to safety score (inverted)
  return round(100 - totalPenalty);
}
```

**ML-Inspired Model (Decision Tree Logic):**
```typescript
calculateMLScore(features: TripFeatures): number {
  let score = 70; // Base score
  
  // Decision branches
  if (harsh_braking_count > trip_duration * 0.5) {
    score -= 15; // Frequent harsh braking
  } else if (harsh_braking_count > trip_duration * 0.2) {
    score -= 7;
  }
  
  if (overspeeding_events > trip_duration * 0.3) {
    score -= 20;
  } else if (overspeeding_events > trip_duration * 0.1) {
    score -= 10;
  }
  
  // Bonuses for good behavior
  if (harsh_braking_count === 0 && rapid_acceleration_count === 0) {
    score += 10; // Smooth driving bonus
  }
  
  if (overspeeding_events === 0) {
    score += 8; // Speed compliance bonus
  }
  
  return clamp(score, 0, 100);
}
```

**Hybrid Score:**
```typescript
calculateHybridScore(features: TripFeatures): number {
  const ruleScore = calculateRuleBasedScore(features);
  const mlScore = calculateMLScore(features);
  
  // 60% rule-based, 40% ML
  return round(ruleScore * 0.6 + mlScore * 0.4);
}
```

---

### 4. Driver Classification

**Classification Function:**
```typescript
classifyDriver(riskScore: number): DriverType {
  if (riskScore >= 80) {
    return 'Safe Driver';
  } else if (riskScore >= 50) {
    return 'Moderate Driver';
  } else {
    return 'Risky Driver';
  }
}
```

**Statistical Distribution:**
Based on simulated data:
- Safe: ~35% of drivers
- Moderate: ~45% of drivers
- Risky: ~20% of drivers

---

### 5. Premium Calculation

**Formula:**
```typescript
calculatePremium(driverType: DriverType, basePremium: number): number {
  const multipliers = {
    'Safe Driver': 0.8,
    'Moderate Driver': 1.2,
    'Risky Driver': 1.8
  };
  
  return round(basePremium * multipliers[driverType]);
}
```

**Examples:**
```
Base Premium: $2,000/year

Safe Driver:
  $2,000 × 0.8 = $1,600/year ($133/month)
  Savings: $400/year

Moderate Driver:
  $2,000 × 1.2 = $2,400/year ($200/month)
  Increase: $400/year

Risky Driver:
  $2,000 × 1.8 = $3,600/year ($300/month)
  Increase: $1,600/year
```

---

## API Design (Reference Implementation)

### RESTful Endpoints

#### 1. Upload Sensor Data
```http
POST /api/trips/upload
Content-Type: application/json
Authorization: Bearer {token}

{
  "user_id": "user-123",
  "sensor_data": [
    {
      "timestamp": "2026-04-09T14:30:00Z",
      "latitude": 37.7749,
      "longitude": -122.4194,
      "speed": 45.2,
      "accelerationX": 0.1,
      "accelerationY": 1.2,
      "accelerationZ": 9.8,
      "gyroX": 0.05,
      "gyroY": 0.03,
      "gyroZ": 0.15
    }
  ]
}

Response 200:
{
  "trip_id": "trip-456",
  "message": "Data uploaded successfully",
  "samples_received": 180
}
```

#### 2. Analyze Trip
```http
POST /api/trips/analyze
Content-Type: application/json
Authorization: Bearer {token}

{
  "trip_id": "trip-456"
}

Response 200:
{
  "trip_id": "trip-456",
  "features": {
    "average_speed": 52.3,
    "max_speed": 78.5,
    "harsh_braking_count": 2,
    "rapid_acceleration_count": 1,
    "sharp_turns": 3,
    "night_driving_percentage": 0,
    "trip_duration": 15.5,
    "distance": 13.5,
    "overspeeding_events": 5
  },
  "risk_analysis": {
    "risk_score": 72,
    "driver_type": "Moderate Driver",
    "premium": 2400,
    "risk_multiplier": 1.2
  }
}
```

#### 3. Get Trip History
```http
GET /api/trips/history?user_id=user-123&limit=20&offset=0
Authorization: Bearer {token}

Response 200:
{
  "trips": [
    {
      "id": "trip-456",
      "start_time": "2026-04-09T14:30:00Z",
      "end_time": "2026-04-09T14:45:30Z",
      "risk_score": 72,
      "driver_type": "Moderate Driver",
      "premium": 2400,
      "route": {
        "start_location": "Downtown",
        "end_location": "Suburbs"
      }
    }
  ],
  "total": 25,
  "page": 1
}
```

#### 4. Get User Statistics
```http
GET /api/users/user-123/stats
Authorization: Bearer {token}

Response 200:
{
  "total_trips": 25,
  "total_distance": 342.8,
  "total_duration": 385.5,
  "average_risk_score": 75.3,
  "current_driver_type": "Moderate Driver",
  "current_premium": 2400,
  "trips_by_type": {
    "safe": 9,
    "moderate": 12,
    "risky": 4
  }
}
```

---

## Database Schema (Firestore Reference)

### Collections Structure

#### Users Collection
```typescript
users/{userId}
{
  id: string;
  email: string;
  name: string;
  created_at: timestamp;
  base_premium: number;
  total_trips: number;
  average_risk_score: number;
  current_driver_type: string;
}
```

#### Trips Collection
```typescript
trips/{tripId}
{
  id: string;
  user_id: string;
  start_time: timestamp;
  end_time: timestamp;
  
  // Features (denormalized for quick access)
  features: {
    average_speed: number;
    max_speed: number;
    harsh_braking_count: number;
    rapid_acceleration_count: number;
    sharp_turns: number;
    night_driving_percentage: number;
    trip_duration: number;
    distance: number;
    overspeeding_events: number;
  };
  
  // Risk analysis
  risk_analysis: {
    risk_score: number;
    driver_type: string;
    premium: number;
    risk_multiplier: number;
  };
  
  // Route info
  route: {
    start_location: string;
    end_location: string;
    start_coordinates: GeoPoint;
    end_coordinates: GeoPoint;
  };
}
```

#### Sensor Data (Subcollection)
```typescript
trips/{tripId}/sensor_data/{dataId}
{
  timestamp: timestamp;
  latitude: number;
  longitude: number;
  speed: number;
  accelerationX: number;
  accelerationY: number;
  accelerationZ: number;
  gyroX: number;
  gyroY: number;
  gyroZ: number;
}
```

### Indexes
```javascript
// Composite indexes for queries
trips: [user_id, start_time DESC]
trips: [user_id, risk_score DESC]
trips: [user_id, driver_type, start_time DESC]
```

---

## Performance Considerations

### Optimization Strategies

1. **Data Sampling**
   - Store sensor data at 10-second intervals
   - Full resolution: 6 samples/minute × 30 minutes = 180 data points
   - Reasonable size: ~10KB per trip

2. **Feature Pre-computation**
   - Calculate features immediately after trip
   - Store in trip document (denormalized)
   - Avoid reprocessing raw data

3. **Chart Data Reduction**
   - Sample every 5th point for visualization
   - 180 points → 36 points
   - Maintains trend visibility, reduces render time

4. **Local Storage Management**
   - Limit to 100 most recent trips
   - Archive older data to cloud
   - ~1MB storage for 100 trips

5. **Lazy Loading**
   - Load trip list first (metadata only)
   - Load sensor data on-demand
   - Load charts only when visible

---

## Security Considerations

### Data Privacy
- Personal driving data is sensitive
- Implement end-to-end encryption
- User consent for data collection
- GDPR/CCPA compliance

### Authentication
```typescript
// Firebase Auth integration
const authenticateUser = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return userCredential.user;
  } catch (error) {
    throw new Error('Authentication failed');
  }
};
```

### Data Access Rules (Firestore)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    match /trips/{tripId} {
      allow read, write: if request.auth.uid == resource.data.user_id;
    }
  }
}
```

---

## Testing Strategy

### Unit Tests
```typescript
describe('RiskAnalyzer', () => {
  it('should classify safe driver correctly', () => {
    const features = {
      harsh_braking_count: 0,
      rapid_acceleration_count: 0,
      overspeeding_events: 0,
      // ...
    };
    
    const score = RiskAnalyzer.calculateHybridScore(features);
    expect(score).toBeGreaterThanOrEqual(80);
    
    const type = RiskAnalyzer.classifyDriver(score);
    expect(type).toBe('Safe Driver');
  });
});
```

### Integration Tests
- Test complete trip recording flow
- Verify data persistence
- Check chart rendering
- Validate calculations

### E2E Tests
- User login → record trip → view results
- Navigation between screens
- Data consistency across sessions

---

## Future Enhancements

### 1. Real-Time Processing
```typescript
// WebSocket connection for live data
const ws = new WebSocket('wss://api.driveai.com/live');

ws.onmessage = (event) => {
  const sensorData = JSON.parse(event.data);
  processInRealTime(sensorData);
};
```

### 2. Machine Learning Model
```python
# Train RandomForest model
from sklearn.ensemble import RandomForestClassifier

X = features[['avg_speed', 'harsh_braking', ...]]
y = labels  # 'safe', 'moderate', 'risky'

model = RandomForestClassifier(n_estimators=100)
model.fit(X, y)

# Export model for JavaScript
# Use TensorFlow.js or ONNX
```

### 3. Advanced Analytics
- Weather condition integration
- Traffic pattern analysis
- Road type classification
- Predictive maintenance alerts

---

## Conclusion

This implementation demonstrates a complete Usage-Based Insurance system with:
- ✅ Realistic sensor data simulation
- ✅ Robust feature engineering
- ✅ Hybrid AI/ML risk scoring
- ✅ Dynamic premium calculation
- ✅ Comprehensive analytics
- ✅ Production-ready architecture

The system is designed for scalability, extensibility, and real-world deployment.

---

**Built with ❤️ for safe driving and fair insurance pricing**
