const userIdMap = {
  "user-1": "9634ef44bba8934105b271cc",
  "user-2": "d061f2fc266f3e9284384ec9",
  "user-3": "e3a7a5a05d439037d3768880",
  "user-4": "f1321657224681ad76398b11",
  "user-5": "9ec9ff7bfe826590eca60803",
  "user-6": "b17d785d2bb4214a163d5356",
  "user-7": "37d948fe3427d9811da01126",
  "user-8": "608ab54d727185e2dbd23e5d"
};


const listingIdMap = {
  "listing-1": "90edfe2f21b347dfb090ff60",
  "listing-2": "db6a56e0e0d1b63c0e451f0a",
  "listing-3": "f6680ab5b2e2b0b1ae628630",
  "listing-4": "f2d2c6f2f976976801d675a4",
  "listing-5": "883471a21e63423d35ff7c7b",
  "listing-6": "bb3569beaed3f873cfcf367a",
  "listing-7": "959b723f71abdbfaf82ffe03",
  "listing-8": "9388ca9190d94ddd9150a095",
  "listing-9": "0a5b8523eea9c28adf43e4ed",
  "listing-10": "b504b4664847c02b15a35a37",
  "listing-11": "1521e36b711db02c9e58b0ab",
  "listing-12": "f37e5d0e05fb12cd7c0236e6"
};


function getDatabaseUserId(frontendUserId) {
  if (!frontendUserId) {
    return null;
  }

  if (userIdMap[frontendUserId]) {
    return userIdMap[frontendUserId];
  }

  const isMongoId = /^[a-f\d]{24}$/i.test(frontendUserId);

  return isMongoId ? frontendUserId : null;
}


function getDatabaseListingId(frontendListingId) {
  if (!frontendListingId) {
    return null;
  }

  if (listingIdMap[frontendListingId]) {
    return listingIdMap[frontendListingId];
  }

  const isMongoId = /^[a-f\d]{24}$/i.test(frontendListingId);

  return isMongoId ? frontendListingId : null;
}

function getFrontendUserId(databaseUserId) {
  return Object.keys(userIdMap).find((frontendId) => userIdMap[frontendId] === databaseUserId) || null;
}

function getFrontendListingId(databaseListingId) {
  return Object.keys(listingIdMap).find((frontendId) => listingIdMap[frontendId] === databaseListingId) || null;
}


export {
  getDatabaseUserId,
  getDatabaseListingId,
  getFrontendUserId,
  getFrontendListingId
};
