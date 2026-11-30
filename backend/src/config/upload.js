import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import multer from 'multer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Photos are saved in backend/uploads and served at http://localhost:5000/uploads/<file>
export const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

export const MAX_PHOTOS = 5
const MAX_PHOTO_BYTES = 5 * 1024 * 1024 // 5 MB

// Only these image types are accepted, and the file extension comes from this list,
// never from the file name that the user's computer sent.
const allowedTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
    cb(null, unique + allowedTypes[file.mimetype])
  },
})

const fileFilter = (req, file, cb) => {
  if (allowedTypes[file.mimetype]) return cb(null, true)
  const error = new Error('Only JPG, PNG, WebP or GIF images are allowed.')
  error.isUploadError = true
  cb(error)
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_PHOTO_BYTES, files: MAX_PHOTOS },
})
