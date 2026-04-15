import mongoose from 'mongoose';
import logger from '../utils/logger.js';

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    
    if (!uri) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    console.log('🔄 Attempting MongoDB connection...');
    console.log('📍 Cluster:', uri.split('@')[1]?.split('/')[0] || 'unknown');

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
    });

    console.log('✅ MongoDB Connected Successfully');
    console.log(`🗄️ Database: ${mongoose.connection.name}`);

    // Connection event listeners
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB Connection Error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️ MongoDB Disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('✅ MongoDB Reconnected');
    });

    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB Connection Failed');
    console.error('Error:', error.message);
    console.error('\n🔍 Troubleshooting Steps:');
    console.error('1. Check IP Whitelist in MongoDB Atlas → Network Access');
    console.error('2. Verify database user credentials');
    console.error('3. Ensure cluster is running (not paused)');
    console.error('4. Check connection string in .env file\n');
    
    logger.error('❌ MongoDB Connection Failed:', error.message);
    
    // Don't exit immediately - allow 5 seconds to read the error
    setTimeout(() => {
      process.exit(1);
    }, 5000);
  }
};

export default connectDB;
