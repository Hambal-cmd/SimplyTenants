import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { colorAt } from '../../utils/heatColors'

const formatRent = (value) => `₹${value.toLocaleString('en-IN')}`

// Background map. CARTO's tiles need a free key (put it in frontend/.env as VITE_CARTO_KEY).
// Without a key the map falls back to the standard OpenStreetMap tiles, which need no key.
const cartoKey = import.meta.env.VITE_CARTO_KEY
const tileUrl = cartoKey
  ? `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=${cartoKey}`
  : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const tileAttribution = cartoKey
  ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
  : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

// The text shown when you hover over an area
function buildTooltip(area) {
  const box = document.createElement('div')
  const title = document.createElement('strong')
  title.textContent = area.area
  box.appendChild(title)

  const lines = [
    `Demand index: ${area.demand}`,
    `Available listings: ${area.listings}`,
    `Average rent: ${formatRent(area.avgRent)}`,
  ]
  for (const line of lines) {
    const row = document.createElement('div')
    row.textContent = line
    box.appendChild(row)
  }
  return box
}

// view: { center: [lat, lng], zoom }   areas: from getAreaStats()   metric: { key, ... }
export default function HeatMap({ view, areas, metric }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)

  // 1) Create the map once
  useEffect(() => {
    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(view.center, view.zoom)
    L.tileLayer(tileUrl, { attribution: tileAttribution, subdomains: 'abcd', maxZoom: 18 }).addTo(map)

    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the starting view is only needed once
  }, [])

  // 2) Move the map when the city changes
  useEffect(() => {
    mapRef.current?.setView(view.center, view.zoom)
  }, [view])

  // 3) Draw the glowing areas whenever the data or the chosen metric changes
  useEffect(() => {
    const group = layerRef.current
    if (!group) return
    group.clearLayers()
    if (areas.length === 0) return

    const values = areas.map((a) => a[metric.key])
    const min = Math.min(...values)
    const span = Math.max(...values) - min || 1

    for (const area of areas) {
      const t = (area[metric.key] - min) / span // 0 (lowest) to 1 (highest)
      const color = colorAt(t)
      const radius = 700 + t * 1300 // metres: busier areas glow wider
      const position = [area.lat, area.lng]

      // Two stacked circles give a soft "heat" glow; the small dot is what you hover over
      L.circle(position, { radius, stroke: false, fillColor: color, fillOpacity: 0.28 }).addTo(group)
      L.circle(position, { radius: radius * 0.55, stroke: false, fillColor: color, fillOpacity: 0.45 }).addTo(group)
      L.circleMarker(position, {
        radius: 6,
        color: '#ffffff',
        weight: 1.5,
        fillColor: color,
        fillOpacity: 1,
      })
        .bindTooltip(buildTooltip(area))
        .addTo(group)
    }
  }, [areas, metric])

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Heat map of areas in the selected city"
      className="relative z-0 h-[520px] w-full overflow-hidden rounded-2xl border border-line bg-mist"
    />
  )
}