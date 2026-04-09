import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  date: { type: Number, required: true },
  duration: { type: Number, required: true },
  distance: { type: Number, required: true },
  riskScore: { type: Number, required: true },
  driverType: { type: String, required: true },
  premium: { type: Number, required: true },
  features: { type: mongoose.Schema.Types.Mixed, required: true }
}, {
  timestamps: true
});

export const Trip = mongoose.models.Trip || mongoose.model('Trip', tripSchema);
