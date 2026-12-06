import mongoose from 'mongoose';

let connectionPromise;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!process.env.MONGODB_URI) {
    const error = new Error('Database is not configured. Set MONGODB_URI in the server environment.');
    error.status = 503;
    throw error;
  }
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    }).catch(error => {
      connectionPromise = null;
      throw error;
    });
  }
  await connectionPromise;
  return mongoose.connection;
}
