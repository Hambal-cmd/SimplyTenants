import jwt from 'jsonwebtoken'
import User from '../models/user.js'

// Put this before a route to make it login-only.
// The browser sends:  Authorization: Bearer <token>
export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) {
      return res.status(401).json({ message: 'Please log in to continue.' })
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET) // throws if fake or expired
    const user = await User.findById(payload.id)
    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists. Please log in again.' })
    }

    req.user = user // later code can see who is making the request
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your session has expired. Please log in again.' })
    }
    next(error)
  }
}

// Use after protect(): only owner accounts may continue
export function requireOwner(req, res, next) {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Only owner accounts can list properties.' })
  }
  next()
}
