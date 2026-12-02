import { Router } from 'express'
import { MAX_PHOTOS, upload } from '../config/upload.js'
import { protect, requireOwner } from '../middleware/auth.js'
import {
  createProperty,
  deleteProperty,
  getProperties,
  getProperty,
  updateProperty,
} from '../controllers/propertyListings.js'

const router = Router()

// Order matters: protect runs BEFORE upload, so a logged-out user cannot even save files on the server.
router
  .route('/')
  .get(getProperties) // READ all: public
  .post(protect, requireOwner, upload.array('photos', MAX_PHOTOS), createProperty) // CREATE: owners only

router
  .route('/:id')
  .get(getProperty) // READ one: public
  .put(protect, upload.array('photos', MAX_PHOTOS), updateProperty) // UPDATE: logged in, and must own the listing
  .delete(protect, deleteProperty) // DELETE: logged in, and must own the listing

export default router
