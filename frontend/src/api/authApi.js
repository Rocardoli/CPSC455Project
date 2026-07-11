import axios from "axios";

const API_URL = "http://localhost:8080/api/auth";

async function verifyEmailDomain(email) {
  try {
    const response = await axios.post(`${API_URL}/verify-email`, { email });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to verify email domain");
  }
}

async function verifyReferralCode(referralCode) {
  try {
    const response = await axios.post(`${API_URL}/verify-referral`, { referralCode });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to verify referral code");
  }
}

async function signUpUser(userData) {
  try {
    const response = await axios.post(`${API_URL}/signup`, userData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Signup failed");
  }
}

async function loginUser(email, password) {
  try {
    const response = await axios.post(`${API_URL}/login`, { email, password });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Login failed");
  }
}

async function verifyToken(token) {
  try {
    const response = await axios.post(`${API_URL}/verify-token`, { token });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Token verification failed");
  }
}

export {
  verifyEmailDomain,
  verifyReferralCode,
  signUpUser,
  loginUser,
  verifyToken
};
