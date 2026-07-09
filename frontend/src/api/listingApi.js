import axios from "axios";


const API_URL = "http://localhost:8080/api/listings";


async function createListing(listingData) {
  const response = await axios.post(API_URL, listingData);

  return response.data;
}

async function getListingsByHost(hostId) {
  const response = await axios.get(API_URL, {
    params: {
      hostId,
    },
  });

  return response.data;
}


export {
  createListing,
  getListingsByHost,
};
