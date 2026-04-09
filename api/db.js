import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nexus-insure';

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return;
  }
  try {
    // For serverless environments (Vercel), we should disable buffering
    // so that errors are reported immediately instead of timing out.
    await mongoose.connect(uri, {
      bufferCommands: false, // Fail fast if not connected
      connectTimeoutMS: 5000,
    });
    console.log('MongoDB connection established');
  } catch (error) {
    console.error('MongoDB connection error details:', error.message);
    throw error; // Rethrow to let the API caller handle it
  }
}
