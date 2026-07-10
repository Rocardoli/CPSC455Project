const express = require("express");
const authService = require("../services/auth");
const { admin, isFirebaseAdminInitialized } = require("../config/firebase");
const { db } = require("../config/db");

const router = express.Router();

// 1. Verify university email domain
router.post("/auth/verify-email", async function(req, res) {
  try {
    const { email } = req.body;
    const result = await authService.verifyEmailDomain(email);
    if (!result.isValid) {
      res.status(400).send({
        success: false,
        message: result.message
      });
      return;
    }
    res.send({
      success: true,
      university: result.university
    });
  } catch (error) {
    console.error("verify-email router error:", error);
    res.status(500).send({
      success: false,
      message: "Server error occurred during email validation"
    });
  }
});

// 2. Verify referral code
router.post("/auth/verify-referral", async function(req, res) {
  try {
    const { referralCode } = req.body;
    const result = await authService.verifyReferralCode(referralCode);
    if (!result.isValid) {
      res.status(400).send({
        success: false,
        message: result.message
      });
      return;
    }
    res.send({
      success: true,
      referrerId: result.referrerId.toString(),
      referrerName: result.referrerName,
      university: result.university,
      profilePicture: result.profilePicture,
      guestRating: result.guestRating,
      hostRating: result.hostRating
    });
  } catch (error) {
    console.error("verify-referral router error:", error);
    res.status(500).send({
      success: false,
      message: "Server error occurred during referral code validation"
    });
  }
});

// 3. Complete user sign up
router.post("/auth/signup", async function(req, res) {
  try {
    const result = await authService.signUpUser(req.body);
    res.status(201).send(result);
  } catch (error) {
    console.error("signup router error:", error.message);
    res.status(400).send({
      success: false,
      message: error.message || "Failed to create account"
    });
  }
});

// 4. Authenticate user login
router.post("/auth/login", async function(req, res) {
  try {
    const { email, password } = req.body;
    const result = await authService.loginUser(email, password);
    res.send(result);
  } catch (error) {
    console.error("login router error:", error.message);
    res.status(401).send({
      success: false,
      message: error.message || "Invalid credentials"
    });
  }
});

// 5. Verify Firebase ID token
router.post("/auth/verify-token", async function(req, res) {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).send({ success: false, message: "Token is required" });
      return;
    }

    let uid;
    if (isFirebaseAdminInitialized) {
      const decodedToken = await admin.auth().verifyIdToken(token);
      uid = decodedToken.uid;
    } else {
      // Local simulation fallback
      // If it is a real Firebase JWT token, decode the payload to extract the UID
      if (typeof token === "string" && token.startsWith("eyJ") && token.split(".").length === 3) {
        try {
          const payloadBase64 = token.split(".")[1];
          const payloadJson = Buffer.from(payloadBase64, "base64").toString("utf-8");
          const payload = JSON.parse(payloadJson);
          uid = payload.user_id || payload.uid || payload.sub || token;
        } catch (e) {
          uid = token;
        }
      } else {
        uid = token;
      }
    }

    const user = await db.collection("users").findOne({ _id: uid });
    if (!user) {
      res.status(404).send({ success: false, message: "User profile not found in database" });
      return;
    }

    res.send({
      success: true,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        university: user.university
      }
    });
  } catch (error) {
    console.error("verify-token router error:", error);
    res.status(401).send({
      success: false,
      message: "Invalid token"
    });
  }
});

module.exports = router;
