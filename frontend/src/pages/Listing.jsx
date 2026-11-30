import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SearchBar from '../components/home/SearchBar'
import ListingCard from '../components/listing/ListingCard'
import { getListings } from '../services/api'

export default function Listings() {
  // The search bar sends users here as /listings?city=Bengaluru&q=jayanagar
  const [searchParams] = useSearchParams()
  const city = searchParams.get('city') || 'Bengaluru'
  const query = searchParams.get('q') || ''

  const [listings, setListings] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0) // changing this loads the data again

  // READ: ask the backend for the listings whenever the city or search text changes
  useEffect(() => {
    let ignore = false // stops an old, slow response from overwriting a newer one
    setStatus('loading')

    getListings({ city, q: query })
      .then((data) => {
        if (ignore) return
        setListings(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (ignore) return
        setError(err.message)
        setStatus('error')
      })

    return () => {
      ignore = true
    }
  }, [city, query, reloadKey])

  return (
    <div>
      {/* Search strip under the navbar */}
      <section className="border-b border-line bg-mist/50">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <SearchBar key={`${city}|${query}`} city={city} initialQuery={query} />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {status === 'loading' && <p className="py-16 text-center text-sm text-muted">Loading stays...</p>}

        {status === 'error' && (
          <div role="alert" className="py-16 text-center">
            <h1 className="text-xl font-bold text-ink">Could not load listings</h1>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-6 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Try again
            </button>
          </div>
        )}

        {status === 'ready' && listings.length === 0 && (
          <div className="py-16 text-center">
            <h1 className="text-xl font-bold text-ink">No stays found in {city}</h1>
            <p className="mt-2 text-sm text-muted">
              {query ? 'Try a different area or college name.' : 'Nothing has been listed in this city yet.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/add-property"
                className="rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                List a property
              </Link>
              <Link
                to="/"
                className="rounded-lg border border-line bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                Pick another city
              </Link>
            </div>
          </div>
        )}

        {status === 'ready' && listings.length > 0 && (
          <section>
            <h1 className="text-xl font-bold text-ink">Stays in {city}</h1>
            <p className="mt-1 text-sm text-muted">
              {listings.length} {listings.length === 1 ? 'place' : 'places'} available
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} className="w-full" />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
