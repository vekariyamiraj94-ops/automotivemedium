import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || !uri.trim()) {
    const errMessage =
      'MONGODB_URI environment variable is missing or empty. Please set MONGODB_URI in backend/.env or in your deployment dashboard.';
    console.error(`❌ MongoDB Configuration Error: ${errMessage}`);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    throw new Error(errMessage);
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // In production environment, exit process on database connection failure
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
    throw error;
  }
};
