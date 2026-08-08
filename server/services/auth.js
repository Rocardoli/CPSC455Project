const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../config/db");
const ratingService = require("./rating");

const JWT_SECRET = process.env.JWT_SECRET || "couchme_secret_key_123_temp";

// Generate a random unique referral code (8-character alphanumeric)
function generateRandomReferralCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 1. Verify university email domain via Hipolabs free API
async function verifyEmailDomain(email) {
  if (!email || !email.includes("@")) {
    return { isValid: false, message: "Invalid email address format" };
  }

  const domain = email.split("@")[1].toLowerCase();
  const parts = domain.split(".");

  try {
    // Try checking progressively shorter parent domains (e.g. students.ubc.ca -> ubc.ca)
    // as long as the remaining domain has at least 2 parts (e.g. we do not query just 'ca' or 'edu')
    for (let i = 0; i <= parts.length - 2; i++) {
      const queryDomain = parts.slice(i).join(".");
      const url = `http://universities.hipolabs.com/search?domain=${queryDomain}`;
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const universityName = data[0].name;
          return { isValid: true, university: universityName };
        }
      }
    }

    return { isValid: false, message: "Email domain is not associated with a registered university" };
  } catch (error) {
    console.error("Email domain validation failed:", error);
    // Fail-safe default fallback: check for standard .edu or .ca domain matches if API is temporarily down
    if (domain.endsWith(".edu") || domain.endsWith(".ca") || domain.includes(".edu.")) {
      // Inferred name should be from the base university domain name (e.g. students.ubc.ca -> UBC)
      const baseUniversityPart = parts[parts.length - 2] || parts[0];
      let inferredName = baseUniversityPart.toUpperCase() + " University";
      return { isValid: true, university: inferredName };
    }
    return { isValid: false, message: "Validation service error. Domain could not be verified." };
  }
}

// 2. Verify referral code exists and has been used less than 5 times
async function verifyReferralCode(code) {
  if (!code) {
    return { isValid: false, message: "Referral code is required" };
  }

  const uppercaseCode = code.toUpperCase();
  const referrer = await db.collection("users").findOne({ referralCode: uppercaseCode });

  if (!referrer) {
    return { isValid: false, message: "Invalid referral code" };
  }

  const usesCount = referrer.referralCodeUses || 0;
  if (usesCount >= 5) {
    return { isValid: false, message: "This referral code has expired (reached maximum of 5 uses)" };
  }

  return {
    isValid: true,
    referrerId: referrer._id,
    referrerName: `${referrer.firstName || ""} ${referrer.lastName || ""}`.trim(),
    university: referrer.university,
    profilePicture: referrer.profilePicture,
    guestRating: referrer.guestRating || 5.0,
    hostRating: referrer.hostRating || 5.0
  };
}

// 3. Register/Sign Up a new user
async function signUpUser(userData) {
  const {
    uid,
    email,
    password,
    firstName,
    lastName,
    referralCode,
    bio,
    gender,
    dateOfBirth,
    languages,
    profilePicture,
  } = userData;

  // Validation
  if (!email || (!password && !uid) || !firstName || !lastName || !referralCode) {
    throw new Error("Missing required signup fields");
  }

  if (!bio || !bio.trim()) {
    throw new Error("Bio is required");
  }

  if (!gender) {
    throw new Error("Gender is required");
  }

  if (!languages || !Array.isArray(languages) || languages.length === 0) {
    throw new Error("At least one language is required");
  }

  // 1. Verify email domain
  const emailCheck = await verifyEmailDomain(email);
  if (!emailCheck.isValid) {
    throw new Error(emailCheck.message);
  }

  // 2. Verify referral code
  const referralCheck = await verifyReferralCode(referralCode);
  if (!referralCheck.isValid) {
    throw new Error(referralCheck.message);
  }

  // Check if email already exists
  const existingUser = await db.collection("users").findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new Error("Email address is already registered");
  }

  // 3. Hash password (if provided)
  const hashedPassword = password ? await bcrypt.hash(password, 10) : "";

  // 4. Generate unique referral code
  let newReferralCode;
  let codeExists = true;
  while (codeExists) {
    newReferralCode = generateRandomReferralCode();
    const existingCode = await db.collection("users").findOne({ referralCode: newReferralCode });
    if (!existingCode) {
      codeExists = false;
    }
  }

  const newUserObjectId = uid || new ObjectId().toString();

  // Create user object
  const newUser = {
    _id: newUserObjectId,
    firstName,
    lastName,
    firstname: firstName,
    lastname: lastName,
    email: email.toLowerCase(),
    password: hashedPassword,
    university: emailCheck.university,
    profilePicture: profilePicture || "",
    bio: bio || "",
    gender: gender || "",
    dateOfBirth: dateOfBirth || "",
    languages: languages || [],
    phoneNumber: userData.phoneNumber || "",
    guestRating: 5.0,
    guestReviewCount: 0,
    guestRatingCount: 0,
    baseGuestRating: 5.0,
    hostRating: 5.0,
    hostReviewCount: 0,
    hostRatingCount: 0,
    baseHostRating: 5.0,
    verified: { email: true, university: true, phone: false },
    referralCode: newReferralCode,
    referralCodeUses: 0,
    referredBy: referralCheck.referrerId,
    referredUsers: [],
    joinedDate: new Date(),
    joinDate: new Date(),
    lastActive: new Date(),
    instagram: userData.instagram || `${firstName.toLowerCase()}_couch`,
    facebook: userData.facebook || `${firstName.toLowerCase()}.${lastName.toLowerCase()}`,
    linkedin: userData.linkedin || `${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
    whatsapp: userData.whatsapp || "",
    privacy: userData.privacy || {
      profileVisibility: 'public',
      showLastActive: true,
      showUniversity: true,
      locationPrecision: 1,
      showInstagram: true,
      showFacebook: false,
      showLinkedin: true,
      showWhatsapp: true,
      showPhone: false,
      showEmail: true
    },
    accountType: "both",
    preferences: {
      "host": {
        "ageRange": [
          18,
          40
        ],
        "genderPreference": "Any",
        "languages": [],
        "minRating": 1,
        "weight": {
          "gender": "required",
          "ageRange": "required",
          "minRating": "required",
          "language": "required"
        }
      },
      "guest": {
        "ageRange": [
          18,
          40
        ],
        "genderPreference": "Any",
        "languages": [],
        "minRating": 1,
        "minStayDays": 1,
        "amenities": [],
        "weight": {
          "gender": "required",
          "ageRange": "required",
          "minStay": "required",
          "language": "required",
          "minRating": "required",
          "amenities": "required"
        }
      }
    }
  };

  // Insert user
  await db.collection("users").insertOne(newUser);

  // Update referrer (increment uses, push referred user ID, recalculate chain)
  await db.collection("users").updateOne(
    { _id: referralCheck.referrerId },
    {
      $inc: { referralCodeUses: 1 },
      $push: { referredUsers: newUserObjectId }
    }
  );

  // Propagate ratings update since referrer has a new referred user (influences ratings weighted by 0.5)
  await ratingService.recalculateReferralChain(referralCheck.referrerId);

  // Generate JWT token
  const token = jwt.sign({ userId: newUserObjectId.toString() }, JWT_SECRET, { expiresIn: "7d" });

  return {
    success: true,
    token,
    user: {
      id: newUserObjectId.toString(),
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      university: newUser.university,
      referralCode: newUser.referralCode,
    }
  };
}

const MOCK_DEV_USERS = [
  { id: 'user-1', email: 'han.zhang@utoronto.ca', firstName: 'Han', lastName: 'Zhang', university: 'University of Toronto', referralCode: 'HAN2024' },
  { id: 'user-2', email: 'arshvir.b@ubc.ca', firstName: 'Arshvir', lastName: 'Bhandal', university: 'University of British Columbia', referralCode: 'ARSH2024' },
  { id: 'user-3', email: 'irwin.wang@mcgill.ca', firstName: 'Irwin', lastName: 'Wang', university: 'McGill University', referralCode: 'IRWIN024' },
  { id: 'user-4', email: 'rex.li@uwaterloo.ca', firstName: 'Rex', lastName: 'Li', university: 'University of Waterloo', referralCode: 'REX20024' },
];

// 4. Authenticate User Login
async function loginUser(email, password) {
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = null;
  try {
    user = await db.collection("users").findOne({ email: cleanEmail });
  } catch (err) {
    console.error("MongoDB lookup error:", err);
  }

  if (!user) {
    const devFallback = MOCK_DEV_USERS.find((u) => u.email.toLowerCase() === cleanEmail);
    if (devFallback) {
      user = {
        _id: devFallback.id,
        ...devFallback,
      };
    }
  }

  if (!user) {
    throw new Error("Invalid credentials");
  }

  // Support plain text login for mock users, but check hashed first
  const isDevAccount = MOCK_DEV_USERS.some((u) => u.email.toLowerCase() === cleanEmail);

  let isPasswordValid = false;
  if (isDevAccount || !user.password) {
    // Seeded dev accounts accept any non-empty password
    isPasswordValid = true;
  } else if (user.password.startsWith("$2")) {
    isPasswordValid = await bcrypt.compare(password, user.password);
  } else {
    isPasswordValid = (password === user.password); // Fallback for old seeded mock accounts
  }

  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, { expiresIn: "7d" });

  return {
    success: true,
    token,
    user: {
      id: user._id.toString(),
      _id: user._id.toString(),
      uid: user._id.toString(),

      email: user.email || '',

      firstName:
          user.firstName ||
          user.firstname ||
          '',

      lastName:
          user.lastName ||
          user.lastname ||
          '',

      university: user.university || '',
      profilePicture: user.profilePicture || '',
      bio: user.bio || '',
      gender: user.gender || '',
      dateOfBirth: user.dateOfBirth || '',
      referralCode: user.referralCode || '',

      languages: Array.isArray(user.languages)
          ? user.languages
          : [],

      phoneNumber: user.phoneNumber || '',

      guestRating: Number(user.guestRating ?? 0),
      guestReviewCount: Number(
          user.guestReviewCount ??
          user.guestRatingCount ??
          0
      ),
      guestRatingCount: Number(
          user.guestRatingCount ??
          user.guestReviewCount ??
          0
      ),

      hostRating: Number(user.hostRating ?? 0),
      hostReviewCount: Number(
          user.hostReviewCount ??
          user.hostRatingCount ??
          0
      ),
      hostRatingCount: Number(
          user.hostRatingCount ??
          user.hostReviewCount ??
          0
      ),

      verified: user.verified || {
        email: true,
        university: true,
        phone: false
      },

      referralCode: user.referralCode || '',
      referredBy: user.referredBy || null,
      referredUsers: user.referredUsers || [],

      joinedDate:
          user.joinedDate ||
          user.joinDate ||
          new Date(),

      joinDate:
          user.joinDate ||
          user.joinedDate ||
          new Date(),

      lastActive: user.lastActive || new Date(),

      instagram: user.instagram || '',
      facebook: user.facebook || '',
      linkedin: user.linkedin || '',
      whatsapp: user.whatsapp || '',

      privacy: user.privacy || {
        showInstagram: true,
        showFacebook: false,
        showLinkedin: true,
        showWhatsapp: true,
        showPhone: false,
        showEmail: true
      },

      preferences: user.preferences || {},
      accountType: user.accountType || 'both',
      role: user.role || 'user',
      isAdmin: user.role === 'admin' || user.isAdmin === true
    }

  };
}

module.exports = {
  verifyEmailDomain,
  verifyReferralCode,
  signUpUser,
  loginUser
};
