// All communication with the backend lives in this one file.
// Set VITE_API_URL in frontend/.env if your backend is not on port 5000.
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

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

async function request(path, options) {
  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, options)
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0)
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed (${response.status}).`, response.status)
  }
  return data
}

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

/* CREATE: body is a FormData object (fields + photos) */
export async function createListing(formData) {
  return normalize(await request('/properties', { method: 'POST', body: formData }))
}

/* UPDATE: body is a FormData object */
export async function updateListing(id, formData) {
  return normalize(await request(`/properties/${id}`, { method: 'PUT', body: formData }))
}

/* DELETE */
export async function deleteListing(id) {
  return request(`/properties/${id}`, { method: 'DELETE' })
}
