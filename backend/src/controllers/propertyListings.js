import fs from 'fs/promises'
import path from 'path'
import mongoose from 'mongoose'
import Property from '../models/property.js'
import { MAX_PHOTOS, UPLOAD_DIR } from '../config/upload.js'

/* ------------------------------------------------------------------ helpers */

// Makes user text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// The form is sent as FormData, so lists arrive as JSON text like '["Wi-Fi","Laundry"]'
function parseList(value) {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string' || value === '') return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// Takes only the fields we allow from the request body (ignores anything else)
function pickFields(body) {
  const data = {}
  const textFields = [
    'title',
    'type',
    'suitableFor',
    'city',
    'locality',
    'address',
    'description',
    'ownerName',
    'phone',
  ]
  for (const key of textFields) {
    if (body[key] !== undefined) data[key] = body[key]
  }
  if (body.rent !== undefined) data.rent = Number(body.rent)
  if (body.deposit !== undefined) data.deposit = body.deposit === '' ? 0 : Number(body.deposit)
  if (body.amenities !== undefined) data.amenities = parseList(body.amenities)
  return data
}

const toImagePath = (file) => `/uploads/${file.filename}`

// Deletes one photo file from backend/uploads (never throws)
async function deleteImageFile(imagePath) {
  if (typeof imagePath !== 'string' || !imagePath.startsWith('/uploads/')) return
  // path.basename stops "../" tricks from reaching files outside the uploads folder
  await fs.unlink(path.join(UPLOAD_DIR, path.basename(imagePath))).catch(() => {})
}

const deleteUploadedFiles = (files = []) =>
  Promise.all(files.map((file) => deleteImageFile(toImagePath(file))))

function sendError(res, error) {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message)
    return res.status(400).json({ message: messages.join(' '), errors: messages })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'One of the values has the wrong format.' })
  }
  console.error(error)
  return res.status(500).json({ message: 'Something went wrong on the server.' })
}

const notFound = (res) => res.status(404).json({ message: 'Listing not found.' })

const forbidden = (res) =>
  res.status(403).json({ message: 'You can only change your own listings.' })

// True only if the logged-in user created this listing
const isOwner = (property, user) => Boolean(property.owner && property.owner.equals(user._id))

/* --------------------------------------------------------------------- READ */

// GET /api/properties?city=Bengaluru&q=jayanagar&type=PG
export async function getProperties(req, res) {
  try {
    const city = String(req.query.city ?? '').trim()
    const q = String(req.query.q ?? '').trim()
    const type = String(req.query.type ?? '').trim()

    const filter = {}
    if (city) filter.city = new RegExp(`^${escapeRegex(city)}$`, 'i') // exact match, any capitals
    if (type) filter.type = type
    if (q) {
      const search = new RegExp(escapeRegex(q), 'i')
      filter.$or = [
        { title: search },
        { locality: search },
        { address: search },
        { type: search },
        { description: search },
      ]
    }

    const properties = await Property.find(filter).sort({ createdAt: -1 }) // newest first
    res.json(properties)
  } catch (error) {
    sendError(res, error)
  }
}

// GET /api/properties/:id
export async function getProperty(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)
    const property = await Property.findById(req.params.id)
    if (!property) return notFound(res)
    res.json(property)
  } catch (error) {
    sendError(res, error)
  }
}

/* ------------------------------------------------------------------- CREATE */

// POST /api/properties   (owners only; multipart form: fields + up to 5 files named "photos")
export async function createProperty(req, res) {
  const files = req.files || []
  try {
    const property = await Property.create({
      ...pickFields(req.body),
      owner: req.user._id, // set from the login token, never from the request body
      images: files.map(toImagePath),
    })
    res.status(201).json(property)
  } catch (error) {
    await deleteUploadedFiles(files) // do not leave orphan photos behind if saving failed
    sendError(res, error)
  }
}

/* ------------------------------------------------------------------- UPDATE */

// PUT /api/properties/:id   (only the owner of the listing)
// Fields: same as create, plus "keepImages" (JSON list of existing photo paths to keep).
// Photos that are not in keepImages are removed; new files are added.
export async function updateProperty(req, res) {
  const files = req.files || []
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      await deleteUploadedFiles(files)
      return notFound(res)
    }
    const property = await Property.findById(req.params.id)
    if (!property) {
      await deleteUploadedFiles(files)
      return notFound(res)
    }
    if (!isOwner(property, req.user)) {
      await deleteUploadedFiles(files)
      return forbidden(res)
    }

    // If keepImages is not sent at all, keep every existing photo
    const keep =
      req.body.keepImages === undefined
        ? property.images
        : parseList(req.body.keepImages).filter((img) => property.images.includes(img))

    if (keep.length + files.length > MAX_PHOTOS) {
      await deleteUploadedFiles(files)
      return res.status(400).json({ message: `A listing can have at most ${MAX_PHOTOS} photos.` })
    }

    const removed = property.images.filter((img) => !keep.includes(img))

    property.set({ ...pickFields(req.body), images: [...keep, ...files.map(toImagePath)] })
    await property.save() // runs all the validation rules from the model

    await Promise.all(removed.map(deleteImageFile)) // delete old photo files only after saving worked
    res.json(property)
  } catch (error) {
    await deleteUploadedFiles(files)
    sendError(res, error)
  }
}

/* ------------------------------------------------------------------- DELETE */

// DELETE /api/properties/:id   (only the owner of the listing)
export async function deleteProperty(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res)
    const property = await Property.findById(req.params.id)
    if (!property) return notFound(res)
    if (!isOwner(property, req.user)) return forbidden(res)

    await property.deleteOne()
    await Promise.all(property.images.map(deleteImageFile)) // remove its photos from disk too
    res.json({ message: 'Listing deleted.', id: property._id })
  } catch (error) {
    sendError(res, error)
  }
}
