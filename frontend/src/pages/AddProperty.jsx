import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import FormField from '../components/ui/FormField'
import ListingCard from '../components/listing/ListingCard'
import useAuth from '../hooks/useAuth'
import { cities } from '../data/cities'
import { createListing, getListing, updateListing } from '../services/api'

const propertyTypes = ['PG', 'Flat', 'Room', 'Independent house']
const audiences = ['Anyone', 'Men only', 'Women only']
const amenityOptions = [
  'Wi-Fi',
  'Meals included',
  'Laundry',
  'Parking',
  'Power backup',
  'Furnished',
  'Air conditioning',
  'Gym access',
  'Balcony',
  'Security',
]

const MAX_PHOTOS = 5
const MAX_PHOTO_MB = 5

const initialValues = {
  title: '',
  type: 'PG',
  suitableFor: 'Anyone',
  city: 'Bengaluru',
  locality: '',
  address: '',
  rent: '',
  deposit: '',
  description: '',
  ownerName: '',
  phone: '',
}

// The order the fields appear on the page. Used to focus the first error.
const fieldOrder = ['title', 'locality', 'rent', 'deposit', 'ownerName', 'phone']

// Returns an object like { rent: 'Enter the monthly rent.' }. Empty object means all good.
function validate(values) {
  const errors = {}

  if (values.title.trim().length < 8) {
    errors.title = 'Add a short title, at least 8 characters.'
  }
  if (!values.locality.trim()) {
    errors.locality = 'Enter the area or neighbourhood.'
  }

  const rent = Number(values.rent)
  if (!(rent > 0)) {
    errors.rent = 'Enter the monthly rent.'
  } else if (rent > 1000000) {
    errors.rent = 'That looks too high. Check the amount.'
  }

  if (values.deposit !== '' && !(Number(values.deposit) >= 0)) {
    errors.deposit = 'Enter a valid deposit amount.'
  }

  if (!values.ownerName.trim()) {
    errors.ownerName = 'Enter your name.'
  }
  if (!/^[6-9]\d{9}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a 10-digit mobile number.'
  }

  return errors
}

// Used for two routes:  /add-property  (create)   and   /listings/:id/edit  (update)
export default function AddProperty() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { user } = useAuth()

  // For a new listing, the owner's name is filled in from their account
  const [values, setValues] = useState({ ...initialValues, ownerName: user?.name ?? '' })
  const [amenities, setAmenities] = useState([])
  const [existing, setExisting] = useState([]) // photos already saved: { path, url }
  const [photos, setPhotos] = useState([]) // new photos picked now: { id, file, url }
  const [errors, setErrors] = useState({})
  const [photoError, setPhotoError] = useState('')
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [savedListing, setSavedListing] = useState(null) // set after a successful CREATE
  const [loadStatus, setLoadStatus] = useState(isEdit ? 'loading' : 'ready')
  const [loadError, setLoadError] = useState('')

  // EDIT mode: load the listing and fill the form with its current values
  useEffect(() => {
    if (!isEdit) return
    let ignore = false

    getListing(id)
      .then((listing) => {
        if (ignore) return
        // Only the account that created the listing may edit it (the server checks this too)
        if (!user || String(listing.owner) !== String(user.id)) {
          setLoadStatus('forbidden')
          return
        }
        setValues({
          title: listing.title,
          type: listing.type,
          suitableFor: listing.suitableFor || 'Anyone',
          city: listing.city,
          locality: listing.locality,
          address: listing.address || '',
          rent: String(listing.rent),
          deposit: listing.deposit ? String(listing.deposit) : '',
          description: listing.description || '',
          ownerName: listing.ownerName,
          phone: listing.phone,
        })
        setAmenities(listing.amenities || [])
        setExisting(listing.imagePaths.map((path, index) => ({ path, url: listing.images[index] })))
        setLoadStatus('ready')
      })
      .catch((err) => {
        if (ignore) return
        setLoadError(err.message)
        setLoadStatus(err.status === 404 ? 'notfound' : 'error')
      })

    return () => {
      ignore = true
    }
  }, [id, isEdit, user])

  // Free the browser memory used by photo previews when the page is closed
  const photosRef = useRef(photos)
  useEffect(() => {
    photosRef.current = photos
  }, [photos])
  useEffect(() => {
    return () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url))
  }, [])

  const totalPhotos = existing.length + photos.length

  function handleChange(e) {
    const { name } = e.target
    let { value } = e.target
    // Phone: keep digits only, max 10
    if (name === 'phone') value = value.replace(/\D/g, '').slice(0, 10)
    setValues((v) => ({ ...v, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function toggleAmenity(name) {
    setAmenities((list) => (list.includes(name) ? list.filter((a) => a !== name) : [...list, name]))
  }

  function handlePhotoChange(e) {
    const files = Array.from(e.target.files)
    e.target.value = '' // lets the user pick the same file again later

    const problems = []
    const accepted = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        problems.push(`${file.name} is not an image.`)
      } else if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        problems.push(`${file.name} is larger than ${MAX_PHOTO_MB} MB.`)
      } else {
        accepted.push(file)
      }
    }

    const room = Math.max(MAX_PHOTOS - totalPhotos, 0)
    if (accepted.length > room) problems.push(`You can add up to ${MAX_PHOTOS} photos.`)

    const added = accepted.slice(0, room).map((file) => ({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file),
    }))

    setPhotos((list) => [...list, ...added])
    setPhotoError(problems[0] || '')
  }

  function removeNewPhoto(photoId) {
    setPhotos((list) => {
      const target = list.find((p) => p.id === photoId)
      if (target) URL.revokeObjectURL(target.url)
      return list.filter((p) => p.id !== photoId)
    })
  }

  function removeExistingPhoto(path) {
    setExisting((list) => list.filter((p) => p.path !== path))
  }

  // CREATE or UPDATE: send the form to the backend
  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')

    const found = validate(values)
    setErrors(found)
    const firstError = fieldOrder.find((key) => found[key])
    if (firstError) {
      document.getElementById(firstError)?.focus()
      return
    }

    // FormData can carry text fields and image files together
    const body = new FormData()
    Object.entries(values).forEach(([key, value]) => body.append(key, value.trim()))
    body.append('amenities', JSON.stringify(amenities))
    if (isEdit) body.append('keepImages', JSON.stringify(existing.map((p) => p.path)))
    photos.forEach((p) => body.append('photos', p.file))

    setSubmitting(true)
    try {
      if (isEdit) {
        await updateListing(id, body)
        navigate(`/listings/${id}`)
      } else {
        const created = await createListing(body)
        setSavedListing(created)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  function resetForm() {
    photos.forEach((p) => URL.revokeObjectURL(p.url))
    setValues({ ...initialValues, ownerName: user?.name ?? '' })
    setAmenities([])
    setExisting([])
    setPhotos([])
    setErrors({})
    setPhotoError('')
    setServerError('')
    setSavedListing(null)
  }

  // The card shown in the live preview
  const previewListing = {
    id: 'preview',
    title: values.title || 'Your listing',
    type: values.type,
    rent: Number(values.rent) || 0,
    locality: values.locality.trim() || 'your area',
    city: values.city,
    images: [existing[0]?.url ?? photos[0]?.url],
    rating: 'New',
    verified: false,
  }

  // Keep the current city selectable even if it is not in the cities list
  const cityNames = cities.map((c) => c.name)
  if (values.city && !cityNames.includes(values.city)) cityNames.push(values.city)

  /* ---------------------------------------------------------- screens */

  if (loadStatus === 'loading') {
    return <Notice title="Loading listing..." />
  }
  if (loadStatus === 'notfound') {
    return (
      <Notice title="We could not find that listing" text="It may have been deleted, or the link is wrong.">
        <Link to="/listings" className={primaryButton}>
          Browse all listings
        </Link>
      </Notice>
    )
  }
  if (loadStatus === 'forbidden') {
    return (
      <Notice title="You can only edit your own listings" text="This listing was created by a different account.">
        <Link to={`/listings/${id}`} className={primaryButton}>
          Back to the listing
        </Link>
      </Notice>
    )
  }
  if (loadStatus === 'error') {
    return (
      <Notice title="Could not load this listing" text={loadError}>
        <Link to="/listings" className={primaryButton}>
          Back to listings
        </Link>
      </Notice>
    )
  }

  if (savedListing) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <div role="status" className="grid items-center gap-10 sm:grid-cols-[auto_1fr]">
          <div inert aria-hidden="true">
            <ListingCard listing={savedListing} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">Your listing is live</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {savedListing.title} in {savedListing.locality}, {savedListing.city} has been saved. Tenants can find it
              in search now.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/listings/${savedListing.id}`} className={primaryButton}>
                View listing
              </Link>
              <Link
                to={`/listings?city=${encodeURIComponent(savedListing.city)}`}
                className="rounded-lg border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                View all listings
              </Link>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                List another property
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
        {isEdit ? 'Edit your listing' : 'List your property'}
      </h1>
      <p className="mt-3 max-w-xl text-sm text-muted">
        {isEdit
          ? 'Change anything below and save. The updated listing appears right away.'
          : 'Add the details tenants look for first. It takes about five minutes, and you can edit it later.'}
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <form onSubmit={handleSubmit} noValidate className="space-y-10">
          {/* 1. Basics */}
          <FormSection title="The basics">
            <FormField
              id="title"
              name="title"
              label="Listing title"
              placeholder="Sunny single room near BMS College"
              value={values.title}
              onChange={handleChange}
              error={errors.title}
              maxLength={80}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="type" name="type" label="Property type" as="select" value={values.type} onChange={handleChange}>
                {propertyTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </FormField>
              <FormField id="suitableFor" name="suitableFor" label="Suitable for" as="select" value={values.suitableFor} onChange={handleChange}>
                {audiences.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </FormField>
            </div>
            <FormField
              id="description"
              name="description"
              label="Description (optional)"
              as="textarea"
              rows={4}
              maxLength={500}
              placeholder="Nearby landmarks, house rules, who you would like to rent to"
              value={values.description}
              onChange={handleChange}
              hint={`${values.description.length}/500`}
            />
          </FormSection>

          {/* 2. Location */}
          <FormSection title="Location">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="city" name="city" label="City" as="select" value={values.city} onChange={handleChange}>
                {cityNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </FormField>
              <FormField
                id="locality"
                name="locality"
                label="Area or neighbourhood"
                placeholder="Basavanagudi"
                value={values.locality}
                onChange={handleChange}
                error={errors.locality}
              />
            </div>
            <FormField
              id="address"
              name="address"
              label="Street address (optional)"
              placeholder="12th Main Road, near Bull Temple"
              value={values.address}
              onChange={handleChange}
            />
          </FormSection>

          {/* 3. Pricing */}
          <FormSection title="Pricing">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="rent"
                name="rent"
                label="Monthly rent (₹)"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="8500"
                value={values.rent}
                onChange={handleChange}
                error={errors.rent}
              />
              <FormField
                id="deposit"
                name="deposit"
                label="Security deposit (₹, optional)"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder="25000"
                value={values.deposit}
                onChange={handleChange}
                error={errors.deposit}
              />
            </div>
          </FormSection>

          {/* 4. Amenities */}
          <FormSection title="Amenities" hint="Select everything that is included.">
            <div role="group" aria-label="Amenities" className="flex flex-wrap gap-2">
              {amenityOptions.map((name) => {
                const on = amenities.includes(name)
                return (
                  <label
                    key={name}
                    className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-brand ${
                      on ? 'border-brand bg-mist font-semibold text-brand' : 'border-line bg-white text-ink hover:border-brand/50'
                    }`}
                  >
                    <input type="checkbox" checked={on} onChange={() => toggleAmenity(name)} className="sr-only" />
                    {name}
                  </label>
                )
              })}
            </div>
          </FormSection>

          {/* 5. Photos */}
          <FormSection
            title="Photos (optional)"
            hint={`Add up to ${MAX_PHOTOS} photos, ${MAX_PHOTO_MB} MB each. The first one is the cover.`}
          >
            <div>
              <label
                htmlFor="photos"
                className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed bg-mist/40 px-6 py-8 text-center transition-colors hover:border-brand/60 has-focus-visible:outline-2 has-focus-visible:outline-brand ${
                  photoError ? 'border-red-500' : 'border-line'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-8 w-8 text-brand/60" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <circle cx="9" cy="10" r="1.8" />
                  <path d="M21 16l-5-5-8 9" />
                </svg>
                <span className="mt-3 text-sm font-semibold text-ink">Choose photos</span>
                <span className="mt-1 text-xs text-muted">
                  {totalPhotos} of {MAX_PHOTOS} added
                </span>
                <input
                  id="photos"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
              {photoError && (
                <p role="alert" className="mt-1.5 text-xs text-red-600">
                  {photoError}
                </p>
              )}
            </div>

            {totalPhotos > 0 && (
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {existing.map((photo, index) => (
                  <PhotoTile
                    key={photo.path}
                    src={photo.url}
                    label={`Photo ${index + 1}`}
                    isCover={index === 0}
                    onRemove={() => removeExistingPhoto(photo.path)}
                  />
                ))}
                {photos.map((photo, index) => (
                  <PhotoTile
                    key={photo.id}
                    src={photo.url}
                    label={`New photo ${index + 1}`}
                    isCover={existing.length === 0 && index === 0}
                    onRemove={() => removeNewPhoto(photo.id)}
                  />
                ))}
              </ul>
            )}
          </FormSection>

          {/* 6. Contact */}
          <FormSection title="Your contact details" hint="Tenants who are interested will reach you on this number.">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="ownerName"
                name="ownerName"
                label="Your name"
                autoComplete="name"
                value={values.ownerName}
                onChange={handleChange}
                error={errors.ownerName}
              />
              <FormField
                id="phone"
                name="phone"
                label="Mobile number"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="9876543210"
                value={values.phone}
                onChange={handleChange}
                error={errors.phone}
              />
            </div>
          </FormSection>

          {serverError && (
            <p role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-brand px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60 sm:w-auto"
            >
              {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Publish listing'}
            </button>
            {isEdit && (
              <Link
                to={`/listings/${id}`}
                className="rounded-lg border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                Cancel
              </Link>
            )}
          </div>
        </form>

        {/* Live preview */}
        <aside className="self-start lg:sticky lg:top-8">
          <h2 className="text-sm font-bold text-ink">Preview</h2>
          <p className="mt-1 text-xs text-muted">This is how your listing will look in search.</p>
          <div className="mt-4" inert aria-hidden="true">
            <ListingCard listing={previewListing} />
          </div>
        </aside>
      </div>
    </section>
  )
}

const primaryButton =
  'inline-block rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark'

function PhotoTile({ src, label, isCover, onRemove }) {
  return (
    <li className="relative aspect-square overflow-hidden rounded-xl bg-mist">
      <img src={src} alt={label} className="h-full w-full object-cover" />
      {isCover && (
        <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-ink shadow-sm">
          Cover
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label.toLowerCase()}`}
        className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-brand"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </li>
  )
}

function FormSection({ title, hint, children }) {
  return (
    <section className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}

function Notice({ title, text, children }) {
  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
      {text && <p className="mt-3 text-sm text-muted">{text}</p>}
      {children && <div className="mt-8">{children}</div>}
    </section>
  )
}
