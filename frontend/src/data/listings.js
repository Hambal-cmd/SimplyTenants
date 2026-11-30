// Dummy data for now. Later this will come from your backend (GET /api/properties),
// so keep the field names close to your Mongoose model in backend/src/models/property.js.
//
// RULES when adding a listing (copy-pasting an entry is fine if you follow these):
//  1. "id" must be UNIQUE. Two listings with the same id break the detail page.
//  2. "city" must match a city name in data/cities.js exactly (same spelling and capital letters).
//  3. Every entry is one { ... } block followed by a comma. Check the commas.
//
// Photos go in frontend/public/listings/. Several listings can share one photo file for now.
// The phone numbers are made-up placeholders.
export const listings = [
  // ---------- Bengaluru ----------
  {
    id: 1,
    title: 'Sunrise PG for students',
    type: 'PG',
    suitableFor: 'Men only',
    rent: 8500,
    deposit: 25000,
    locality: 'Basavanagudi',
    city: 'Bengaluru',
    images: ['/listings/basavanagudi-pg.jpg'],
    amenities: ['Wi-Fi', 'Meals included', 'Laundry'],
    description:
      'A quiet PG in the Basavanagudi college area with two meals a day and a study table in every room. The house has a common room, filtered drinking water, and a caretaker on the premises.',
    rating: 4.7,
    verified: true,
    ownerName: 'Ramesh K',
    phone: '9000000001',
  },
  {
    id: 2,
    title: '2BHK flat near 4th Block',
    type: 'Flat',
    suitableFor: 'Anyone',
    rent: 24000,
    deposit: 150000,
    locality: 'Jayanagar',
    city: 'Bengaluru',
    images: ['/listings/jayanagar-flat.jpg'],
    amenities: ['Parking', 'Power backup', 'Balcony'],
    description:
      'A spacious 2BHK in a quiet lane close to the 4th Block market. Two bedrooms with attached bathrooms, covered parking for one car, and a balcony facing the street. Works for a family or two people sharing.',
    rating: 4.9,
    verified: true,
    ownerName: 'Meena S',
    phone: '9000000002',
  },
  {
    id: 3,
    title: 'Single room in a shared flat',
    type: 'Room',
    suitableFor: 'Anyone',
    rent: 11000,
    deposit: 33000,
    locality: 'Koramangala',
    city: 'Bengaluru',
    images: ['/listings/koramangala-room.jpg'],
    amenities: ['Wi-Fi', 'Furnished', 'Gym access'],
    description:
      'A furnished single room in a shared 3BHK with two working professionals. The kitchen and living area are shared, high-speed Wi-Fi is included in the rent, and the building has a gym.',
    rating: 4.5,
    verified: false,
    ownerName: 'Arjun P',
    phone: '9000000003',
  },

  // ---------- Chennai ----------
  {
    id: 4,
    title: 'Furnished PG for women near the beach road',
    type: 'PG',
    suitableFor: 'Women only',
    rent: 9500,
    deposit: 28000,
    locality: 'Adyar',
    city: 'Chennai',
    images: ['/listings/basavanagudi-pg.jpg'],
    amenities: ['Wi-Fi', 'Meals included', 'Security'],
    description:
      'A well-kept PG for women in Adyar with shared and single rooms, home-style meals, and a security guard at the gate. Close to bus routes and the IT corridor.',
    rating: 4.6,
    verified: true,
    ownerName: 'Lakshmi R',
    phone: '9000000004',
  },
  {
    id: 5,
    title: '1BHK flat in a quiet lane',
    type: 'Flat',
    suitableFor: 'Anyone',
    rent: 18000,
    deposit: 90000,
    locality: 'T. Nagar',
    city: 'Chennai',
    images: ['/listings/jayanagar-flat.jpg'],
    amenities: ['Power backup', 'Furnished', 'Air conditioning'],
    description:
      'A compact, fully furnished 1BHK a few minutes from the T. Nagar market. Air conditioning in the bedroom, a modular kitchen, and 24-hour power backup.',
    rating: 4.8,
    verified: true,
    ownerName: 'Karthik M',
    phone: '9000000005',
  },

  // ---------- Hyderabad ----------
  {
    id: 6,
    title: 'Co-living room near the tech park',
    type: 'Room',
    suitableFor: 'Anyone',
    rent: 10500,
    deposit: 30000,
    locality: 'Gachibowli',
    city: 'Hyderabad',
    images: ['/listings/koramangala-room.jpg'],
    amenities: ['Wi-Fi', 'Furnished', 'Laundry'],
    description:
      'A furnished room in a co-living flat for working professionals. Shared kitchen and lounge, weekly cleaning, and a short commute to the Gachibowli tech park.',
    rating: 4.4,
    verified: false,
    ownerName: 'Sana A',
    phone: '9000000006',
  },
  {
    id: 7,
    title: '2BHK flat with covered parking',
    type: 'Flat',
    suitableFor: 'Anyone',
    rent: 26000,
    deposit: 130000,
    locality: 'Madhapur',
    city: 'Hyderabad',
    images: ['/listings/jayanagar-flat.jpg'],
    amenities: ['Parking', 'Power backup', 'Gym access', 'Security'],
    description:
      'A bright 2BHK in a gated community with a gym, covered parking, and round-the-clock security. Walking distance to cafes and the metro.',
    rating: 4.7,
    verified: true,
    ownerName: 'Venkat R',
    phone: '9000000007',
  },

  // ---------- Pune ----------
  {
    id: 8,
    title: 'Student PG with meals included',
    type: 'PG',
    suitableFor: 'Men only',
    rent: 7800,
    deposit: 20000,
    locality: 'Kothrud',
    city: 'Pune',
    images: ['/listings/basavanagudi-pg.jpg'],
    amenities: ['Wi-Fi', 'Meals included', 'Laundry'],
    description:
      'A student-friendly PG in Kothrud with a study room, three meals a day, and weekly laundry. Close to colleges and PMPML bus stops.',
    rating: 4.5,
    verified: true,
    ownerName: 'Sandeep J',
    phone: '9000000008',
  },
  {
    id: 9,
    title: 'Independent house with a small garden',
    type: 'Independent house',
    suitableFor: 'Anyone',
    rent: 32000,
    deposit: 200000,
    locality: 'Baner',
    city: 'Pune',
    images: ['/listings/jayanagar-flat.jpeg'],
    amenities: ['Parking', 'Power backup', 'Balcony'],
    description:
      'A 3-bedroom independent house in Baner with a small garden, parking for two cars, and a quiet street. Suitable for a family.',
    rating: 4.8,
    verified: true,
    ownerName: 'Nisha D',
    phone: '9000000009',
  },

  // ---------- Mumbai ----------
  {
    id: 10,
    title: 'Bunglow',
    type: 'Independent house',
    suitableFor: 'Couples',
    rent: 100000,
    deposit: 10000000,
    locality: 'Bandra',
    city: 'Mumbai',
    images: ['/listings/Bandra-bunglow.jpg'],
    amenities: ['Parking', 'Power backup', 'Balcony','Swimming Pool'],
    description:
      'Gareeb ppl dont apply. :>',
    rating: 5,
    verified: true,
    ownerName: 'Harshit D',
    phone: '8004460789',
  }
]