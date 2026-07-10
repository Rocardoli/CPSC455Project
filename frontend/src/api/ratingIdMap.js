const userIdMap = {
  "user-1": "9634ef44bba8934105b271cc",
  "user-2": "d061f2fc266f3e9284384ec9",
  "user-3": "e3a7a5a05d439037d3768880",
  "user-4": "f1321657224681ad76398b11"
};


const listingIdMap = {
  "listing-1": "90edfe2f21b347dfb090ff60",
  "listing-2": "db6a56e0e0d1b63c0e451f0a",
  "listing-3": "f6680ab5b2e2b0b1ae628630",
  "listing-4": "f2d2c6f2f976976801d675a4",
  "listing-9": "0a5b8523eea9c28adf43e4ed",
  "listing-11": "1521e36b711db02c9e58b0ab"
};


function getDatabaseUserId(frontendUserId) {
  return userIdMap[frontendUserId] || null;
}


function getDatabaseListingId(frontendListingId) {
  return listingIdMap[frontendListingId] || null;
}


function getFrontendUserId(databaseUserId) {
  for (const [frontendId, dbId] of Object.entries(userIdMap)) {
    if (dbId === databaseUserId) return frontendId;
  }
  return databaseUserId;
}


function getFrontendListingId(databaseListingId) {
  for (const [frontendId, dbId] of Object.entries(listingIdMap)) {
    if (dbId === databaseListingId) return frontendId;
  }
  return databaseListingId;
}


export {
  getDatabaseUserId,
  getDatabaseListingId,
  getFrontendUserId,
  getFrontendListingId
};
