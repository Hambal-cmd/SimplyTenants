// Colour scale for the heat map: pale yellow (low) -> orange -> red -> dark red (high)
const RAMP = ['#fde68a', '#fdba74', '#f97316', '#dc2626', '#7f1d1d']

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// t is a number from 0 (lowest) to 1 (highest). Returns a hex colour.
export function colorAt(t) {
  const position = Math.min(Math.max(t, 0), 1) * (RAMP.length - 1)
  const index = Math.min(Math.floor(position), RAMP.length - 2)
  const fraction = position - index
  const from = toRgb(RAMP[index])
  const to = toRgb(RAMP[index + 1])
  const mixed = from.map((channel, i) => Math.round(channel + (to[i] - channel) * fraction))
  return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

// For the legend bar under the map
export const rampGradient = `linear-gradient(to right, ${RAMP.join(', ')})`