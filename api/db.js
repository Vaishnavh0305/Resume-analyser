import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nexus-insure';

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return;
  }
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected to', uri);
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
}
