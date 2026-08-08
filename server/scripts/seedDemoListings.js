const { ObjectId } = require("mongodb");
const crypto = require("crypto");
const { client, db } = require("../config/db");

const HOST_EMAILS = {
  jeff: "jeff@ubc.ca",
  amy: "amy@sfu.ca",
  peter: "peter@mcgill.ca",
  han: "han.zhang@utoronto.ca",
  arshvir: "arshvir.b@ubc.ca",
  rex: "rex.li@uwaterloo.ca"
};

const ADMIN_USER = {
  email: "admin@couchme.local",
  password: "admin123",
  firstName: "Admin",
  lastName: "Moderator",
  university: "CouchMe",
  role: "admin",
  isAdmin: true,
  accountType: "admin"
};

const DEMO_LISTINGS = [
  {
    frontendId: "demo-listing-ubc-quiet-room",
    hostKey: "jeff",
    title: "Quiet Room Near UBC",
    description: "A calm private room close to UBC with a desk, fast WiFi, and easy bus access to campus. The space is set up for students visiting Vancouver for short academic stays, hackathons, or interviews.",
    rules: ["No smoking", "Quiet hours after 10 PM", "Keep shared spaces clean", "No overnight visitors without asking"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Laundry", "Heating"],
    tags: ["Host Attending Hackathon", "Host Attending Internship"],
    images: [
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Vancouver",
      province: "British Columbia",
      country: "Canada",
      lat: 49.2606,
      lng: -123.2460,
      privacyRadius: 700
    },
    availability: [
      { start: "2026-09-01", end: "2026-12-18" },
      { start: "2027-01-08", end: "2027-04-20" }
    ],
    rating: 4.5,
    reviewCount: 1,
    maxGuests: 1,
    createdAt: "2026-07-01"
  },
  {
    frontendId: "demo-listing-sfu-burnaby-couch",
    hostKey: "amy",
    title: "Student Couch Near SFU Burnaby",
    description: "A comfortable couch in a bright student apartment near SFU Burnaby. Good for short stays, conference visits, and students passing through Metro Vancouver.",
    rules: ["No smoking", "Clean dishes after use", "Quiet after 11 PM", "Ask before inviting guests"],
    amenities: ["WiFi", "Kitchen access", "Transit nearby", "Heating", "Shared workspace"],
    tags: ["Host Attending Exchange", "Host Attending Internship"],
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Burnaby",
      province: "British Columbia",
      country: "Canada",
      lat: 49.2781,
      lng: -122.9199,
      privacyRadius: 800
    },
    availability: [
      { start: "2026-09-15", end: "2026-11-30" },
      { start: "2027-02-01", end: "2027-03-31" }
    ],
    rating: 4.0,
    reviewCount: 1,
    maxGuests: 1,
    createdAt: "2026-07-03"
  },
  {
    frontendId: "demo-listing-mcgill-spare-room",
    hostKey: "peter",
    title: "Spare Room Near McGill",
    description: "A simple spare room within walking distance of McGill, downtown Montreal, cafes, and the metro. Best for students who need a quiet place to sleep and study.",
    rules: ["No parties", "No smoking indoors", "Quiet hours after 10 PM", "Lock the door when leaving"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Washer/dryer", "Central heating"],
    tags: ["Host Attending Hackathon", "Host Attending Exchange"],
    images: [
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Montreal",
      province: "Quebec",
      country: "Canada",
      lat: 45.5048,
      lng: -73.5772,
      privacyRadius: 500
    },
    availability: [
      { start: "2026-10-01", end: "2026-12-22" },
      { start: "2027-01-10", end: "2027-05-01" }
    ],
    rating: 5.0,
    reviewCount: 1,
    maxGuests: 1,
    createdAt: "2026-07-05"
  },
  {
    frontendId: "demo-listing-uoft-study-room",
    hostKey: "han",
    title: "Study-Friendly Room Near UofT",
    description: "A tidy room near the University of Toronto with a full desk setup, reliable WiFi, and a quiet household. Ideal for visiting students who need a focused place to stay.",
    rules: ["No smoking", "Quiet study hours after 9 PM", "Clean shared kitchen after cooking", "No pets"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Laundry", "Air conditioning"],
    tags: ["Host Attending Internship"],
    images: [
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Toronto",
      province: "Ontario",
      country: "Canada",
      lat: 43.6629,
      lng: -79.3957,
      privacyRadius: 500
    },
    availability: [
      { start: "2026-09-05", end: "2026-12-15" },
      { start: "2027-01-15", end: "2027-04-15" }
    ],
    rating: 5.0,
    reviewCount: 1,
    maxGuests: 1,
    createdAt: "2026-07-07"
  },
  {
    frontendId: "demo-listing-calgary-campus-room",
    hostKey: "arshvir",
    title: "Campus Room Near University of Calgary",
    description: "A clean spare room near the University of Calgary with transit access, a study desk, and space for a short academic visit. Good for students attending conferences, interviews, or exchange events in Alberta.",
    rules: ["No smoking", "Quiet hours after 10 PM", "Clean shared spaces", "No parties"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Laundry", "Transit nearby"],
    tags: ["Host Attending Exchange", "Host Attending Internship"],
    images: [
      "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1560448075-bb485b067938?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Calgary",
      province: "Alberta",
      country: "Canada",
      lat: 51.0782,
      lng: -114.1351,
      privacyRadius: 750
    },
    availability: [
      { start: "2026-09-10", end: "2026-12-12" },
      { start: "2027-01-12", end: "2027-04-25" }
    ],
    rating: 4.0,
    reviewCount: 1,
    maxGuests: 1,
    createdAt: "2026-07-11"
  },
  {
    frontendId: "demo-listing-waterloo-hackathon-pad",
    hostKey: "rex",
    title: "Hackathon Crash Pad Near Waterloo",
    description: "A practical couch setup near the University of Waterloo with fast internet, workspace access, and transit nearby. Built for short tech event stays and co-op interviews.",
    rules: ["No smoking", "Keep the workspace tidy", "No loud calls after 11 PM", "Return borrowed gear before checkout"],
    amenities: ["Gigabit WiFi", "Standing desk", "Dual monitors", "Kitchen access", "Coffee machine"],
    tags: ["Host Attending Hackathon"],
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Waterloo",
      province: "Ontario",
      country: "Canada",
      lat: 43.4723,
      lng: -80.5449,
      privacyRadius: 600
    },
    availability: [
      { start: "2026-09-01", end: "2026-12-20" },
      { start: "2027-01-06", end: "2027-04-30" }
    ],
    rating: 4.0,
    reviewCount: 1,
    maxGuests: 1,
    createdAt: "2026-07-09"
  }
];

const EXISTING_LISTING_POLISH = [
  {
    frontendId: "6a3386b742ff6cbc9c8afcda",
    title: "Guest Room Near UBC",
    description: "A simple, student-friendly guest room in Vancouver with reliable WiFi, shared kitchen access, and transit nearby. This listing is useful for short academic visits, interviews, and hackathon weekends.",
    rules: ["No smoking", "Quiet hours after 10 PM", "Clean shared spaces", "Confirm guests before arrival"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Laundry", "Heating"],
    tags: ["Host Attending Hackathon"],
    images: [
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Vancouver",
      province: "British Columbia",
      country: "Canada",
      lat: 49.2606,
      lng: -123.2460,
      privacyRadius: 700
    },
    availability: [
      { start: "2026-11-14", end: "2026-11-16" },
      { start: "2027-02-10", end: "2027-03-20" }
    ],
    maxGuests: 1,
    rating: 4.7,
    reviewCount: 3
  },
  {
    frontendId: "6a349ae19330861858e00f13",
    title: "Student Suite Near SFU Surrey",
    description: "A comfortable short-stay setup near SFU Surrey with a bright desk area, transit access, and a quiet household. Good for students visiting Metro Vancouver for school events or co-op interviews.",
    rules: ["No smoking", "Quiet after 11 PM", "Clean up after cooking", "No parties"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Transit nearby", "Heating"],
    tags: ["Host Attending Internship", "Host Attending Exchange"],
    images: [
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Surrey",
      province: "British Columbia",
      country: "Canada",
      lat: 49.1875,
      lng: -122.8490,
      privacyRadius: 800
    },
    availability: [
      { start: "2026-10-10", end: "2026-10-30" },
      { start: "2027-01-20", end: "2027-04-10" }
    ],
    maxGuests: 1,
    rating: 4.0,
    reviewCount: 1
  },
  {
    frontendId: "6a349d0f9330861858e00f1b",
    title: "Downtown Montreal Study Room",
    description: "A quiet room near McGill and downtown Montreal with WiFi, a desk, and easy metro access. Designed for students who need a practical place to stay during academic travel.",
    rules: ["No smoking", "No parties", "Quiet hours after 10 PM", "Lock the door when leaving"],
    amenities: ["WiFi", "Study desk", "Kitchen access", "Washer/dryer", "Central heating"],
    tags: ["Host Attending Exchange"],
    images: [
      "https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1000&h=750&fit=crop",
      "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=1000&h=750&fit=crop"
    ],
    location: {
      city: "Montreal",
      province: "Quebec",
      country: "Canada",
      lat: 45.5048,
      lng: -73.5772,
      privacyRadius: 500
    },
    availability: [
      { start: "2026-09-30", end: "2026-10-04" },
      { start: "2027-02-01", end: "2027-04-30" }
    ],
    maxGuests: 1,
    rating: 4.5,
    reviewCount: 2
  }
];

const USER_DISPLAY_POLISH = [
  { email: "jeff@ubc.ca", firstName: "Jeff", lastName: "Joe" },
  { email: "amy@sfu.ca", firstName: "Amy", lastName: "Rose" },
  { email: "peter@mcgill.ca", firstName: "Peter", lastName: "Griffin" }
];

const DEMO_REVIEWS = [
  {
    frontendId: "demo-review-ubc-quiet-room-amy",
    listingFrontendId: "demo-listing-ubc-quiet-room",
    reviewerKey: "amy",
    rating: 4.5,
    text: "Jeff was easy to coordinate with, and the room was quiet enough to study after a long day on campus.",
    createdAt: "2026-09-24"
  },
  {
    frontendId: "demo-review-sfu-burnaby-couch-jeff",
    listingFrontendId: "demo-listing-sfu-burnaby-couch",
    reviewerKey: "jeff",
    rating: 4,
    text: "Amy's place was simple, clean, and close to transit. It worked well for a short visit to SFU.",
    createdAt: "2026-10-12"
  },
  {
    frontendId: "demo-review-mcgill-spare-room-amy",
    listingFrontendId: "demo-listing-mcgill-spare-room",
    reviewerKey: "amy",
    rating: 5,
    text: "Peter's spare room was quiet and very close to McGill. The desk setup made it easy to get work done.",
    createdAt: "2026-10-18"
  },
  {
    frontendId: "demo-review-uoft-study-room-rex",
    listingFrontendId: "demo-listing-uoft-study-room",
    reviewerKey: "rex",
    rating: 5,
    text: "Han was a thoughtful host, and the room was perfect for studying between events downtown.",
    createdAt: "2026-09-28"
  },
  {
    frontendId: "demo-review-calgary-campus-room-peter",
    listingFrontendId: "demo-listing-calgary-campus-room",
    reviewerKey: "peter",
    rating: 4,
    text: "The Calgary room was practical and close enough to transit for a short university visit.",
    createdAt: "2026-10-04"
  },
  {
    frontendId: "demo-review-waterloo-hackathon-pad-han",
    listingFrontendId: "demo-listing-waterloo-hackathon-pad",
    reviewerKey: "han",
    rating: 4,
    text: "Rex's setup was great for a hackathon weekend. Fast WiFi and the workspace were the highlights.",
    createdAt: "2026-09-26"
  }
];

function makeStableObjectId(frontendId) {
  const hex = crypto
    .createHash("md5")
    .update(`demo-listing:${frontendId}`)
    .digest("hex")
    .slice(0, 24);

  return new ObjectId(hex);
}

function makeStableReviewObjectId(frontendId) {
  const hex = crypto
    .createHash("md5")
    .update(`demo-review:${frontendId}`)
    .digest("hex")
    .slice(0, 24);

  return new ObjectId(hex);
}

function toAvailabilityDates(availability) {
  return availability.map(function(range) {
    return {
      start: new Date(`${range.start}T00:00:00.000Z`),
      end: new Date(`${range.end}T00:00:00.000Z`)
    };
  });
}

async function findHostsByEmail() {
  const emails = Object.values(HOST_EMAILS);
  const users = await db.collection("users").find({
    email: { $in: emails }
  }).toArray();

  return emails.reduce(function(hostsByEmail, email) {
    const matches = users.filter(function(user) {
      return user.email === email;
    });

    hostsByEmail[email] =
      matches.find(function(user) {
        return !user.source && !user.frontendId;
      }) || matches[0];

    return hostsByEmail;
  }, {});
}

async function seedDemoListings() {
  try {
    await client.connect();

    const hostsByEmail = await findHostsByEmail();
    const operations = [];
    const missingHosts = [];

    DEMO_LISTINGS.forEach(function(listing) {
      const hostEmail = HOST_EMAILS[listing.hostKey];
      const host = hostsByEmail[hostEmail];

      if (!host) {
        missingHosts.push(hostEmail);
        return;
      }

      const now = new Date();
      const document = {
        _id: makeStableObjectId(listing.frontendId),
        frontendId: listing.frontendId,
        source: "demoSeed",
        hostId: host._id,
        title: listing.title,
        description: listing.description,
        rules: listing.rules,
        amenities: listing.amenities,
        tags: listing.tags,
        images: listing.images,
        videos: [],
        location: listing.location,
        availability: toAvailabilityDates(listing.availability),
        maxGuests: listing.maxGuests,
        rating: listing.rating,
        reviewCount: listing.reviewCount,
        numRatings: listing.reviewCount,
        createdAt: new Date(listing.createdAt),
        updatedAt: now
      };

      operations.push({
        replaceOne: {
          filter: { frontendId: listing.frontendId },
          replacement: document,
          upsert: true
        }
      });
    });

    if (missingHosts.length > 0) {
      throw new Error("Missing seeded hosts: " + missingHosts.join(", "));
    }

    EXISTING_LISTING_POLISH.forEach(function(listing) {
      operations.push({
        updateOne: {
          filter: { frontendId: listing.frontendId },
          update: {
            $set: {
              title: listing.title,
              description: listing.description,
              rules: listing.rules,
              amenities: listing.amenities,
              tags: listing.tags,
              images: listing.images,
              videos: [],
              location: listing.location,
              availability: toAvailabilityDates(listing.availability),
              maxGuests: listing.maxGuests,
              rating: listing.rating,
              reviewCount: listing.reviewCount,
              numRatings: listing.reviewCount,
              updatedAt: new Date()
            }
          },
          upsert: false
        }
      });
    });

    if (operations.length === 0) {
      console.log("No demo listings to seed.");
      return;
    }

    const result = await db.collection("listings").bulkWrite(operations);
    const seedTime = new Date();
    const userResult = await db.collection("users").bulkWrite(
      [
        ...USER_DISPLAY_POLISH.map(function(user) {
          return {
            updateOne: {
              filter: { email: user.email },
              update: {
                $set: {
                  firstName: user.firstName,
                  lastName: user.lastName,
                  firstname: user.firstName,
                  lastname: user.lastName
                }
              },
              upsert: false
            }
          };
        }),
        {
          updateOne: {
            filter: { email: ADMIN_USER.email },
            update: {
              $set: {
                ...ADMIN_USER,
                firstname: ADMIN_USER.firstName,
                lastname: ADMIN_USER.lastName,
                languages: [],
                profilePicture: "",
                bio: "CouchMe review moderation account.",
                verified: {
                  email: true,
                  university: true,
                  phone: false
                },
                privacy: {
                  showInstagram: false,
                  showFacebook: false,
                  showLinkedin: false,
                  showWhatsapp: false,
                  showPhone: false,
                  showEmail: false
                },
                updatedAt: seedTime
              },
              $setOnInsert: {
                _id: makeStableObjectId("couchme-admin-user"),
                createdAt: seedTime,
                joinedDate: seedTime,
                joinDate: seedTime
              }
            },
            upsert: true
          }
        }
      ]
    );
    const listingHostsByFrontendId = DEMO_LISTINGS.reduce(function(map, listing) {
      const hostEmail = HOST_EMAILS[listing.hostKey];
      map[listing.frontendId] = hostsByEmail[hostEmail];
      return map;
    }, {});
    const reviewResult = await db.collection("reviews").bulkWrite(
      DEMO_REVIEWS.map(function(review) {
        const reviewerEmail = HOST_EMAILS[review.reviewerKey];
        const reviewer = hostsByEmail[reviewerEmail];
        const reviewee = listingHostsByFrontendId[review.listingFrontendId];

        return {
          replaceOne: {
            filter: { frontendId: review.frontendId },
            replacement: {
              _id: makeStableReviewObjectId(review.frontendId),
              frontendId: review.frontendId,
              source: "demoSeed",
              bookingId: null,
              listingId: makeStableObjectId(review.listingFrontendId),
              reviewerId: reviewer._id,
              revieweeId: reviewee._id,
              reviewType: "guest-to-host",
              type: "guest-to-host",
              rating: review.rating,
              text: review.text,
              createdAt: new Date(`${review.createdAt}T00:00:00.000Z`)
            },
            upsert: true
          }
        };
      })
    );

    console.log("Demo listing operations:", operations.length);
    console.log("Demo seed listings:", DEMO_LISTINGS.length);
    console.log("Existing listings polished:", EXISTING_LISTING_POLISH.length);
    console.log("Demo reviews seeded:", DEMO_REVIEWS.length);
    console.log("User/admin records updated:", userResult.modifiedCount + userResult.upsertedCount);
    console.log("Listings inserted:", result.upsertedCount);
    console.log("Listings modified:", result.modifiedCount);
    console.log("Reviews inserted:", reviewResult.upsertedCount);
    console.log("Reviews modified:", reviewResult.modifiedCount);
  } catch (error) {
    console.error("Could not seed demo listings:", error);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

seedDemoListings();
