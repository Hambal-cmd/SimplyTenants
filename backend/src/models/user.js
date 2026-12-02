import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [60, 'Name can be at most 60 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true, // two accounts cannot share an email
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
    },
    // Only the bcrypt hash is stored. The real password is never saved anywhere.
    // select: false means normal queries do not return it.
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      required: [true, 'Choose whether you are a tenant or an owner.'],
      enum: { values: ['tenant', 'owner'], message: 'Role must be tenant or owner.' },
    },
  },
  { timestamps: true }
)

// The collection in Atlas will be called "users"
export default mongoose.model('User', userSchema)
