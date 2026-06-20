// ========================================
// CouchMe — Mock Data
// ========================================

// --- USERS ---
// Every user is both a guest and a host.
// Each user has separate guest and host ratings (out of 5).
// Each user can refer up to 5 other users.
export const users = [
  {
    id: '6a338d5e42ff6cbc9c8afcdf',
    firstName: 'Jeff',
    lastName: 'Joe',
    email: 'jeff@ubc.ca',
    university: 'University of British Columbia',
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
    bio: 'My name is Jeff',
    gender: 'Male',
    dateOfBirth: '2000-04-20',
    languages: ['English', 'French'],
    phoneNumber: '+1-555-666-7777',
    guestRating: 3.1,
    guestReviewCount: 2,
    hostRating: 3,
    hostReviewCount: 7,
    verified: { email: true, university: true, phone: true },
    referralCode: '1234567890',
    referredBy: null,
    referredUsers: ['6a3494109330861858e00f09'],
    joinedDate: '2025-02-11',
    lastActive: '2026-06-19',
    // preferences: {
    //   guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 7, languages: ['English'] },
    //   host: { genderPreference: 'Any', ageRange: [18, 40], minRating: 3.5, languages: ['English'], importance: { gender: 'preferred', age: 'preferred', rating: 'required', language: 'preferred' } }
    // }
  },
  {
    id: '6a3494109330861858e00f09',
    firstName: 'Amy',
    lastName: 'Rose',
    email: 'amy@sfu.ca',
    university: 'Simon Fraser University',
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
    bio: 'My name is Amy',
    gender: 'Female',
    dateOfBirth: '1999-04-20',
    languages: ['English'],
    phoneNumber: '+1-555-666-8888',
    guestRating: 4.3,
    guestReviewCount: 6,
    hostRating: 3,
    hostReviewCount: 7,
    verified: { email: true, university: true, phone: true },
    referralCode: '0987654321',
    referredBy: null,
    referredUsers: ['6a338d5e42ff6cbc9c8afcdf'],
    joinedDate: '2025-02-08',
    lastActive: '2026-06-19',
    // preferences: {
    //   guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 7, languages: ['English'] },
    //   host: { genderPreference: 'Any', ageRange: [18, 40], minRating: 3.5, languages: ['English'], importance: { gender: 'preferred', age: 'preferred', rating: 'required', language: 'preferred' } }
    // }
  },
  {
    id: '6a3498b79330861858e00f0f',
    firstName: 'Peter',
    lastName: 'Griffin',
    email: 'peter@mcgill.ca',
    university: 'McGill University',
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
    bio: 'My name is Peter',
    gender: 'Male',
    dateOfBirth: '1995-04-20',
    languages: ['French'],
    phoneNumber: '+1-555-666-9999',
    guestRating: 3.1,
    guestReviewCount: 7,
    hostRating: 4,
    hostReviewCount: 2,
    verified: { email: true, university: true, phone: true },
    referralCode: '5647382910',
    referredBy: null,
    referredUsers: [],
    joinedDate: '2025-02-08',
    lastActive: '2026-06-19',
    // preferences: {
    //   guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 7, languages: ['English'] },
    //   host: { genderPreference: 'Any', ageRange: [18, 40], minRating: 3.5, languages: ['English'], importance: { gender: 'preferred', age: 'preferred', rating: 'required', language: 'preferred' } }
    // }
  },
  {
    id: 'user-1',
    firstName: 'Han',
    lastName: 'Zhang',
    email: 'han.zhang@utoronto.ca',
    university: 'University of Toronto',
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face',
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
    lastActive: '2024-11-28',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 7, languages: ['English'] },
      host: { genderPreference: 'Any', ageRange: [18, 40], minRating: 3.5, languages: ['English'], importance: { gender: 'preferred', age: 'preferred', rating: 'required', language: 'preferred' } }
    }
  },
  {
    id: 'user-2',
    firstName: 'Arshvir',
    lastName: 'Bhandal',
    email: 'arshvir.b@ubc.ca',
    university: 'University of British Columbia',
    profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face',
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
    referredUsers: ['user-4', 'user-5'],
    joinedDate: '2023-11-15',
    lastActive: '2024-11-27',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 30], maxStayDays: 5, languages: ['English', 'Spanish'] },
      host: { genderPreference: 'Any', ageRange: [18, 35], minRating: 4.0, languages: ['English'], importance: { gender: 'preferred', age: 'flexible', rating: 'required', language: 'required' } }
    }
  },
  {
    id: 'user-3',
    firstName: 'Irwin',
    lastName: 'Wang',
    email: 'irwin.wang@mcgill.ca',
    university: 'McGill University',
    profilePicture: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop&crop=face',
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
    referredUsers: ['user-6'],
    joinedDate: '2024-01-20',
    lastActive: '2024-11-28',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 30], maxStayDays: 10, languages: ['English', 'French'] },
      host: { genderPreference: 'Any', ageRange: [18, 30], minRating: 4.0, languages: ['English', 'French'], importance: { gender: 'preferred', age: 'preferred', rating: 'required', language: 'preferred' } }
    }
  },
  {
    id: 'user-4',
    firstName: 'Rex',
    lastName: 'Li',
    email: 'rex.li@uwaterloo.ca',
    university: 'University of Waterloo',
    profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face',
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
    referredUsers: ['user-7'],
    joinedDate: '2024-02-14',
    lastActive: '2024-11-26',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 28], maxStayDays: 3, languages: ['English'] },
      host: { genderPreference: 'Male', ageRange: [18, 30], minRating: 3.0, languages: ['English'], importance: { gender: 'preferred', age: 'flexible', rating: 'preferred', language: 'required' } }
    }
  },
  {
    id: 'user-5',
    firstName: 'Eric',
    lastName: 'Li',
    email: 'eric.li@ualberta.ca',
    university: 'University of Alberta',
    profilePicture: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=face',
    bio: 'Exchange student from Japan studying Environmental Science. I love nature, hiking, and sustainable living. My place is small but cozy with lots of plants!',
    gender: 'Male',
    dateOfBirth: '2001-06-18',
    languages: ['English', 'Japanese'],
    phoneNumber: '+1-780-555-0505',
    guestRating: 4.7,
    guestReviewCount: 4,
    hostRating: 4.8,
    hostReviewCount: 9,
    verified: { email: true, university: true, phone: true },
    referralCode: 'ERIC2024',
    referredBy: 'user-2',
    referredUsers: [],
    joinedDate: '2024-03-01',
    lastActive: '2024-11-28',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 14, languages: ['English', 'Japanese'] },
      host: { genderPreference: 'Any', ageRange: [18, 35], minRating: 4.0, languages: ['English'], importance: { gender: 'flexible', age: 'preferred', rating: 'required', language: 'preferred' } }
    }
  },
  {
    id: 'user-6',
    firstName: 'Diego',
    lastName: 'Rivera',
    email: 'diego.rivera@nyu.edu',
    university: 'New York University',
    profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face',
    bio: 'Film studies student and aspiring director. My apartment has an amazing home theater setup. Love hosting movie nights with guests!',
    gender: 'Male',
    dateOfBirth: '1999-12-30',
    languages: ['English', 'Spanish', 'Portuguese'],
    phoneNumber: '+1-416-555-0606',
    guestRating: 3.9,
    guestReviewCount: 5,
    hostRating: 4.3,
    hostReviewCount: 11,
    verified: { email: true, university: true, phone: true },
    referralCode: 'DIEGO024',
    referredBy: 'user-3',
    referredUsers: ['user-8'],
    joinedDate: '2024-04-10',
    lastActive: '2024-11-25',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 35], maxStayDays: 7, languages: ['English', 'Spanish'] },
      host: { genderPreference: 'Any', ageRange: [18, 40], minRating: 3.0, languages: ['English'], importance: { gender: 'flexible', age: 'flexible', rating: 'preferred', language: 'preferred' } }
    }
  },
  {
    id: 'user-7',
    firstName: 'Emma',
    lastName: 'Wilson',
    email: 'emma.wilson@harvard.edu',
    university: 'Harvard University',
    profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop&crop=face',
    bio: 'Pre-med student who enjoys running and reading. I have a private guest room with its own bathroom. Quiet neighborhood perfect for studying.',
    gender: 'Female',
    dateOfBirth: '2000-08-25',
    languages: ['English', 'German'],
    phoneNumber: '+1-613-555-0707',
    guestRating: 4.6,
    guestReviewCount: 3,
    hostRating: 4.9,
    hostReviewCount: 16,
    verified: { email: true, university: true, phone: true },
    referralCode: 'EMMA2024',
    referredBy: 'user-4',
    referredUsers: [],
    joinedDate: '2024-05-05',
    lastActive: '2024-11-28',
    preferences: {
      guest: { genderPreference: 'Female', ageRange: [18, 28], maxStayDays: 5, languages: ['English'] },
      host: { genderPreference: 'Female', ageRange: [18, 30], minRating: 4.5, languages: ['English'], importance: { gender: 'required', age: 'required', rating: 'required', language: 'required' } }
    }
  },
  {
    id: 'user-8',
    firstName: 'Liam',
    lastName: 'Park',
    email: 'liam.park@stanford.edu',
    university: 'Stanford University',
    profilePicture: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face',
    bio: 'Data science student and foodie. I know all the best cheap eats in Vancouver. My couch is always open for fellow students passing through!',
    gender: 'Male',
    dateOfBirth: '2001-04-12',
    languages: ['English', 'Korean'],
    phoneNumber: '+1-778-555-0808',
    guestRating: 2.1,
    guestReviewCount: 7,
    hostRating: 2.8,
    hostReviewCount: 4,
    verified: { email: true, university: true, phone: false },
    referralCode: 'LIAM2024',
    referredBy: 'user-6',
    referredUsers: [],
    joinedDate: '2024-06-20',
    lastActive: '2024-11-20',
    preferences: {
      guest: { genderPreference: 'Any', ageRange: [18, 30], maxStayDays: 4, languages: ['English', 'Korean'] },
      host: { genderPreference: 'Any', ageRange: [18, 35], minRating: 2.5, languages: ['English'], importance: { gender: 'flexible', age: 'flexible', rating: 'flexible', language: 'preferred' } }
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
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&h=600&fit=crop'
    ],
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
    images: [
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800&h=600&fit=crop'
    ],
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
    images: [
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=800&h=600&fit=crop'
    ],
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
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&h=600&fit=crop'
    ],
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
    id: 'listing-5',
    hostId: 'user-5',
    title: 'Plant-Filled Studio in Edmonton',
    description: 'A zen-like studio filled with over 30 plants. The space is small but incredibly peaceful. Features a comfortable single bed, a meditation corner, and a shared bathroom. Perfect for nature-loving travelers who appreciate simplicity.',
    rules: ['Please water the plants if asked', 'No smoking', 'Vegan-friendly kitchen', 'Shoes off indoors'],
    amenities: ['WiFi', 'Meditation space', 'Vegan kitchen', 'Plants everywhere', 'Yoga mat'],
    tags: ['Host Attending Exchange'],
    images: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1598928506311-c55ez633a2fd?w=800&h=600&fit=crop'
    ],
    location: { city: 'Edmonton', province: 'Alberta', country: 'Canada', lat: 53.5461, lng: -113.4937, privacyRadius: 700 },
    availability: [
      { start: '2024-12-15', end: '2025-01-31' },
      { start: '2025-03-01', end: '2025-05-31' }
    ],
    rating: 4.8,
    reviewCount: 9,
    maxGuests: 1,
    createdAt: '2024-04-01'
  },
  {
    id: 'listing-6',
    hostId: 'user-6',
    title: 'Home Theater Haven in New York City',
    description: 'Movie buffs welcome! This apartment features a dedicated home theater room with a 4K projector and surround sound. The guest sleeps on a premium sofa bed in the living room. Close to metro and great dining options near NYU campus.',
    rules: ['No spoilers!', 'Clean dishes after use', 'No smoking', 'Quiet after midnight'],
    amenities: ['WiFi', '4K Projector', 'Surround sound', 'Netflix/streaming', 'Kitchen access', 'TTC nearby'],
    tags: ['Host Attending Hackathon', 'Host Attending Internship'],
    images: [
      'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=800&h=600&fit=crop'
    ],
    location: { city: 'New York City', province: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060, privacyRadius: 1000 },
    availability: [
      { start: '2024-12-01', end: '2025-02-28' }
    ],
    rating: 4.3,
    reviewCount: 11,
    maxGuests: 1,
    createdAt: '2024-05-20'
  },
  {
    id: 'listing-7',
    hostId: 'user-7',
    title: 'Quiet Private Room near Harvard',
    description: 'A serene private room with its own bathroom in a quiet neighborhood near Harvard University. Perfect for students who need a peaceful environment to study or rest. The room has a comfortable double bed, bookshelf, and desk.',
    rules: ['No parties', 'No smoking', 'Quiet environment', 'Guests only'],
    amenities: ['WiFi', 'Private bathroom', 'Study desk', 'Bookshelf', 'Heating', 'Parking'],
    tags: ['Host Attending Internship'],
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
      'https://images.unsplash.com/photo-1560185008-b033106af5c3?w=800&h=600&fit=crop'
    ],
    location: { city: 'Cambridge', province: 'Massachusetts', country: 'USA', lat: 42.3736, lng: -71.1097, privacyRadius: 300 },
    availability: [
      { start: '2024-12-01', end: '2025-01-15' },
      { start: '2025-02-01', end: '2025-06-30' }
    ],
    rating: 4.9,
    reviewCount: 16,
    maxGuests: 1,
    createdAt: '2024-06-01'
  },
  {
    id: 'listing-8',
    hostId: 'user-8',
    title: 'Budget Couch near Stanford',
    description: 'A basic but clean couch in my living room near Stanford. Nothing fancy, but you get free WiFi and I\'ll show you the best cheap eats in the area. Good for students on a tight budget who just need a place to crash.',
    rules: ['No smoking', 'Clean up after yourself', 'Shared space — be respectful'],
    amenities: ['WiFi', 'Kitchen access', 'TV', 'Near bus stop'],
    tags: ['Host Attending Exchange'],
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800&h=600&fit=crop'
    ],
    location: { city: 'Palo Alto', province: 'California', country: 'USA', lat: 37.4419, lng: -122.1430, privacyRadius: 1200 },
    availability: [
      { start: '2024-12-01', end: '2025-12-31' }
    ],
    rating: 2.8,
    reviewCount: 4,
    maxGuests: 1,
    createdAt: '2024-07-10'
  },
  {
    id: 'listing-9',
    hostId: 'user-1',
    title: 'Sunny Studio Near Kensington Market',
    description: 'A bright, sunny studio in Toronto\'s vibrant Kensington Market neighborhood. Walk to incredible food, vintage shops, and street art. The studio has a murphy bed, small kitchen, and lots of character. Perfect for adventurous travelers!',
    rules: ['No smoking', 'No pets', 'Respect neighbors', 'Return keys when leaving'],
    amenities: ['WiFi', 'Full kitchen', 'Murphy bed', 'Washer', 'Air conditioning'],
    tags: ['Host Attending Internship'],
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop'
    ],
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
    id: 'listing-10',
    hostId: 'user-5',
    title: 'Cozy Nook Near Whyte Ave',
    description: 'A small but charming nook in my apartment near Edmonton\'s popular Whyte Avenue. The area has tons of cafés, bars, and live music venues. I provide a comfortable air mattress and fresh linens. Great for social travelers!',
    rules: ['No smoking', 'Be mindful of noise', 'No overnight visitors'],
    amenities: ['WiFi', 'Kitchen access', 'Air mattress', 'Near nightlife', 'Laundry'],
    tags: ['Host Attending Hackathon'],
    images: [
      'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&h=600&fit=crop'
    ],
    location: { city: 'Edmonton', province: 'Alberta', country: 'Canada', lat: 53.5183, lng: -113.4952, privacyRadius: 500 },
    availability: [
      { start: '2024-12-20', end: '2025-02-15' }
    ],
    rating: 4.5,
    reviewCount: 6,
    maxGuests: 1,
    createdAt: '2024-05-01'
  },
  {
    id: 'listing-11',
    hostId: 'user-3',
    title: 'Artist Loft in Plateau Mont-Royal',
    description: 'An eclectic loft in one of Montreal\'s most artistic neighborhoods. Exposed brick walls, colorful artwork, and a fold-out couch. Steps from cafés, galleries, and the beautiful Parc La Fontaine. Great for creative souls!',
    rules: ['Respect the art', 'No smoking', 'No parties', 'Clean up common areas'],
    amenities: ['WiFi', 'Art supplies', 'Record player', 'Kitchen', 'Near metro'],
    tags: ['Host Attending Exchange'],
    images: [
      'https://images.unsplash.com/photo-1560448075-bb485b067938?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&h=600&fit=crop'
    ],
    location: { city: 'Montreal', province: 'Quebec', country: 'Canada', lat: 45.5254, lng: -73.5708, privacyRadius: 350 },
    availability: [
      { start: '2025-01-15', end: '2025-04-30' }
    ],
    rating: 4.6,
    reviewCount: 5,
    maxGuests: 1,
    createdAt: '2024-06-15'
  },
  {
    id: 'listing-12',
    hostId: 'user-7',
    title: 'Lakefront Cottage Room near Boston',
    description: 'A private room in a charming lakefront cottage just outside Boston. Watch the sunrise over the water from the porch. The room has a single bed and dresser. Shared bathroom and kitchen. Ideal for a peaceful retreat!',
    rules: ['No parties', 'Respect nature', 'No smoking', 'Lock doors when leaving'],
    amenities: ['WiFi', 'Lake view', 'Porch', 'Kitchen', 'Parking', 'Firepit'],
    tags: ['Host Attending Internship', 'Host Attending Exchange'],
    images: [
      'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800&h=600&fit=crop'
    ],
    location: { city: 'Boston', province: 'Massachusetts', country: 'USA', lat: 42.3601, lng: -71.0589, privacyRadius: 600 },
    availability: [
      { start: '2025-05-01', end: '2025-09-30' }
    ],
    rating: 5.0,
    reviewCount: 3,
    maxGuests: 1,
    createdAt: '2024-08-01'
  }
];

// --- REVIEWS ---
export const reviews = [
  // Guest reviews of hosts/listings
  { id: 'rev-1', listingId: 'listing-1', reviewerId: 'user-2', revieweeId: 'user-1', type: 'guest-to-host', rating: 5, text: 'Han was an incredible host! His place was spotless and he even cooked us a welcome dinner. The location is perfect for getting around campus. Would absolutely stay again!', createdAt: '2024-06-15' },
  { id: 'rev-2', listingId: 'listing-1', reviewerId: 'user-4', revieweeId: 'user-1', type: 'guest-to-host', rating: 5, text: 'Perfect hackathon crash pad. Han was super understanding of my weird hours and the WiFi was blazing fast. 10/10.', createdAt: '2024-08-20' },
  { id: 'rev-3', listingId: 'listing-2', reviewerId: 'user-1', revieweeId: 'user-2', type: 'guest-to-host', rating: 4, text: 'Great views and a comfortable space. Arshvir was friendly and gave us restaurant recommendations. Only minus was the kitchen was a bit small.', createdAt: '2024-07-10' },
  { id: 'rev-4', listingId: 'listing-3', reviewerId: 'user-5', revieweeId: 'user-3', type: 'guest-to-host', rating: 5, text: 'Irwin is the best host! Breakfast every morning and he showed me all the hidden gems in Montreal. The apartment is beautiful and perfectly located.', createdAt: '2024-09-01' },
  { id: 'rev-5', listingId: 'listing-4', reviewerId: 'user-2', revieweeId: 'user-4', type: 'guest-to-host', rating: 4, text: 'Rex\'s place is a techie\'s dream. Dual monitors, fast internet, and a great workspace. The futon was decent. Good for short stays.', createdAt: '2024-10-05' },
  { id: 'rev-6', listingId: 'listing-7', reviewerId: 'user-3', revieweeId: 'user-7', type: 'guest-to-host', rating: 5, text: 'Emma\'s place is a sanctuary. So quiet and peaceful, with the private bathroom being a huge plus. She was respectful of my space and incredibly kind.', createdAt: '2024-09-20' },
  { id: 'rev-7', listingId: 'listing-5', reviewerId: 'user-1', revieweeId: 'user-5', type: 'guest-to-host', rating: 5, text: 'Eric\'s plant studio is like staying in a botanical garden! So peaceful and unique. He even taught me some basic meditation. Truly special experience.', createdAt: '2024-10-15' },
  { id: 'rev-8', listingId: 'listing-8', reviewerId: 'user-4', revieweeId: 'user-8', type: 'guest-to-host', rating: 2, text: 'The couch was okay but the apartment was pretty messy. Liam was nice enough but the space needs some work. Cheap eats recommendations were solid though.', createdAt: '2024-11-01' },

  // Host reviews of guests
  { id: 'rev-9', reviewerId: 'user-1', revieweeId: 'user-2', type: 'host-to-guest', rating: 5, text: 'Arshvir was the ideal guest. Clean, respectful, and great conversation. Left the room in better shape than he found it!', createdAt: '2024-06-18' },
  { id: 'rev-10', reviewerId: 'user-1', revieweeId: 'user-4', type: 'host-to-guest', rating: 4, text: 'Rex was a good guest overall. A bit nocturnal due to the hackathon but always cleaned up after himself. Would host again.', createdAt: '2024-08-23' },
  { id: 'rev-11', reviewerId: 'user-2', revieweeId: 'user-1', type: 'host-to-guest', rating: 5, text: 'Han is wonderful! He brought a small gift and was incredibly tidy. Super easy to communicate with. Welcome back anytime!', createdAt: '2024-07-13' },
  { id: 'rev-12', reviewerId: 'user-3', revieweeId: 'user-5', type: 'host-to-guest', rating: 5, text: 'Eric was a dream guest. He even helped water my plants! Very quiet and considerate. The kind of guest every host hopes for.', createdAt: '2024-09-04' },
  { id: 'rev-13', reviewerId: 'user-7', revieweeId: 'user-3', type: 'host-to-guest', rating: 5, text: 'Irwin was lovely to host. He brought homemade cookies and we had great conversations about travel. Respectful and clean.', createdAt: '2024-09-23' },
  { id: 'rev-14', reviewerId: 'user-5', revieweeId: 'user-1', type: 'host-to-guest', rating: 5, text: 'Han was an amazing guest! He respected my plant space and even meditated with me in the morning. Would love to host him again.', createdAt: '2024-10-18' },
  { id: 'rev-15', reviewerId: 'user-8', revieweeId: 'user-4', type: 'host-to-guest', rating: 3, text: 'Rex was okay. A bit loud at times and left some dishes, but otherwise no major issues. Decent guest.', createdAt: '2024-11-04' }
];

// --- BOOKINGS ---
export const bookings = [
  { id: 'booking-1', listingId: 'listing-1', guestId: 'user-2', hostId: 'user-1', status: 'completed', checkIn: '2024-06-10', checkOut: '2024-06-15', message: 'Hi Han! I\'m visiting Toronto for a hackathon. Would love to stay at your place!', createdAt: '2024-05-28', preferenceMatch: 92 },
  { id: 'booking-2', listingId: 'listing-1', guestId: 'user-4', hostId: 'user-1', status: 'completed', checkIn: '2024-08-15', checkOut: '2024-08-20', message: 'Hey! Fellow tech student here. Your place looks perfect for my hackathon trip.', createdAt: '2024-08-01', preferenceMatch: 85 },
  { id: 'booking-3', listingId: 'listing-2', guestId: 'user-1', hostId: 'user-2', status: 'completed', checkIn: '2024-07-05', checkOut: '2024-07-10', message: 'Love the mountain views! Would be great to explore Vancouver.', createdAt: '2024-06-20', preferenceMatch: 95 },
  { id: 'booking-4', listingId: 'listing-3', guestId: 'user-5', hostId: 'user-3', status: 'completed', checkIn: '2024-08-25', checkOut: '2024-09-01', message: 'I\'d love to explore Montreal! Your place looks wonderful.', createdAt: '2024-08-10', preferenceMatch: 78 },
  { id: 'booking-5', listingId: 'listing-7', guestId: 'user-3', hostId: 'user-7', status: 'approved', checkIn: '2024-12-10', checkOut: '2024-12-15', message: 'Looking for a quiet place to study for finals. Your listing seems perfect!', createdAt: '2024-11-20', preferenceMatch: 88 },
  { id: 'booking-6', listingId: 'listing-4', guestId: 'user-6', hostId: 'user-4', status: 'pending', checkIn: '2025-01-05', checkOut: '2025-01-10', message: 'Coming to Waterloo for a film project. Would love to check out your tech setup!', createdAt: '2024-11-25', preferenceMatch: 72 },
  { id: 'booking-7', listingId: 'listing-9', guestId: 'user-7', hostId: 'user-1', status: 'pending', checkIn: '2025-02-01', checkOut: '2025-02-05', message: 'I\'ve always wanted to explore Kensington Market! Would love to stay here.', createdAt: '2024-11-27', preferenceMatch: 90 },
  { id: 'booking-8', listingId: 'listing-6', guestId: 'user-5', hostId: 'user-6', status: 'denied', checkIn: '2024-12-20', checkOut: '2024-12-25', message: 'A home theater sounds amazing! Would love to visit.', createdAt: '2024-11-15', preferenceMatch: 65 }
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
export const CURRENT_USER_ID = '6a3498b79330861858e00f0f';
export const getCurrentUser = () => getUserById(CURRENT_USER_ID);
