// ========================================
// CouchMe — Mock Data
// ========================================

// --- USERS ---
// Every user is both a guest and a host.
// Each user has separate guest and host ratings (out of 5).
// Each user can refer up to 5 other users.
export const users = [
  {
    id: 'user-1',
    firstName: 'Han',
    lastName: 'Zhang',
    email: 'han.zhang@utoronto.ca',
    university: 'University of Toronto',
    profilePicture: '',
    bio: 'CS student who loves hackathons and exploring new cities. I enjoy cooking and sharing meals with my guests. Always happy to show visitors around campus!',
    gender: 'Female',
    dateOfBirth: '2000-03-15',
    languages: ['English', 'Mandarin', 'French'],
    phoneNumber: '+1-416-555-0101',
    guestRating: 4.8,
    guestReviewCount: 12,
    hostRating: 4.9,
    hostReviewCount: 18,
    verified: { email: true, university: true, phone: true },
    referralCode: 'HAN2024',
    referredBy: null,
    referredUsers: ['user-2', 'user-3'],
    joinedDate: '2023-09-01',
    lastActive: '2026-07-10',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 7, languages: ['English'] },
      host: { genderPreference: 'Any', ageRange: [18, 40], minRating: 3.5, languages: ['English'] }
    }
  },
  {
    id: 'user-2',
    firstName: 'Arshvir',
    lastName: 'Bhandal',
    email: 'arshvir.b@ubc.ca',
    university: 'University of British Columbia',
    profilePicture: '',
    bio: 'Mechanical engineering student and amateur photographer. I have a cozy spare room with a great view of the mountains. Love meeting people from different backgrounds.',
    gender: 'Male',
    dateOfBirth: '1999-07-22',
    languages: ['English', 'Spanish'],
    phoneNumber: '+1-604-555-0202',
    guestRating: 4.5,
    guestReviewCount: 8,
    hostRating: 4.7,
    hostReviewCount: 14,
    verified: { email: true, university: true, phone: true },
    referralCode: 'ARSH2024',
    referredBy: 'user-1',
    referredUsers: ['user-4'],
    joinedDate: '2023-11-15',
    lastActive: '2026-07-10',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 30], maxStayDays: 5, languages: ['English', 'Spanish'] },
      host: { genderPreference: 'Any', ageRange: [18, 35], minRating: 4.0, languages: ['English'] }
    }
  },
  {
    id: 'user-3',
    firstName: 'Irwin',
    lastName: 'Wang',
    email: 'irwin.wang@mcgill.ca',
    university: 'McGill University',
    profilePicture: '',
    bio: 'Business student and yoga enthusiast. My apartment is close to downtown Montreal. I love hosting international students and sharing local food recommendations!',
    gender: 'Male',
    dateOfBirth: '2001-01-10',
    languages: ['English', 'Hindi', 'French'],
    phoneNumber: '+1-514-555-0303',
    guestRating: 4.9,
    guestReviewCount: 6,
    hostRating: 4.6,
    hostReviewCount: 10,
    verified: { email: true, university: true, phone: true },
    referralCode: 'IRWIN024',
    referredBy: 'user-1',
    referredUsers: [],
    joinedDate: '2024-01-20',
    lastActive: '2026-07-10',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 30], maxStayDays: 10, languages: ['English', 'French'] },
      host: { genderPreference: 'Any', ageRange: [18, 30], minRating: 4.0, languages: ['English', 'French'] }
    }
  },
  {
    id: 'user-4',
    firstName: 'Rex',
    lastName: 'Li',
    email: 'rex.li@uwaterloo.ca',
    university: 'University of Waterloo',
    profilePicture: '',
    bio: 'Software engineering co-op student. Frequent hackathon traveler. I keep my space clean and organized. Happy to share my workspace with fellow tech enthusiasts.',
    gender: 'Male',
    dateOfBirth: '2000-11-05',
    languages: ['English'],
    phoneNumber: '+1-519-555-0404',
    guestRating: 4.2,
    guestReviewCount: 15,
    hostRating: 4.4,
    hostReviewCount: 7,
    verified: { email: true, university: true, phone: false },
    referralCode: 'REX20024',
    referredBy: 'user-2',
    referredUsers: [],
    joinedDate: '2024-02-14',
    lastActive: '2026-07-10',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 28], maxStayDays: 3, languages: ['English'] },
      host: { genderPreference: 'Male', ageRange: [18, 30], minRating: 3.0, languages: ['English'] }
    }
  }
];

// --- LISTINGS ---
export const listings = [
  {
    id: 'listing-1',
    hostId: 'user-1',
    title: 'Cozy Room Near UofT Campus',
    description: 'A warm and welcoming private room just a 5-minute walk from the University of Toronto campus. The room features a comfortable queen-sized bed, a study desk, and plenty of natural light. You\'ll have access to the shared kitchen and living room. Perfect for hackathon visitors or students looking for a short stay!',
    rules: ['No smoking', 'Quiet hours after 10 PM', 'Clean up after yourself', 'No pets'],
    amenities: ['WiFi', 'Kitchen access', 'Laundry', 'Study desk', 'Heating', 'Air conditioning'],
    tags: ['Host Attending Hackathon', 'Host Attending Internship'],
    images: [],
    location: { city: 'Toronto', province: 'Ontario', country: 'Canada', lat: 43.6629, lng: -79.3957, privacyRadius: 500 },
    availability: [
      { start: '2024-12-01', end: '2024-12-20' },
      { start: '2025-01-05', end: '2025-01-31' },
      { start: '2025-03-01', end: '2025-04-15' }
    ],
    rating: 4.9,
    reviewCount: 18,
    maxGuests: 1,
    createdAt: '2023-10-15'
  },
  {
    id: 'listing-2',
    hostId: 'user-2',
    title: 'Mountain View Studio in Vancouver',
    description: 'Wake up to stunning mountain views in this bright studio apartment near UBC. The space includes a fold-out sofa bed, mini kitchenette, and a balcony. Located close to hiking trails and public transit. Great for nature lovers visiting Vancouver!',
    rules: ['No smoking indoors', 'Remove shoes at entrance', 'No parties'],
    amenities: ['WiFi', 'Kitchenette', 'Balcony', 'Mountain view', 'Bike storage', 'Heating'],
    tags: ['Host Attending Exchange'],
    images: [],
    location: { city: 'Vancouver', province: 'British Columbia', country: 'Canada', lat: 49.2606, lng: -123.2460, privacyRadius: 800 },
    availability: [
      { start: '2024-12-05', end: '2025-01-15' },
      { start: '2025-02-01', end: '2025-03-31' }
    ],
    rating: 4.7,
    reviewCount: 14,
    maxGuests: 1,
    createdAt: '2023-12-01'
  },
  {
    id: 'listing-3',
    hostId: 'user-3',
    title: 'Charming Flat in Downtown Montreal',
    description: 'Stay in the heart of Montreal! This cozy apartment is walking distance from McGill University and all the best restaurants, cafés, and nightlife. The guest room has a double bed and a small reading nook. Breakfast ingredients always provided!',
    rules: ['No smoking', 'Respect quiet hours', 'No overnight visitors'],
    amenities: ['WiFi', 'Full kitchen', 'Breakfast provided', 'Washer/dryer', 'Central heating'],
    tags: ['Host Attending Internship', 'Host Attending Exchange'],
    images: [],
    location: { city: 'Montreal', province: 'Quebec', country: 'Canada', lat: 45.5048, lng: -73.5772, privacyRadius: 400 },
    availability: [
      { start: '2024-12-10', end: '2024-12-28' },
      { start: '2025-01-10', end: '2025-02-28' }
    ],
    rating: 4.6,
    reviewCount: 10,
    maxGuests: 1,
    createdAt: '2024-02-10'
  },
  {
    id: 'listing-4',
    hostId: 'user-4',
    title: 'Tech-Friendly Loft Near Waterloo',
    description: 'The perfect crash pad for hackathon visitors! Fast internet, dual monitors available, and a standing desk. Close to the Waterloo tech district and campus. The loft is modern and minimalist with a comfy futon.',
    rules: ['No smoking', 'Keep workspace tidy', 'No loud music after 11 PM'],
    amenities: ['Gigabit WiFi', 'Standing desk', 'Dual monitors', 'Coffee machine', 'Gaming setup'],
    tags: ['Host Attending Hackathon'],
    images: [],
    location: { city: 'Waterloo', province: 'Ontario', country: 'Canada', lat: 43.4723, lng: -80.5449, privacyRadius: 600 },
    availability: [
      { start: '2024-12-01', end: '2025-04-30' }
    ],
    rating: 4.4,
    reviewCount: 7,
    maxGuests: 1,
    createdAt: '2024-03-15'
  },
  {
    id: 'listing-9',
    hostId: 'user-1',
    title: 'Sunny Studio Near Kensington Market',
    description: 'A bright, sunny studio in Toronto\'s vibrant Kensington Market neighborhood. Walk to incredible food, vintage shops, and street art. The studio has a murphy bed, small kitchen, and lots of character. Perfect for adventurous travelers!',
    rules: ['No smoking', 'No pets', 'Respect neighbors', 'Return keys when leaving'],
    amenities: ['WiFi', 'Full kitchen', 'Murphy bed', 'Washer', 'Air conditioning'],
    tags: ['Host Attending Internship'],
    images: [],
    location: { city: 'Toronto', province: 'Ontario', country: 'Canada', lat: 43.6547, lng: -79.4005, privacyRadius: 400 },
    availability: [
      { start: '2025-01-01', end: '2025-03-31' }
    ],
    rating: 4.7,
    reviewCount: 8,
    maxGuests: 1,
    createdAt: '2024-01-20'
  },
  {
    id: 'listing-11',
    hostId: 'user-3',
    title: 'Artist Loft in Plateau Mont-Royal',
    description: 'An eclectic loft in one of Montreal\'s most artistic neighborhoods. Exposed brick walls, colorful artwork, and a fold-out couch. Steps from cafés, galleries, and the beautiful Parc La Fontaine. Great for creative souls!',
    rules: ['Respect the art', 'No smoking', 'No parties', 'Clean up common areas'],
    amenities: ['WiFi', 'Art supplies', 'Record player', 'Kitchen', 'Near metro'],
    tags: ['Host Attending Exchange'],
    images: [],
    location: { city: 'Montreal', province: 'Quebec', country: 'Canada', lat: 45.5254, lng: -73.5708, privacyRadius: 350 },
    availability: [
      { start: '2025-01-15', end: '2025-04-30' }
    ],
    rating: 4.6,
    reviewCount: 5,
    maxGuests: 1,
    createdAt: '2024-06-15'
  }
];

// --- REVIEWS ---
export const reviews = [
  // Guest reviews of hosts/listings
  { id: 'rev-1', listingId: 'listing-1', reviewerId: 'user-2', revieweeId: 'user-1', type: 'guest-to-host', rating: 5, text: 'Han was an incredible host! His place was spotless and he even cooked us a welcome dinner. The location is perfect for getting around campus. Would absolutely stay again!', createdAt: '2024-06-15' },
  { id: 'rev-2', listingId: 'listing-1', reviewerId: 'user-4', revieweeId: 'user-1', type: 'guest-to-host', rating: 5, text: 'Perfect hackathon crash pad. Han was super understanding of my weird hours and the WiFi was blazing fast. 10/10.', createdAt: '2024-08-20' },
  { id: 'rev-3', listingId: 'listing-2', reviewerId: 'user-1', revieweeId: 'user-2', type: 'guest-to-host', rating: 4, text: 'Great views and a comfortable space. Arshvir was friendly and gave us restaurant recommendations. Only minus was the kitchen was a bit small.', createdAt: '2024-07-10' },
  { id: 'rev-5', listingId: 'listing-4', reviewerId: 'user-2', revieweeId: 'user-4', type: 'guest-to-host', rating: 4, text: 'Rex\'s place is a techie\'s dream. Dual monitors, fast internet, and a great workspace. The futon was decent. Good for short stays.', createdAt: '2024-10-05' },

  // Host reviews of guests
  { id: 'rev-9', reviewerId: 'user-1', revieweeId: 'user-2', type: 'host-to-guest', rating: 5, text: 'Arshvir was the ideal guest. Clean, respectful, and great conversation. Left the room in better shape than he found it!', createdAt: '2024-06-18' },
  { id: 'rev-10', reviewerId: 'user-1', revieweeId: 'user-4', type: 'host-to-guest', rating: 4, text: 'Rex was a good guest overall. A bit nocturnal due to the hackathon but always cleaned up after himself. Would host again.', createdAt: '2024-08-23' },
  { id: 'rev-11', reviewerId: 'user-2', revieweeId: 'user-1', type: 'host-to-guest', rating: 5, text: 'Han is wonderful! He brought a small gift and was incredibly tidy. Super easy to communicate with. Welcome back anytime!', createdAt: '2024-07-13' }
];

// --- BOOKINGS ---
export const bookings = [
  { id: 'booking-1', listingId: 'listing-1', guestId: 'user-2', hostId: 'user-1', status: 'completed', checkIn: '2024-06-10', checkOut: '2024-06-15', message: 'Hi Han! I\'m visiting Toronto for a hackathon. Would love to stay at your place!', createdAt: '2024-05-28', preferenceMatch: 92 },
  { id: 'booking-2', listingId: 'listing-1', guestId: 'user-4', hostId: 'user-1', status: 'completed', checkIn: '2024-08-15', checkOut: '2024-08-20', message: 'Hey! Fellow tech student here. Your place looks perfect for my hackathon trip.', createdAt: '2024-08-01', preferenceMatch: 85 },
  { id: 'booking-3', listingId: 'listing-2', guestId: 'user-1', hostId: 'user-2', status: 'completed', checkIn: '2024-07-05', checkOut: '2024-07-10', message: 'Love the mountain views! Would be great to explore Vancouver.', createdAt: '2024-06-20', preferenceMatch: 95 }
];

// Enrich users dynamically with social and privacy fields
users.forEach(u => {
  u.profilePicture = ''; // Wipe out remote picture to fall back to clean initials!
  u.instagram = u.instagram || `${u.firstName.toLowerCase()}_travels`;
  u.facebook = u.facebook || `${u.firstName.toLowerCase()}.${u.lastName.toLowerCase()}`;
  u.linkedin = u.linkedin || `${u.firstName.toLowerCase()}-${u.lastName.toLowerCase()}`;
  u.whatsapp = u.whatsapp || `+1-555-00${u.id.split('-')[1]}`;
  u.privacy = u.privacy || {
    showInstagram: true,
    showFacebook: false,
    showLinkedin: true,
    showWhatsapp: true,
    showPhone: u.id === 'user-1', // show phone for current user only by default
    showEmail: true,
  };
});

// Enrich listings dynamically with blank inline SVG placeholders
listings.forEach(l => {
  l.images = ['data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="%23E2E8F0"/><path d="M400 220 L250 350 H320 V430 H480 V350 H550 Z" fill="%2394A3B8"/></svg>'];
});

// --- HELPER FUNCTIONS ---
export const getUserById = (id) => users.find(u => u.id === id);
export const getListingById = (id) => listings.find(l => l.id === id);
export const getListingsByHost = (hostId) => listings.filter(l => l.hostId === hostId);
export const getReviewsForUser = (userId) => reviews.filter(r => r.revieweeId === userId);
export const getReviewsByUser = (userId) => reviews.filter(r => r.reviewerId === userId);
export const getReviewsForListing = (listingId) => reviews.filter(r => r.listingId === listingId);
export const getBookingsForGuest = (guestId) => bookings.filter(b => b.guestId === guestId);
export const getBookingsForHost = (hostId) => bookings.filter(b => b.hostId === hostId);
export const getReferredUsers = (userId) => {
  const user = getUserById(userId);
  return user ? user.referredUsers.map(id => getUserById(id)).filter(Boolean) : [];
};
export const getReferrer = (userId) => {
  const user = getUserById(userId);
  return user?.referredBy ? getUserById(user.referredBy) : null;
};

// Current logged-in user (simulated)
export const CURRENT_USER_ID = 'user-1';
export const getCurrentUser = () => getUserById(CURRENT_USER_ID);
