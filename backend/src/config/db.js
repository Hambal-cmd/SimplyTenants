import mongoose from 'mongoose'

// Reads the Atlas connection string from backend/.env
// (any of the three common variable names works, so an existing .env keeps working)
const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGO_URL

  if (!uri) {
    console.error('No MongoDB connection string found. Add MONGO_URI to backend/.env')
    process.exit(1)
  }

  try {
    const conn = await mongoose.connect(uri)
    console.log(`MongoDB connected: cluster ${conn.connection.host}, database "${conn.connection.name}"`)
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    process.exit(1)
  }
}

export default connectDB
