// SAMPLE DATA for the heat map demo. These numbers are NOT real measurements.
//
// Area coordinates are approximate. The demand, listings and rent numbers are generated from a
// "busyness" level (1 = quiet, 5 = very busy) with a little repeatable randomness, so the map looks
// the same every time the page loads.
//
// When real data exists, replace getAreaStats() with a call to the backend.

// Where to centre the map for each city
export const cityViews = {
  Bengaluru: { center: [12.9500, 77.6500], zoom: 12 },
  Chennai: { center: [13.0475, 80.2209], zoom: 12 },
  Hyderabad: { center: [17.4300, 78.4300], zoom: 11 },
  Pune: { center: [18.5420, 73.8300], zoom: 11 },
  Mumbai: { center: [19.0900, 72.8800], zoom: 10 },
  Delhi: { center: [28.6200, 77.1800], zoom: 10 },
  Kochi: { center: [10.0000, 76.3000], zoom: 11 },
}

// [area name, latitude, longitude, busyness 1-5]
const areaList = {
  Bengaluru: [
    ['Koramangala', 12.9352, 77.6245, 5],
    ['HSR Layout', 12.9116, 77.6474, 5],
    ['Indiranagar', 12.9784, 77.6408, 4],
    ['Whitefield', 12.9698, 77.75, 4],
    ['Marathahalli', 12.9569, 77.7011, 4],
    ['BTM Layout', 12.9166, 77.6101, 4],
    ['Electronic City', 12.8452, 77.6602, 3],
    ['Jayanagar', 12.9308, 77.5838, 3],
    ['Basavanagudi', 12.9422, 77.574, 3],
    ['JP Nagar', 12.9063, 77.5857, 3],
    ['Malleshwaram', 13.0035, 77.5647, 2],
    ['Hebbal', 13.0358, 77.597, 2],
    ['Yelahanka', 13.1007, 77.5963, 1],
  ],
  Chennai: [
    ['Sholinganallur', 12.901, 80.2279, 5],
    ['Velachery', 12.9815, 80.218, 4],
    ['Guindy', 13.0067, 80.2206, 4],
    ['Adyar', 13.0012, 80.2565, 3],
    ['T. Nagar', 13.0418, 80.2341, 3],
    ['Anna Nagar', 13.085, 80.2101, 3],
    ['Tambaram', 12.9249, 80.1, 2],
    ['Mylapore', 13.0368, 80.2676, 2],
  ],
  Hyderabad: [
    ['Gachibowli', 17.4401, 78.3489, 5],
    ['Madhapur', 17.4486, 78.3908, 5],
    ['HITEC City', 17.4435, 78.3772, 4],
    ['Kukatpally', 17.4948, 78.3996, 4],
    ['Ameerpet', 17.4375, 78.4483, 4],
    ['Banjara Hills', 17.4156, 78.4347, 2],
    ['Secunderabad', 17.4399, 78.4983, 2],
    ['Begumpet', 17.4442, 78.467, 2],
  ],
  Pune: [
    ['Hinjewadi', 18.5913, 73.7389, 5],
    ['Baner', 18.559, 73.7868, 4],
    ['Kothrud', 18.5074, 73.8077, 4],
    ['Wakad', 18.5974, 73.7602, 4],
    ['Kharadi', 18.5515, 73.9348, 4],
    ['Viman Nagar', 18.5679, 73.9143, 3],
    ['Shivajinagar', 18.5308, 73.8474, 3],
    ['Hadapsar', 18.5089, 73.9259, 3],
  ],
  Mumbai: [
    ['Andheri', 19.1197, 72.8468, 5],
    ['Powai', 19.1176, 72.906, 4],
    ['Goregaon', 19.1663, 72.8526, 4],
    ['Bandra', 19.0596, 72.8295, 3],
    ['Dadar', 19.0178, 72.8478, 3],
    ['Thane', 19.2183, 72.9781, 3],
    ['Borivali', 19.2307, 72.8567, 3],
    ['Vashi', 19.0771, 72.9986, 2],
  ],
  Delhi: [
    ['Laxmi Nagar', 28.6304, 77.2773, 4],
    ['Hauz Khas', 28.5494, 77.2001, 4],
    ['Saket', 28.5245, 77.2066, 3],
    ['Dwarka', 28.5921, 77.046, 3],
    ['Lajpat Nagar', 28.5677, 77.2433, 3],
    ['Karol Bagh', 28.6519, 77.1909, 2],
    ['Rohini', 28.7495, 77.0565, 2],
    ['Connaught Place', 28.6315, 77.2167, 2],
  ],
  Kochi: [
    ['Kakkanad', 10.0159, 76.3419, 4],
    ['Edappally', 10.0261, 76.3084, 3],
    ['Kaloor', 9.9997, 76.3019, 3],
    ['Palarivattom', 10.0072, 76.3064, 3],
    ['Fort Kochi', 9.9658, 76.2421, 2],
    ['Vyttila', 9.9672, 76.3198, 2],
    ['Marine Drive', 9.9816, 76.275, 2],
    ['Aluva', 10.1076, 76.3516, 1],
  ],
}

// A typical monthly rent in each city, used to make the sample rents look believable
const baseRent = {
  Bengaluru: 15000,
  Chennai: 13000,
  Hyderabad: 14000,
  Pune: 13500,
  Mumbai: 28000,
  Delhi: 18000,
  Kochi: 11000,
}

// Turns a text into the same number every time, so the sample data never changes between loads
function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seededRandom(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Returns [{ area, lat, lng, demand, listings, avgRent }, ...] for one city.
//  demand   = a 0 to 100 index (SAMPLE)
//  listings = number of available listings (SAMPLE)
//  avgRent  = average monthly rent in rupees (SAMPLE)
export function getAreaStats(city) {
  const rows = areaList[city] ?? []
  return rows.map(([area, lat, lng, busyness]) => {
    const random = seededRandom(hash(`${city}-${area}`))
    const demand = Math.min(99, Math.round(busyness * 17 + random() * 14 + 4))
    const listings = Math.round(busyness * 3 + random() * 7) + 2
    const rent = baseRent[city] * (0.75 + busyness * 0.1 + random() * 0.1)
    return { area, lat, lng, demand, listings, avgRent: Math.round(rent / 500) * 500 }
  })
}