import { useMemo, useState } from 'react'
import HeatMap from '../components/map/HeatMap'
import { cities } from '../data/cities'
import { cityViews, getAreaStats } from '../data/areaStats'
import { rampGradient } from '../utils/heatColors'

const formatRent = (value) => `₹${value.toLocaleString('en-IN')}`

// "key" is the field in the area data. These objects stay the same between renders on purpose.
const metrics = [
  { key: 'demand', label: 'Demand', description: 'Demand index (0 to 100)', format: String },
  { key: 'listings', label: 'Supply', description: 'Available listings', format: String },
  { key: 'avgRent', label: 'Average rent', description: 'Average monthly rent', format: formatRent },
]

export default function HeatMapPage() {
  const [city, setCity] = useState('Bengaluru')
  const [metricKey, setMetricKey] = useState('demand')

  const metric = metrics.find((m) => m.key === metricKey)
  const areas = useMemo(() => getAreaStats(city), [city])
  const view = cityViews[city] ?? cityViews.Bengaluru

  const ranked = useMemo(
    () => [...areas].sort((a, b) => b[metric.key] - a[metric.key]).slice(0, 5),
    [areas, metric]
  )
  const topValue = ranked[0]?.[metric.key] || 1

  // The area with the most demand for the fewest listings
  const tightest = useMemo(
    () => [...areas].sort((a, b) => b.demand / b.listings - a.demand / a.listings)[0],
    [areas]
  )

  return (
    <section className="mx-auto max-w-7xl px-6 py-10 md:py-14">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">City demand heat map</h1>
        <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-ink">Sample data</span>
      </div>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        See where tenants are looking and where housing is scarce. The numbers on this map are sample data for
        demonstration. Live figures from searches, saves and enquiries will replace them.
      </p>

      {/* Controls */}
      <div className="mt-8 flex flex-wrap items-end gap-6">
        <div>
          <label htmlFor="heat-city" className="mb-1.5 block text-sm font-medium text-ink">
            City
          </label>
          <select
            id="heat-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink focus:outline-2 focus:outline-brand"
          >
            {cities.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span id="heat-metric-label" className="mb-1.5 block text-sm font-medium text-ink">
            Show
          </span>
          <div role="group" aria-labelledby="heat-metric-label" className="inline-flex rounded-lg border border-line bg-white p-1 text-sm font-semibold">
            {metrics.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetricKey(m.key)}
                aria-pressed={m.key === metricKey}
                className={`rounded-md px-4 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand ${
                  m.key === metricKey ? 'bg-brand text-white' : 'text-muted hover:text-ink'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <HeatMap view={view} areas={areas} metric={metric} />

          {/* Legend */}
          <div className="mt-4 max-w-md">
            <div className="h-3 rounded-full" style={{ background: rampGradient }} aria-hidden="true" />
            <div className="mt-1.5 flex justify-between text-xs text-muted">
              <span>Lower</span>
              <span>{metric.description}</span>
              <span>Higher</span>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h2 className="text-sm font-bold text-ink">Top areas: {metric.label.toLowerCase()}</h2>
            <ol className="mt-4 space-y-4">
              {ranked.map((area, index) => (
                <li key={area.area}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold text-ink">
                      {index + 1}. {area.area}
                    </span>
                    <span className="text-muted">{metric.format(area[metric.key])}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-mist">
                    <div
                      className="h-1.5 rounded-full bg-brand"
                      style={{ width: `${(area[metric.key] / topValue) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {tightest && (
            <div className="rounded-2xl bg-mist p-6 text-sm">
              <h2 className="font-bold text-ink">Most under-supplied area</h2>
              <p className="mt-2 text-ink">
                {tightest.area}: demand index {tightest.demand} for only {tightest.listings} available listings.
              </p>
              <p className="mt-2 text-xs text-muted">This is where new listings would help tenants the most.</p>
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}