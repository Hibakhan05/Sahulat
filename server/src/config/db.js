import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI must be set before connecting to MongoDB.');
  }

  await mongoose.connect(env.mongoUri);
  console.log('MongoDB connected.');
}
