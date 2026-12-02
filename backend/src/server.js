import 'dotenv/config' // loads backend/.env into process.env (must be first)
import cors from 'cors'
import express from 'express'
import multer from 'multer'
import connectDB from './config/db.js'
import { MAX_PHOTOS, UPLOAD_DIR } from './config/upload.js'
import authRoutes from './routes/authRoutes.js'
import propertyRoutes from './routes/propertyRoutes.js'

// The server refuses to start without a secret, because tokens cannot be signed safely without one
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Add a long random value to backend/.env (see .env.example).')
  process.exit(1)
}

const app = express()

app.use(cors()) // lets the React app (another port) call this API
app.use(express.json())

// Uploaded photos are available at http://localhost:5000/uploads/<file name>
app.use('/uploads', express.static(UPLOAD_DIR))

app.get('/', (req, res) => {
  res.json({ message: 'Simply Tenants API is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/properties', propertyRoutes)

// Unknown URL
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

// Handles upload problems (wrong file type, file too big, too many files) and anything unexpected
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'Each photo must be 5 MB or smaller.',
      LIMIT_FILE_COUNT: `You can upload at most ${MAX_PHOTOS} photos.`,
      LIMIT_UNEXPECTED_FILE: `You can upload at most ${MAX_PHOTOS} photos.`,
    }
    return res.status(400).json({ message: messages[error.code] || error.message })
  }
  if (error.isUploadError) {
    return res.status(400).json({ message: error.message })
  }
  console.error(error)
  res.status(500).json({ message: 'Something went wrong on the server.' })
})

const PORT = process.env.PORT || 5000

// Start listening only after the database is connected
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
})
