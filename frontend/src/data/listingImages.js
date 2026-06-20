const fallbackImagesByFrontendId = {
  'listing-1': [
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1000&h=750&fit=crop',
  ],
  'listing-2': [
    'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=1000&h=750&fit=crop',
  ],
  'listing-3': [
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?w=1000&h=750&fit=crop',
  ],
  'listing-4': [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1000&h=750&fit=crop',
  ],
  'listing-5': [
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1000&h=750&fit=crop',
    'https://images.unsplash.com/photo-1598928506311-c55ez633a2fd?w=1000&h=750&fit=crop',
  ],
};

const genericFallbackImages = [
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1000&h=750&fit=crop',
  'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=1000&h=750&fit=crop',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1000&h=750&fit=crop',
];

function isPlaceholderImage(image) {
  return !image || image.startsWith('data:image/svg+xml');
}

export function getListingImages(listing) {
  const images = listing?.images || [];
  const hasRealImages = images.length > 0 && !images.every(isPlaceholderImage);

  if (hasRealImages) {
    return images;
  }

  return fallbackImagesByFrontendId[listing?.frontendId || listing?.id] || genericFallbackImages;
}
