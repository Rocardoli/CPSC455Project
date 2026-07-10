const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT || "../firebase-service-account.json";
const resolvedPath = path.resolve(__dirname, serviceAccountPath);

let isFirebaseAdminInitialized = false;

try {
  if (fs.existsSync(resolvedPath)) {
    const serviceAccount = require(resolvedPath);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    isFirebaseAdminInitialized = true;
    console.log("Firebase Admin SDK initialized successfully.");
  } else {
    console.warn("Firebase service account file not found at " + resolvedPath + ". Firebase Admin will run in fallback simulation mode.");
  }
} catch (error) {
  console.error("Firebase Admin initialization error:", error);
}

module.exports = {
  admin,
  isFirebaseAdminInitialized
};
