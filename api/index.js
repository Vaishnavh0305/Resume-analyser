import express from 'express';
import cors from 'cors';
import { connectDB } from './db.js';
import { analyzeRisk } from './controllers/riskAnalysis.js';
import { User } from './models/User.js';
import { Trip } from './models/Trip.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const ensureDbConnected = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({ error: 'Database connection failed: ' + error.message });
  }
};

app.use(ensureDbConnected);

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const id = `user_${Date.now()}`;
    const user = await User.create({ id, email, name });
    
    res.json({ id: user.id, email: user.email, name: user.name });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email }).select('id email name -_id');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/upload-data', async (req, res) => {
  try {
    const { user_id, sensor_data } = req.body;
    // For this demo, we'll just acknowledge receipt. 
    // Usually we would store raw data or append to a current session.
    res.json({ message: 'Data received' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/analyze', async (req, res) => {
  try {
    const { user_id } = req.body;
    
    // Fetch the latest trip for this user to return its analysis
    const latestTrip = await Trip.findOne({ userId: user_id }).sort({ date: -1 });
    
    if (!latestTrip) {
      return res.status(404).json({ error: 'No trip data found for analysis' });
    }

    res.json({
      risk_score: latestTrip.riskScore,
      driver_type: latestTrip.driverType,
      premium: latestTrip.premium
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/analyze-trip', async (req, res) => {
  try {
    const { userId, sensorData } = req.body;
    
    if (!userId || !sensorData || sensorData.length === 0) {
      return res.status(400).json({ error: 'Missing user or sensor data' });
    }

    const analysis = analyzeRisk(sensorData);
    
    const startTime = sensorData[0].timestamp;
    const endTime = sensorData[sensorData.length - 1].timestamp;
    const duration = (endTime - startTime) / (1000 * 60);
    
    const speeds = sensorData.map(d => d.speed);
    const avgSpeed = speeds.reduce((a,b) => a+b, 0) / speeds.length;
    const distanceStr = (avgSpeed * (duration / 60)).toFixed(2);
    const distance = parseFloat(distanceStr); // in km roughly

    const tripId = `trip_${Date.now()}`;
    const tripData = {
      id: tripId,
      userId,
      date: Date.now(),
      duration,
      distance,
      riskScore: analysis.risk_score,
      driverType: analysis.driver_type,
      premium: analysis.premium,
      features: analysis.features
    };

    const trip = await Trip.create(tripData);

    res.json({ trip: tripData, analysis });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const trips = await Trip.find({ userId }).sort({ date: -1 }).select('-_id -__v');
    res.json({ trips });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/:userId/trips', async (req, res) => {
  try {
    const { userId } = req.params;
    const trips = await Trip.find({ userId }).sort({ date: -1 }).select('-_id -__v');
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const trips = await Trip.find({ userId }).sort({ date: 1 });
    
    if (trips.length === 0) {
      return res.json({
        totalTrips: 0,
        totalDistance: 0,
        averageRiskScore: 0,
        currentPremium: 167,
        driverType: 'New Driver'
      });
    }

    const totalDistance = trips.reduce((sum, trip) => sum + trip.distance, 0);
    const averageRiskScore = trips.reduce((sum, trip) => sum + trip.riskScore, 0) / trips.length;
    const latestTrip = trips[trips.length - 1];

    res.json({
      totalTrips: trips.length,
      totalDistance: Math.round(totalDistance * 10) / 10,
      averageRiskScore: Math.round(averageRiskScore),
      currentPremium: latestTrip.premium,
      driverType: latestTrip.driverType
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;

if (process.env.NODE_ENV !== 'production') {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  });
}

export default app;
