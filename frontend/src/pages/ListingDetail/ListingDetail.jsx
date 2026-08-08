import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { createBooking } from '../../api/bookingApi';
import {
  Box,
  Typography,
  Button,
  Avatar,
  Rating,
  Chip,
  Divider,
  TextField,
  Dialog,
  DialogContent,
  IconButton,
  Snackbar,
  Alert,
  Paper,
} from '@mui/material';
import {
  Star as StarIcon,
  Share as ShareIcon,

  School as SchoolIcon,
  Language as LanguageIcon,
  Close as CloseIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  GridView as GridViewIcon,
  Wifi as WifiIcon,
  Kitchen as KitchenIcon,
  LocalLaundryService as LaundryIcon,
  Desk as DeskIcon,
  AcUnit as AcIcon,
  Whatshot as HeatingIcon,
  Balcony as BalconyIcon,
  Landscape as ViewIcon,
  DirectionsBike as BikeIcon,
  LocalParking as ParkingIcon,
  Bathtub as BathtubIcon,
  Tv as TvIcon,
  FreeBreakfast as BreakfastIcon,
  CoffeeMaker as CoffeeIcon,
  SelfImprovement as MeditationIcon,
  SportsEsports as GamingIcon,
  Theaters as TheaterIcon,
  Album as RecordIcon,
  Brush as ArtIcon,
  DirectionsBus as BusIcon,
  LocalFireDepartment as FirepitIcon,
  Restaurant as RestaurantIcon,
  CheckCircle as CheckIcon,
  EventAvailable as CalendarIcon,
  InfoOutlined as InfoIcon,
  Person as PersonIcon,
  GppGood as ShieldIcon,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Circle, useMap } from 'react-leaflet';
import dayjs from 'dayjs';
import { useAuth } from '../../context/AuthContext';
import {
  getListingById,
  getUserById,
  getBookingsForHost,
} from '../../data/mockData';
import { getListingImages } from '../../data/listingImages';
import './ListingDetail.css';

// ---- Amenity icon mapper ----
const amenityIconMap = {
  'wifi': <WifiIcon />,
  'gigabit wifi': <WifiIcon />,
  'kitchen access': <KitchenIcon />,
  'kitchenette': <KitchenIcon />,
  'full kitchen': <KitchenIcon />,
  'vegan kitchen': <KitchenIcon />,
  'kitchen': <KitchenIcon />,
  'laundry': <LaundryIcon />,
  'washer/dryer': <LaundryIcon />,
  'washer': <LaundryIcon />,
  'study desk': <DeskIcon />,
  'standing desk': <DeskIcon />,
  'air conditioning': <AcIcon />,
  'heating': <HeatingIcon />,
  'central heating': <HeatingIcon />,
  'balcony': <BalconyIcon />,
  'mountain view': <ViewIcon />,
  'lake view': <ViewIcon />,
  'bike storage': <BikeIcon />,
  'parking': <ParkingIcon />,
  'private bathroom': <BathtubIcon />,
  'tv': <TvIcon />,
  'breakfast provided': <BreakfastIcon />,
  'coffee machine': <CoffeeIcon />,
  'meditation space': <MeditationIcon />,
  'yoga mat': <MeditationIcon />,
  'gaming setup': <GamingIcon />,
  '4k projector': <TheaterIcon />,
  'surround sound': <TheaterIcon />,
  'netflix/streaming': <TvIcon />,
  'record player': <RecordIcon />,
  'art supplies': <ArtIcon />,
  'near metro': <BusIcon />,
  'ttc nearby': <BusIcon />,
  'near bus stop': <BusIcon />,
  'porch': <BalconyIcon />,
  'firepit': <FirepitIcon />,
  'plants everywhere': <ViewIcon />,
  'dual monitors': <DeskIcon />,
  'near nightlife': <RestaurantIcon />,
  'air mattress': <DeskIcon />,
  'murphy bed': <DeskIcon />,
  'bookshelf': <DeskIcon />,
};

import { getListingRating } from '../../api/ratingApi';
import { getListingReviews } from '../../api/reviewApi';
import {
  getDatabaseListingId,
  getDatabaseUserId,
  getFrontendUserId,
} from '../../api/ratingIdMap';


const getAmenityIcon = (amenity) => {
  const key = amenity.toLowerCase();
  return amenityIconMap[key] || <CheckIcon />;
};

// ---- Map recenter helper ----
function RecenterMap({ lat, lng }) {
  const map = useMap();
  map.setView([lat, lng], 14);
  return null;
}

const normalizeHost = (host) => {
  if (!host) return null;
  const hostId = host._id || host.id || host.frontendId;
  return {
    ...host,
    id: hostId?.toString?.() || hostId,
    profileId: host.frontendId || getFrontendUserId(hostId?.toString?.() || hostId) || hostId?.toString?.() || hostId,
    firstName: host.firstName || host.firstname || 'Host',
    lastName: host.lastName || host.lastname || '',
    languages: host.languages || [],
    hostRating: host.hostRating || 0,
    hostReviewCount: host.hostReviewCount || host.hostRatingCount || 0,
    verified: host.verified || { university: Boolean(host.university) },
  };
};

function normalizeDateOnly(value) {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value.slice(0, 10);
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  return '';
}

const normalizeListing = (listing) => {
  if (!listing) return null;
  const listingId = listing._id || listing.id || listing.frontendId;
  const hostId = listing.hostId?._id || listing.hostId || listing.host?.[0]?._id || listing.host?.[0]?.id;
  return {
    ...listing,
    id: listingId?.toString?.() || listingId,
    hostId: hostId?.toString?.() || hostId,
    images: getListingImages(listing),
    rules: listing.rules || [],
    amenities: listing.amenities || [],
    tags: listing.tags || [],
    availability: (listing.availability || [])
        .map((range) => ({
          ...range,
          start: normalizeDateOnly(range.start),
          end: normalizeDateOnly(range.end),
        }))
        .filter((range) => range.start && range.end),
    location: {
      city: listing.location?.city || '',
      province: listing.location?.province || '',
      country: listing.location?.country || '',
      lat: listing.location?.lat ?? 45.5,
      lng: listing.location?.lng ?? -75.0,
      privacyRadius: listing.location?.privacyRadius || 500,
    },
    maxGuests: listing.maxGuests || 1,
    rating: listing.rating || 0,
    reviewCount: listing.reviewCount || listing.numRatings || 0,
  };
};

function calculateAverageReviewRating(reviews) {
  if (!reviews.length) {
    return 0;
  }

  const total = reviews.reduce(function(sum, review) {
    return sum + Number(review.rating || 0);
  }, 0);

  return Number((total / reviews.length).toFixed(1));
}

async function loadListingReviews(databaseListingId, setListingReviews, setReviewError) {
  if (!databaseListingId) {
    setListingReviews([]);
    return;
  }

  try {
    const reviews = await getListingReviews(databaseListingId);

    const guestReviewsForThisListing = reviews.filter(function(review) {
      const reviewListingId = review.listingId?._id || review.listingId;

      return review.reviewType === "guest-to-host" &&
          reviewListingId?.toString() === databaseListingId.toString();
    });

    setListingReviews(guestReviewsForThisListing);
    setReviewError("");
  } catch (error) {
    setListingReviews([]);
    setReviewError(error.message);
  }
}


async function loadListingRating(databaseListingId, setListingRating) {
  if (!databaseListingId) {
    setListingRating(null);
    return;
  }

  try {
    const rating = await getListingRating(databaseListingId);

    setListingRating(rating);
  } catch {
    setListingRating(null);
  }
}

function isAdminUser(user) {
  return user?.role === 'admin' || user?.isAdmin === true;
}

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const isAdmin = isAdminUser(currentUser);

  // State
  const [apiListingData, setApiListingData] = useState(null);
  const [listingReviews, setListingReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");
  const [listingRating, setListingRating] = useState(null);
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [message, setMessage] = useState('');
  const [bookingSnackbar, setBookingSnackbar] = useState(false);
  const [bookingError, setBookingError] = useState(false);

  const [bookingErrorMessage, setBookingErrorMessage] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    axios.get(`http://localhost:8080/listings/${id}`)
      .then((response) => {
        if (isMounted) {
          setApiListingData({ requestId: id, data: response.data, complete: true });
        }
      })
      .catch(() => {
        if (isMounted) {
          setApiListingData({ requestId: id, data: null, complete: true });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const apiResult = apiListingData?.requestId === id ? apiListingData : null;
  const apiData = apiResult?.data;
  const mockListing = getListingById(id);
  const listing = normalizeListing(apiData?.listing || mockListing);
  const host = normalizeHost(apiData?.host || (listing ? getUserById(listing.hostId) : null));
  const databaseListingId =
      getDatabaseListingId(listing?.frontendId || listing?.id || id) ||
      listing?.id;


  useEffect(function() {
    loadListingReviews(
        databaseListingId,
        setListingReviews,
        setReviewError
    );

    loadListingRating(
        databaseListingId,
        setListingRating
    );
  }, [databaseListingId]);

  // Computed values
  const hostBookings = host ? getBookingsForHost(host.id) : [];
  const completedGuests = hostBookings.filter((b) => b.status === 'completed').length;

  const displayedRating = calculateAverageReviewRating(listingReviews);

  const displayedReviewCount = listingReviews.length;



  // Handlers
  const handlePhotoOpen = (index = 0) => {
    setCurrentPhotoIndex(index);
    setPhotoDialogOpen(true);
  };

  const handlePhotoPrev = () => {
    setCurrentPhotoIndex((prev) =>
      prev === 0 ? listing.images.length - 1 : prev - 1
    );
  };

  const handlePhotoNext = () => {
    setCurrentPhotoIndex((prev) =>
      prev === listing.images.length - 1 ? 0 : prev + 1
    );
  };

  const handleBookingRequest = async () => {
    setBookingError(false);
    setBookingErrorMessage('');

    const databaseGuestId = getDatabaseUserId(currentUser?.id);

    if (!databaseGuestId) {
      setBookingErrorMessage('Could not identify the current user.');
      setBookingError(true);
      return;
    }

    if (!databaseListingId) {
      setBookingErrorMessage('Could not identify this listing.');
      setBookingError(true);
      return;
    }

    setBookingSubmitting(true);

    try {
      await createBooking({
        listingId: databaseListingId,
        guestId: databaseGuestId,
        checkIn,
        checkOut,
        message,
      });

      setBookingSnackbar(true);
      setCheckIn('');
      setCheckOut('');
      setMessage('');
    } catch (error) {
      console.error('Unable to send booking request', error);

      setBookingErrorMessage(
          error.response?.data?.message ||
          'Booking request could not be sent. Please try again.'
      );

      setBookingError(true);
    } finally {
      setBookingSubmitting(false);
    }
  };

  // 404
  if (!apiResult?.complete && !mockListing) {
    return (
      <Box className="container page-content" sx={{ textAlign: 'center', py: 10 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Loading listing...
        </Typography>
      </Box>
    );
  }

  if (!listing || !host) {
    return (
      <Box className="container page-content" sx={{ textAlign: 'center', py: 10 }}>
        <Typography variant="h3" sx={{ mb: 2, fontWeight: 700 }}>
          Listing not found
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          The listing you're looking for doesn't exist or has been removed.
        </Typography>
        <Button
          id="listing-detail-back-browse"
          variant="contained"
          color="primary"
          onClick={() => navigate('/browse')}
        >
          Browse Listings
        </Button>
      </Box>
    );
  }

  return (
    <Box className="page-content" sx={{ pb: { xs: 10, md: 8 } }}>
      <Box className="container">
        {/* ====== HEADER BAR ====== */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            mb: 2,
            flexWrap: 'wrap',
            gap: 1,
          }}
          className="animate-fade-in"
        >
          <Box>
            <Typography variant="h4" component="h1" className="listing-title" id="listing-title">
              {listing.title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <StarIcon sx={{ color: '#FF5A00', fontSize: 18 }} />

              </Box>
              <Typography variant="body2" color="text.secondary">
                {displayedRating}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                · {displayedReviewCount} review{displayedReviewCount !== 1 && 's'}
              </Typography>
            </Box>
          </Box>
          {/* <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              id="listing-share-btn"
              startIcon={<ShareIcon />}
              size="small"
              sx={{
                borderRadius: 'var(--radius-sm)',
                textDecoration: 'underline',
                color: 'text.primary',
                fontWeight: 600,
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              Share
            </Button>
          </Box> */}
        </Box>

        {/* ====== IMAGE GALLERY ====== */}
        <section className="listing-detail-gallery" aria-label="Listing photos">
          <div className="gallery-main" onClick={() => handlePhotoOpen(0)}>
            <img src={listing.images[0]} alt={`${listing.title} — main photo`} />
          </div>
          {listing.images.slice(1, 3).map((img, idx) => (
            <div
              className="gallery-thumb"
              key={idx}
              onClick={() => handlePhotoOpen(idx + 1)}
            >
              <img src={img} alt={`${listing.title} — photo ${idx + 2}`} />
            </div>
          ))}
          <Button
            id="listing-show-all-photos"
            className="gallery-show-all-btn"
            variant="contained"
            size="small"
            startIcon={<GridViewIcon />}
            onClick={() => handlePhotoOpen(0)}
            sx={{
              bgcolor: 'white',
              color: '#222',
              fontWeight: 600,
              '&:hover': { bgcolor: '#f5f5f5' },
              boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
            }}
          >
            Show all photos
          </Button>
        </section>

        {/* ====== TWO-COLUMN LAYOUT ====== */}
        <div className="listing-detail-content">
          {/* ---- LEFT COLUMN ---- */}
          <div className="listing-detail-left">
            {/* Quick stats row */}
            <Box className="listing-quick-stats">
              <Chip
                icon={<PersonIcon />}
                label={`${listing.maxGuests} guest max`}
                size="small"
                variant="outlined"
              />
              {listing.tags.slice(0, 3).map((tag) => (
                <Chip key={tag} label={tag} size="small" variant="outlined" />
              ))}
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* ---- HOST INFO CARD ---- */}
            <section className="host-info-card" aria-label="Host information">
              <Link to={`/profile/${host.profileId}`} id="listing-host-avatar-link">
                <Avatar
                  src={host.profilePicture}
                  alt={`${host.firstName} ${host.lastName}`}
                  sx={{ width: 64, height: 64, cursor: 'pointer' }}
                />
              </Link>
              <div className="host-details">
                <Link
                  to={`/profile/${host.profileId}`}
                  className="host-name-link"
                  id="listing-host-name-link"
                >
                  Hosted by {host.firstName} {host.lastName}
                </Link>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {completedGuests > 0
                    ? `Hosted ${completedGuests} guest${completedGuests > 1 ? 's' : ''}`
                    : 'New host'}{' '}
                  ·{' '}
                  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3 }}>
                    <StarIcon sx={{ fontSize: 14, color: '#FF5A00' }} />
                    {host.hostRating} ({host.hostReviewCount} reviews)
                  </Box>
                </Typography>
                <div className="host-badges">
                  {host.verified?.university && (
                    <Chip
                      icon={<SchoolIcon sx={{ fontSize: 16 }} />}
                      label={host.university}
                      size="small"
                      color="secondary"
                      variant="outlined"
                    />
                  )}
                </div>
                <Typography className="host-languages" variant="body2">
                  <LanguageIcon sx={{ fontSize: 14, verticalAlign: 'middle', mr: 0.5 }} />
                  Speaks {host.languages.join(', ')}
                </Typography>
              </div>
            </section>

            <Divider sx={{ my: 3 }} />

            {/* ---- DESCRIPTION ---- */}
            <section aria-label="Description" className="animate-fade-in-up stagger-1">
              <Typography variant="h5" className="section-heading" id="listing-description-heading">
                About this place
              </Typography>
              <Typography className="listing-description">{listing.description}</Typography>
            </section>

            <Divider sx={{ my: 4 }} />

            {/* ---- RULES ---- */}
            <section aria-label="House rules" className="animate-fade-in-up stagger-2">
              <Typography variant="h5" className="section-heading" id="listing-rules-heading">
                House rules
              </Typography>
              <div className="listing-rules-list">
                {listing.rules.map((rule, i) => (
                  <div className="rule-item" key={i}>
                    <CheckIcon className="rule-icon" sx={{ fontSize: 20 }} />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </section>

            <Divider sx={{ my: 4 }} />

            {/* ---- AMENITIES ---- */}
            <section aria-label="Amenities" className="animate-fade-in-up stagger-3">
              <Typography variant="h5" className="section-heading" id="listing-amenities-heading">
                What this place offers
              </Typography>
              <div className="amenities-grid">
                {listing.amenities.map((amenity) => (
                  <div className="amenity-item" key={amenity}>
                    <span className="amenity-icon">{getAmenityIcon(amenity)}</span>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </section>

            <Divider sx={{ my: 4 }} />

            {/* ---- REVIEWS SECTION ---- */}
            {reviewError && (
                <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                  {reviewError}
                </Typography>
            )}
            <section aria-label="Reviews" className="animate-fade-in-up stagger-4">
              <Typography variant="h5" className="section-heading" id="listing-reviews-heading">
                Reviews
              </Typography>

              {/* Summary */}
              <div className="reviews-summary">
                <span className="rating-big">{displayedRating}</span>
                <Box>
                  <Rating
                    value={Number(displayedRating)}
                    precision={0.1}
                    readOnly
                    sx={{
                      '& .MuiRating-iconFilled': { color: '#FF5A00' },
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {displayedReviewCount} review{displayedReviewCount !== 1 && 's'}
                  </Typography>
                </Box>
              </div>

              {/* Review cards */}
              {displayedReviewCount > 0 ? (
                <div className="reviews-grid">
                  {listingReviews.map((review) => {
                    const reviewerName = review.reviewerName || review.reviewer?.name || 'CouchMe user';
                    return (
                      <article className="review-card" key={review._id}>
                        <div className="review-header">
                          <Avatar
                            src={review.reviewer?.profilePicture}
                            alt={reviewerName}
                            sx={{ width: 44, height: 44 }}
                          />
                          <div className="reviewer-info">
                            <div className="reviewer-name">
                              {reviewerName}
                            </div>
                            <div className="review-date">
                              {dayjs(review.createdAt).format('MMMM YYYY')}
                            </div>
                          </div>
                        </div>
                        <Rating
                          value={review.rating}
                          readOnly
                          size="small"
                          sx={{
                            mb: 1,
                            '& .MuiRating-iconFilled': { color: '#FF5A00' },
                          }}
                        />
                        <p className="review-text">{review.text}</p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No reviews yet — be the first guest!
                </Typography>
              )}
            </section>

            <Divider sx={{ my: 4 }} />

            {/* ---- MAP SECTION ---- */}
            <section aria-label="Location" className="animate-fade-in-up stagger-5">
              <Typography variant="h5" className="section-heading" id="listing-map-heading">
                Where you'll be
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {listing.location.city}, {listing.location.province},{' '}
                {listing.location.country}
              </Typography>
              <div className="listing-map-wrapper">
                <MapContainer
                  center={[listing.location.lat, listing.location.lng]}
                  zoom={14}
                  scrollWheelZoom={false}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Circle
                    center={[listing.location.lat, listing.location.lng]}
                    radius={listing.location.privacyRadius}
                    pathOptions={{
                      color: '#FF5A00',
                      fillColor: '#FF5A00',
                      fillOpacity: 0.12,
                      weight: 2,
                    }}
                  />
                  <RecenterMap lat={listing.location.lat} lng={listing.location.lng} />
                </MapContainer>
              </div>
              <div className="map-note">
                <InfoIcon sx={{ fontSize: 18 }} />
                <span>Exact location shared after booking is confirmed</span>
              </div>
            </section>
          </div>

          {/* ---- RIGHT COLUMN — BOOKING WIDGET ---- */}
          {!isAdmin && <aside className="listing-detail-right" aria-label="Booking">
            <Paper className="booking-widget" elevation={0}>
              <div className="free-badge">
                <ShieldIcon sx={{ fontSize: 22 }} />
                FREE
              </div>

              {/* Date row */}
              <div className="date-row">
                <div className="date-cell">
                  <label htmlFor="listing-checkin-input">Check-in</label>
                  <input
                    type="date"
                    id="listing-checkin-input"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    style={{
                      border: 'none',
                      outline: 'none',
                      fontSize: '0.875rem',
                      color: 'inherit',
                      background: 'transparent',
                      width: '100%',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  />
                </div>
                <div className="date-cell">
                  <label htmlFor="listing-checkout-input">Check-out</label>
                  <input
                    type="date"
                    id="listing-checkout-input"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    style={{
                      border: 'none',
                      outline: 'none',
                      fontSize: '0.875rem',
                      color: 'inherit',
                      background: 'transparent',
                      width: '100%',
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                    }}
                  />
                </div>
              </div>

              {/* Message textarea */}
              <TextField
                id="listing-booking-message"
                label="Message to host"
                placeholder="Hi! I'd love to stay at your place..."
                multiline
                rows={3}
                fullWidth
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                sx={{ mb: 2 }}
              />

              {/* CTA */}
              <Button
                id="listing-request-book-btn"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                onClick={handleBookingRequest}
                disabled={!checkIn || !checkOut || bookingSubmitting}
                sx={{
                  py: 1.5,
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {bookingSubmitting ? 'Sending Request...' : 'Request to Book'}
              </Button>

              <Typography className="booking-reassurance">
                You won't be charged — it's free!
              </Typography>

              {/* Available dates */}
              <div className="availability-list">
                <div className="avail-title">
                  <CalendarIcon
                    sx={{ fontSize: 16, verticalAlign: 'middle', mr: 0.5 }}
                  />
                  Available dates
                </div>
                {listing.availability.map((range, i) => (
                  <div className="avail-range" key={i}>
                    <CalendarIcon sx={{ fontSize: 14 }} />
                    {dayjs(range.start).format('MMM D, YYYY')} —{' '}
                    {dayjs(range.end).format('MMM D, YYYY')}
                  </div>
                ))}
              </div>
            </Paper>
          </aside>}
        </div>

        {/* ====== MOBILE STICKY BOOKING BAR ====== */}
        {!isAdmin && <div className="mobile-booking-bar">
          <div className="mobile-bar-content">
            <Box>
              <div className="mobile-free-label">FREE</div>
              <div className="mobile-free-sub">
                <StarIcon sx={{ fontSize: 13, color: '#FF5A00', verticalAlign: 'middle' }} />{' '}
                {displayedRating} · {displayedReviewCount} review{displayedReviewCount !== 1 && 's'}
              </div>
            </Box>
            <Button
              id="mobile-request-book-btn"
              variant="contained"
              color="primary"
              onClick={() => {
                // scroll to top to fill booking form on mobile, or open dialog
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setBookingSnackbar(true);
              }}
              sx={{ borderRadius: 'var(--radius-sm)', fontWeight: 700, px: 3 }}
            >
              Request to Book
            </Button>
          </div>
        </div>}

        {/* ====== PHOTO DIALOG / CAROUSEL ====== */}
        <Dialog
          open={photoDialogOpen}
          onClose={() => setPhotoDialogOpen(false)}
          maxWidth="lg"
          fullWidth
          className="photo-carousel-dialog"
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              p: 1,
              bgcolor: 'background.paper',
            }}
          >
            <IconButton
              id="photo-dialog-close"
              onClick={() => setPhotoDialogOpen(false)}
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Box>
          <DialogContent sx={{ p: 0 }}>
            <div className="carousel-wrapper">
              <IconButton
                id="photo-carousel-prev"
                className="carousel-nav-btn prev"
                onClick={handlePhotoPrev}
                size="large"
              >
                <ChevronLeftIcon />
              </IconButton>
              <img
                src={listing.images[currentPhotoIndex]}
                alt={`${listing.title} — photo ${currentPhotoIndex + 1}`}
              />
              <IconButton
                id="photo-carousel-next"
                className="carousel-nav-btn next"
                onClick={handlePhotoNext}
                size="large"
              >
                <ChevronRightIcon />
              </IconButton>
            </div>
            <div className="carousel-counter">
              {currentPhotoIndex + 1} / {listing.images.length}
            </div>
          </DialogContent>
        </Dialog>

        {/* ====== SUCCESS SNACKBAR ====== */}
        <Snackbar
          open={bookingSnackbar}
          autoHideDuration={4000}
          onClose={() => setBookingSnackbar(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setBookingSnackbar(false)}
            severity="success"
            variant="filled"
            sx={{ width: '100%', borderRadius: 'var(--radius-sm)' }}
          >
            Booking request sent to {host.firstName}! They'll get back to you soon.
          </Alert>
        </Snackbar>

        <Snackbar
          open={bookingError}
          autoHideDuration={4000}
          onClose={() => setBookingError(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setBookingError(false)}
            severity="error"
            variant="filled"
            sx={{ width: '100%', borderRadius: 'var(--radius-sm)' }}
          >
            {bookingErrorMessage || 'Booking request could not be sent. Please try again.'}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
}
