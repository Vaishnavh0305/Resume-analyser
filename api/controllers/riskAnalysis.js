// Feature engineering from raw sensor data
export function extractFeatures(sensorData) {
  if (sensorData.length === 0) {
    return {
      average_speed: 0,
      max_speed: 0,
      harsh_braking_count: 0,
      rapid_acceleration_count: 0,
      sharp_turns: 0,
      night_driving_percentage: 0,
      trip_duration: 0,
      overspeeding_events: 0,
    };
  }

  const speeds = sensorData.map(d => d.speed);
  const average_speed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
  const max_speed = Math.max(...speeds);

  const harsh_braking_count = sensorData.filter(d => d.acceleration < -3).length;
  const rapid_acceleration_count = sensorData.filter(d => d.acceleration > 3).length;
  
  const sharp_turns = sensorData.filter(d => Math.abs(d.gyro) > 0.5).length;

  const nightDriving = sensorData.filter(d => {
    const hour = new Date(d.timestamp).getHours();
    return hour >= 22 || hour < 6;
  }).length;
  const night_driving_percentage = (nightDriving / sensorData.length) * 100;

  const startTime = sensorData[0].timestamp;
  const endTime = sensorData[sensorData.length - 1].timestamp;
  const trip_duration = (endTime - startTime) / (1000 * 60);

  const overspeeding_events = sensorData.filter(d => d.speed > 80).length;

  return {
    average_speed,
    max_speed,
    harsh_braking_count,
    rapid_acceleration_count,
    sharp_turns,
    night_driving_percentage,
    trip_duration,
    overspeeding_events,
  };
}

export function calculateRiskScore(features) {
  const { harsh_braking_count, overspeeding_events, sharp_turns, night_driving_percentage } = features;

  // Penalty based on weighted formula (normalized for a typical trip)
  // Each event is a penalty. We divide by a normalization factor or cap it.
  const penalty =
    (0.4 * harsh_braking_count) +
    (0.3 * overspeeding_events) +
    (0.2 * sharp_turns) +
    (0.1 * (night_driving_percentage > 0 ? 1 : 0)); // Night driving penalty

  // Scale: 1 penalty unit = 10 safety points off
  const score = Math.max(0, Math.min(100, 100 - (penalty * 10)));
  
  return Math.round(score);
}

export function classifyDriver(risk_score) {
  if (risk_score >= 80) return 'Safe Driver';
  if (risk_score >= 50) return 'Moderate Driver';
  return 'Risky Driver';
}

export function calculatePremium(driver_type, base_price = 167) {
  const multipliers = {
    'Safe Driver': 1.0,
    'Moderate Driver': 1.5,
    'Risky Driver': 2.0,
  };

  const multiplier = multipliers[driver_type] || 1.5;
  return Math.round(base_price * multiplier);
}

export function analyzeRisk(sensorData) {
  const features = extractFeatures(sensorData);
  const risk_score = calculateRiskScore(features);
  const driver_type = classifyDriver(risk_score);
  const premium = calculatePremium(driver_type);

  return {
    risk_score,
    driver_type,
    premium,
    features,
  };
}
