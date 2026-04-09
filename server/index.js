import express from 'express';
import cors from 'cors';
import { openDb } from './db.js';
import { analyzeRisk } from './controllers/riskAnalysis.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const db = await openDb();
    
    const existing = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (existing) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const id = `user_${Date.now()}`;
    await db.run('INSERT INTO users (id, email, name) VALUES (?, ?, ?)', [id, email, name]);
    
    res.json({ id, email, name });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = await openDb();
    
    // In a real app we'd verify password hash here
    const user = await db.get('SELECT id, email, name FROM users WHERE email = ?', email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json(user);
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
    const trip = {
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

    const db = await openDb();
    await db.run(
      `INSERT INTO trips (id, userId, date, duration, distance, riskScore, driverType, premium, features) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        trip.id, trip.userId, trip.date, trip.duration, trip.distance, 
        trip.riskScore, trip.driverType, trip.premium, JSON.stringify(trip.features)
      ]
    );

    res.json({ trip, analysis });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/:userId/trips', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = await openDb();
    const trips = await db.all('SELECT * FROM trips WHERE userId = ? ORDER BY date DESC', userId);
    trips.forEach(t => t.features = JSON.parse(t.features));
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = await openDb();
    const trips = await db.all('SELECT * FROM trips WHERE userId = ? ORDER BY date ASC', userId);
    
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
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
