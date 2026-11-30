import { Router } from 'express'
import { MAX_PHOTOS, upload } from '../config/upload.js'
import {
  createProperty,
  deleteProperty,
  getProperties,
  getProperty,
  updateProperty,
} from '../controllers/propertyListings.js'

const router = Router()

// upload.array("photos", 5) reads up to 5 files from the form field called "photos"
router
  .route('/')
  .get(getProperties) //   READ all (with optional ?city= &q= &type=)
  .post(upload.array('photos', MAX_PHOTOS), createProperty) // CREATE

router
  .route('/:id')
  .get(getProperty) //     READ one
  .put(upload.array('photos', MAX_PHOTOS), updateProperty) //  UPDATE
  .delete(deleteProperty) // DELETE

export default router
