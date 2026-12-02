import mongoose from 'mongoose'

const propertySchema = new mongoose.Schema(
  {
    // The account that created this listing. Only this user can edit or delete it.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'A listing must belong to an owner.'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      minlength: [8, 'Title must be at least 8 characters.'],
      maxlength: [80, 'Title can be at most 80 characters.'],
    },
    type: {
      type: String,
      required: [true, 'Property type is required.'],
      enum: {
        values: ['PG', 'Flat', 'Room', 'Independent house'],
        message: 'Property type must be PG, Flat, Room or Independent house.',
      },
    },
    suitableFor: {
      type: String,
      enum: {
        values: ['Anyone', 'Men only', 'Women only'],
        message: 'Suitable for must be Anyone, Men only or Women only.',
      },
      default: 'Anyone',
    },
    city: { type: String, required: [true, 'City is required.'], trim: true },
    locality: { type: String, required: [true, 'Area is required.'], trim: true },
    address: { type: String, trim: true, default: '' },
    rent: {
      type: Number,
      required: [true, 'Monthly rent is required.'],
      min: [1, 'Rent must be more than 0.'],
      max: [1000000, 'Rent looks too high. Check the amount.'],
    },
    deposit: { type: Number, min: [0, 'Deposit cannot be negative.'], default: 0 },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description can be at most 500 characters.'],
      default: '',
    },
    amenities: { type: [String], default: [] },
    // Paths like "/uploads/1700000000000-ab12cd34.jpg" (the files live in backend/uploads)
    images: { type: [String], default: [] },
    ownerName: { type: String, required: [true, 'Owner name is required.'], trim: true },
    phone: {
      type: String,
      required: [true, 'Mobile number is required.'],
      match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number.'],
    },
    rating: { type: Number, min: 1, max: 5, default: null },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
)

// The collection in Atlas will be called "properties"
export default mongoose.model('Property', propertySchema)
