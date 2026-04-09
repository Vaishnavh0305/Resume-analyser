# 📁 Project Structure

## AI Driving Personality Analyzer

```
ai-driving-analyzer/
│
├── 📄 README.md                  # Complete project documentation
├── 📄 QUICKSTART.md              # Quick start guide
├── 📄 TECHNICAL.md               # Technical implementation details
├── 📄 ATTRIBUTIONS.md            # Third-party attributions
├── 📄 package.json               # Dependencies and scripts
│
├── 📁 src/
│   ├── 📁 app/
│   │   │
│   │   ├── 📄 App.tsx            # Main application component
│   │   ├── 📄 routes.tsx         # React Router configuration
│   │   │
│   │   ├── 📁 types/
│   │   │   └── 📄 index.ts       # TypeScript type definitions
│   │   │                         # - SensorData, Trip, User, etc.
│   │   │
│   │   ├── 📁 utils/
│   │   │   ├── 📄 sensorSimulator.ts      # Generates realistic sensor data
│   │   │   ├── 📄 featureEngineering.ts   # Extracts driving features
│   │   │   ├── 📄 riskAnalysis.ts         # AI/ML risk scoring engine
│   │   │   ├── 📄 storage.ts              # Local storage management
│   │   │   └── 📄 demoData.ts             # Demo data generator
│   │   │
│   │   ├── 📁 pages/
│   │   │   ├── 📄 Login.tsx               # Login/registration screen
│   │   │   ├── 📄 Dashboard.tsx           # Main dashboard
│   │   │   ├── 📄 RecordTrip.tsx          # Trip recording interface
│   │   │   ├── 📄 TripDetail.tsx          # Individual trip analysis
│   │   │   ├── 📄 History.tsx             # Trip history list
│   │   │   └── 📄 Stats.tsx               # Analytics and statistics
│   │   │
│   │   └── 📁 components/
│   │       ├── 📁 ui/                     # Reusable UI components
│   │       │   ├── button.tsx, card.tsx, etc.
│   │       │   └── (50+ shadcn/ui components)
│   │       └── 📁 figma/
│   │           └── ImageWithFallback.tsx
│   │
│   └── 📁 styles/
│       ├── 📄 index.css           # Global styles
│       ├── 📄 tailwind.css        # Tailwind base
│       ├── 📄 theme.css           # Theme tokens
│       └── 📄 fonts.css           # Font imports
│
└── 📄 vite.config.ts              # Vite configuration
```

---

## 📦 Key Files Explained

### Core Application Files

#### `/src/app/App.tsx`
Main application entry point. Initializes storage and sets up routing.

#### `/src/app/routes.tsx`
Defines all application routes using React Router v7 Data mode.

Routes:
- `/` - Login
- `/dashboard` - Dashboard
- `/record` - Trip recording
- `/trip/:tripId` - Trip details
- `/history` - Trip history
- `/stats` - Analytics

---

### Type Definitions

#### `/src/app/types/index.ts`
Contains all TypeScript interfaces:
- `SensorData` - Raw sensor readings
- `TripFeatures` - Extracted driving metrics
- `RiskAnalysis` - Risk scoring results
- `Trip` - Complete trip data
- `User` - User profile
- `DrivingStats` - Aggregated statistics

---

### Business Logic (Utils)

#### `/src/app/utils/sensorSimulator.ts`
**Purpose**: Generate realistic driving sensor data

**Key Features:**
- Simulates GPS, accelerometer, gyroscope
- Three driving styles (safe/moderate/risky)
- Realistic event probabilities
- 10-second sampling rate

**Main Class:**
```typescript
class SensorSimulator {
  generateTripData(duration: number, style: string): SensorData[]
}
```

#### `/src/app/utils/featureEngineering.ts`
**Purpose**: Extract features from raw sensor data

**Key Features:**
- Haversine distance calculation
- Event detection (harsh braking, sharp turns, etc.)
- Time-based analysis
- 9 driving metrics

**Main Class:**
```typescript
class FeatureExtractor {
  static extractFeatures(sensorData: SensorData[]): TripFeatures
}
```

#### `/src/app/utils/riskAnalysis.ts`
**Purpose**: AI/ML risk scoring and premium calculation

**Key Features:**
- Rule-based scoring model
- ML-inspired scoring model
- Hybrid scoring (weighted combination)
- Driver classification
- Premium calculation

**Main Class:**
```typescript
class RiskAnalyzer {
  static calculateHybridScore(features: TripFeatures): number
  static classifyDriver(score: number): DriverType
  static calculatePremium(type: string, base: number): number
  static analyzeTrip(features: TripFeatures): RiskAnalysis
}
```

#### `/src/app/utils/storage.ts`
**Purpose**: Local storage management

**Key Features:**
- Save/retrieve trips
- User management
- Statistics calculation
- Data export

**Main Class:**
```typescript
class StorageManager {
  static saveTrip(trip: Trip): void
  static getTrips(userId: string): Trip[]
  static getDrivingStats(userId: string): DrivingStats
}
```

#### `/src/app/utils/demoData.ts`
**Purpose**: Demo data generation for testing

**Key Features:**
- Generate sample trips
- Reset application
- Export data
- Print statistics

**Available Commands (Browser Console):**
```javascript
DemoData.generateSampleTrips(10)
DemoData.printStats()
DemoData.exportData()
DemoData.resetApp()
```

---

### Pages (Screens)

#### `/src/app/pages/Login.tsx`
**Features:**
- Email/name input
- Demo authentication
- Feature showcase
- Mobile-optimized layout

#### `/src/app/pages/Dashboard.tsx`
**Features:**
- Overall driving score display
- Quick stats (trips, distance, premium)
- Recent trips list
- Quick action buttons
- Bottom navigation

#### `/src/app/pages/RecordTrip.tsx`
**Features:**
- Real-time trip recording
- Live speed display
- Event counter (braking, acceleration, etc.)
- Driving style selector
- 30-second minimum requirement
- Live data visualization

#### `/src/app/pages/TripDetail.tsx`
**Features:**
- Detailed score breakdown
- Trip information cards
- Route display
- Event summary
- Speed/acceleration charts (Recharts)
- Premium calculation
- Improvement tips

#### `/src/app/pages/History.tsx`
**Features:**
- Trip list with filters
- Search functionality
- Filter by driver type
- Trip summary cards
- Quick navigation to details

#### `/src/app/pages/Stats.tsx`
**Features:**
- Summary statistics
- Score trend chart
- Trip distribution pie chart
- Monthly activity bar chart
- Achievement system
- Performance insights

---

## 🔄 Data Flow

### 1. Trip Recording
```
User clicks "Start Recording"
    ↓
SensorSimulator generates data every 10s
    ↓
Update UI with live stats
    ↓
User clicks "Stop Recording"
    ↓
FeatureExtractor processes data
    ↓
RiskAnalyzer calculates score
    ↓
StorageManager saves trip
    ↓
Navigate to TripDetail
```

### 2. Data Persistence
```
User Action (save trip)
    ↓
StorageManager.saveTrip()
    ↓
localStorage.setItem('ubi_trips', JSON)
    ↓
Update user statistics
    ↓
Persist across sessions
```

### 3. Analytics
```
User navigates to Stats
    ↓
StorageManager.getDrivingStats()
    ↓
Aggregate all trips
    ↓
Calculate trends
    ↓
Render charts (Recharts)
```

---

## 📊 Component Dependencies

### External Libraries

```
react-router (v7)
├── Routing and navigation
└── Used in: App.tsx, all pages

recharts (v2.15.2)
├── Data visualization
└── Used in: TripDetail, Stats

lucide-react (v0.487.0)
├── Icon library
└── Used in: all pages

@radix-ui/* (multiple)
├── UI primitives
└── Used in: components/ui/*

tailwind-merge, clsx, class-variance-authority
├── Styling utilities
└── Used in: components/ui/*
```

---

## 🎯 Key Algorithms

### 1. Risk Scoring
**Location**: `/src/app/utils/riskAnalysis.ts`
**Formula**: Hybrid of rule-based and ML-inspired models
**Output**: 0-100 score

### 2. Feature Extraction
**Location**: `/src/app/utils/featureEngineering.ts`
**Process**: Raw data → 9 metrics
**Key Metrics**: Speed, events, distance, duration

### 3. Sensor Simulation
**Location**: `/src/app/utils/sensorSimulator.ts`
**Output**: Realistic sensor data array
**Sampling**: Every 10 seconds

---

## 💾 Data Storage

### localStorage Keys
```
'ubi_user'          # User profile
'ubi_trips'         # Array of all trips
'ubi_current_trip'  # In-progress trip (if any)
```

### Data Size Estimates
- User profile: ~200 bytes
- Single trip: ~5-10 KB (with sensor data)
- 100 trips: ~500 KB - 1 MB

---

## 🎨 UI Components

### shadcn/ui Components Used
- Button, Card, Badge, Progress
- Input, Label, Tabs
- Dialog, Sheet, Popover
- Separator, ScrollArea
- Tooltip, Toaster (notifications)

### Custom Components
- All page components
- No custom UI components (uses shadcn/ui)

---

## 🔧 Configuration Files

### `package.json`
- Dependencies: React, TypeScript, Tailwind, etc.
- Scripts: `build`
- Already configured, no changes needed

### `vite.config.ts`
- Build configuration
- React plugin
- No modifications needed

### `tailwind.css`, `theme.css`
- Tailwind v4 configuration
- Custom color tokens
- Font definitions

---

## 📚 Documentation Files

### `README.md`
Complete project overview:
- Features
- Architecture
- Algorithms
- API design
- Usage instructions

### `QUICKSTART.md`
Quick start guide:
- 3-step setup
- Testing tips
- Console commands
- Troubleshooting

### `TECHNICAL.md`
Technical deep-dive:
- Algorithms in detail
- Data structures
- API specifications
- Performance considerations

### `PROJECT_STRUCTURE.md` (this file)
Project organization and file descriptions

---

## 🚀 Development Workflow

### Starting the App
1. Open in browser (already configured)
2. Login with demo credentials
3. Start recording trips

### Adding Features
1. Create new component in `/src/app/components`
2. Add utility functions in `/src/app/utils`
3. Define types in `/src/app/types/index.ts`
4. Create page in `/src/app/pages`
5. Add route in `/src/app/routes.tsx`

### Testing
1. Use demo data generator: `DemoData.generateSampleTrips(10)`
2. Test different driving styles
3. Check console for debug info
4. Verify localStorage persistence

---

## 📱 Mobile Optimization

### Responsive Design
- Mobile-first approach
- Bottom navigation for thumb access
- Large touch targets (min 44x44px)
- Optimized for portrait mode

### Performance
- Lazy loading of charts
- Data sampling for visualization
- Efficient re-renders with React hooks
- Local storage for fast access

---

## 🎓 Learning Resources

### To Understand the Code
1. Start with `/src/app/types/index.ts` - understand data structures
2. Read `/src/app/utils/sensorSimulator.ts` - see how data is generated
3. Study `/src/app/utils/riskAnalysis.ts` - learn the scoring algorithm
4. Explore page components - see how it all comes together

### To Extend the App
1. Add new features to `TripFeatures` interface
2. Modify scoring algorithm in `RiskAnalyzer`
3. Create new pages and add to `routes.tsx`
4. Add new charts using Recharts

---

## 🐛 Debugging

### Common Issues
1. **No trips showing**: Generate sample data
2. **Can't stop recording**: Wait 30 seconds minimum
3. **Data not persisting**: Check localStorage is enabled
4. **Charts not rendering**: Check data format in console

### Debug Tools
```javascript
// Browser console
console.log(localStorage.getItem('ubi_trips'))
console.log(localStorage.getItem('ubi_user'))

// Demo utilities
DemoData.printStats()
DemoData.exportData()
```

---

## 📈 Future Enhancements

### Potential Additions
1. Real smartphone sensor integration
2. Google Maps route visualization
3. Firebase cloud sync
4. Social features (leaderboards)
5. Advanced ML models
6. Weather/traffic integration

### Files to Modify
- Add new pages in `/src/app/pages`
- Extend types in `/src/app/types/index.ts`
- Add utilities in `/src/app/utils`
- Update routes in `/src/app/routes.tsx`

---

**Project Structure Complete! 🎉**

For questions about specific files, check the inline comments in the code.
