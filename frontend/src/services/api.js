// All communication with the backend lives in this one file.
// Set VITE_API_URL in frontend/.env if your backend is not on port 5000.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

/* ------------------------------------------------------------- login token */

// The token the server gives us at login is kept in the browser so the user stays logged in.
const TOKEN_KEY = 'simplytenants_token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}
export function saveToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* storage blocked: the user simply has to log in again next time */
  }
}
export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* nothing to do */
  }
}

/* ----------------------------------------------------------------- helpers */

// Turns "/uploads/abc.jpg" into "http://localhost:5000/uploads/abc.jpg"
export function imageUrl(path) {
  if (!path) return ''
  return path.startsWith('/uploads/') ? `${API_URL}${path}` : path
}

// The database sends _id and relative image paths. The pages want id and full image URLs.
function normalize(property) {
  const paths = property.images ?? []
  return {
    ...property,
    id: property._id,
    imagePaths: paths, // original paths, needed when editing a listing
    images: paths.map(imageUrl), // full URLs, used by <img>
    rating: property.rating ?? 'New',
  }
}

async function request(path, options = {}) {
  // If the user is logged in, every request carries their token
  const headers = { ...(options.headers ?? {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, { ...options, headers })
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0)
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed (${response.status}).`, response.status)
  }
  return data
}

const jsonBody = (data) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

/* ------------------------------------------------------------ accounts */

/* body: { name, email, password, role }  returns { token, user } */
export function registerUser(details) {
  return request('/auth/register', { method: 'POST', ...jsonBody(details) })
}

/* body: { email, password }  returns { token, user } */
export function loginUser(credentials) {
  return request('/auth/login', { method: 'POST', ...jsonBody(credentials) })
}

/* Who is logged in right now? Uses the saved token. */
export async function getCurrentUser() {
  const data = await request('/auth/me')
  return data.user
}

/* ------------------------------------------------------------- listings */

/* READ all, with optional filters */
export async function getListings({ city, q } = {}) {
  const params = new URLSearchParams()
  if (city) params.set('city', city)
  if (q) params.set('q', q)
  const query = params.toString()
  const data = await request(`/properties${query ? `?${query}` : ''}`)
  return data.map(normalize)
}

/* READ one */
export async function getListing(id) {
  return normalize(await request(`/properties/${id}`))
}

/* CREATE: body is a FormData object (fields + photos). Needs an owner login. */
export async function createListing(formData) {
  return normalize(await request('/properties', { method: 'POST', body: formData }))
}

/* UPDATE: body is a FormData object. Only the listing's owner can do this. */
export async function updateListing(id, formData) {
  return normalize(await request(`/properties/${id}`, { method: 'PUT', body: formData }))
}

/* DELETE: only the listing's owner can do this. */
export async function deleteListing(id) {
  return request(`/properties/${id}`, { method: 'DELETE' })
}
