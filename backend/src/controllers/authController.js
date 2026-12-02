import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/user.js'

const BCRYPT_ROUNDS = 12

// The token proves who the user is. It only contains the user's id.
const signToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })

// What we send to the browser. Never includes the password hash.
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
})

function sendError(res, error) {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message)
    return res.status(400).json({ message: messages.join(' ') })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'One of the values has the wrong format.' })
  }
  console.error(error)
  return res.status(500).json({ message: 'Something went wrong on the server.' })
}

// POST /api/auth/register   body (JSON): { name, email, password, role }
export async function register(req, res) {
  try {
    const { name, email, password, role } = req.body

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    }
    if (password.length > 72) {
      return res.status(400).json({ message: 'Password can be at most 72 characters.' })
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
    // role is checked by the model: only "tenant" or "owner" are accepted
    const user = await User.create({ name, email, role, passwordHash })

    res.status(201).json({ token: signToken(user), user: publicUser(user) })
  } catch (error) {
    sendError(res, error)
  }
}

// POST /api/auth/login   body (JSON): { email, password }
export async function login(req, res) {
  try {
    const email = String(req.body.email ?? '').trim().toLowerCase()
    const password = String(req.body.password ?? '')

    if (!email || !password) {
      return res.status(400).json({ message: 'Enter your email and password.' })
    }

    const user = await User.findOne({ email }).select('+passwordHash')
    const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash))

    // Same message for "no such email" and "wrong password", so nobody can find out which emails exist
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    res.json({ token: signToken(user), user: publicUser(user) })
  } catch (error) {
    sendError(res, error)
  }
}

// GET /api/auth/me   (needs a valid token). The website uses this to remember a logged-in user.
export function getMe(req, res) {
  res.json({ user: publicUser(req.user) })
}
