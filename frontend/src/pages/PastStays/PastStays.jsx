import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, ToggleButtonGroup, ToggleButton, Card, CardContent,
  Avatar, Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Rating as MuiRating, Snackbar, Alert, Divider, MenuItem,
  CircularProgress,
} from '@mui/material';
import {
  Star, RateReview, FlightTakeoff, HomeWork, Report as ReportIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { getBookings } from '../../api/bookingApi';
import { createReview, updateReview, getUserReviews } from '../../api/reviewApi';
import { REPORT_REASONS, createReport } from '../../api/reportApi';
import {
  getDatabaseUserId,
  getFrontendListingId,
} from '../../api/ratingIdMap';
import './PastStays.css';


function getIdString(value) {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value._id) {
    return getIdString(value._id);
  }

  if (value.id) {
    return getIdString(value.id);
  }

  return value.toString();
}


function getBookingId(booking) {
  return getIdString(booking._id || booking.id);
}


function getBookingListingId(booking) {
  return getIdString(booking.listingId || booking.listing?._id || booking.listing?.id);
}


function getBookingGuestId(booking) {
  return getIdString(booking.guestId || booking.guest?._id || booking.guest?.id);
}


function getBookingHostId(booking) {
  return getIdString(booking.hostId || booking.host?._id || booking.host?.id);
}


function getOtherUser(booking, view) {
  if (view === 'guest') {
    return booking.host || {};
  }

  return booking.guest || {};
}


function getOtherUserId(booking, view) {
  if (view === 'guest') {
    return getBookingHostId(booking);
  }

  return getBookingGuestId(booking);
}


function getOtherUserName(user) {
  if (!user) {
    return 'CouchMe user';
  }

  if (user.name) {
    return user.name;
  }

  const firstName = user.firstName || user.firstname || '';
  const lastName = user.lastName || user.lastname || '';

  return `${firstName} ${lastName}`.trim() || 'CouchMe user';
}


function getListingTitle(booking) {
  return booking.listing?.title || 'Listing';
}


function getListingImage(booking) {
  const imageUrl = booking.listing?.images?.[0];

  if (typeof imageUrl !== 'string') {
    return '/ubc_landscape.png';
  }

  const trimmedUrl = imageUrl.trim();

  if (!trimmedUrl) {
    return '/ubc_landscape.png';
  }

  if (
      trimmedUrl.startsWith('/') &&
      !trimmedUrl.startsWith('//')
  ) {
    return trimmedUrl;
  }

  if (
      trimmedUrl.startsWith('data:image/png;') ||
      trimmedUrl.startsWith('data:image/jpeg;') ||
      trimmedUrl.startsWith('data:image/webp;') ||
      trimmedUrl.startsWith('data:image/gif;')
  ) {
    return trimmedUrl;
  }

  try {
    const parsedUrl = new URL(trimmedUrl);

    if (
        parsedUrl.protocol === 'http:' ||
        parsedUrl.protocol === 'https:'
    ) {
      return parsedUrl.toString();
    }
  } catch {
    return '/ubc_landscape.png';
  }

  return '/ubc_landscape.png';
}


function getListingLocation(booking) {
  const location = booking.listing?.location;

  if (!location) {
    return '';
  }

  const city = location.city || '';
  const province = location.province || '';

  return `${city}${city && province ? ', ' : ''}${province}`;
}


function getListingLink(booking) {
  const databaseListingId = getBookingListingId(booking);
  const frontendListingId = getFrontendListingId(databaseListingId);

  return `/listing/${frontendListingId || databaseListingId}`;
}


function getReviewType(view) {
  return view === 'guest'
      ? 'guest-to-host'
      : 'host-to-guest';
}


function getReceivedReviewType(view) {
  return view === 'guest'
      ? 'host-to-guest'
      : 'guest-to-host';
}


function getDateValue(value) {
  if (!value) {
    return '';
  }

  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}


function getCheckIn(booking) {
  return booking.checkIn || booking.startDate;
}


function getCheckOut(booking) {
  return booking.checkOut || booking.endDate;
}


function findReviewForBooking(allReviews, booking, reviewerId, revieweeId, reviewType) {
  const bookingId = getBookingId(booking);

  return allReviews.find(function(review) {
    return getIdString(review.bookingId) === bookingId &&
        getIdString(review.reviewerId) === reviewerId &&
        getIdString(review.revieweeId) === revieweeId &&
        review.reviewType === reviewType;
  });
}


export default function PastStays() {
  const { currentUser } = useAuth();

  const [view, setView] = useState('guest');
  const [completedBookings, setCompletedBookings] = useState([]);
  const [myReviews, setMyReviews] = useState({});
  const [receivedReviews, setReceivedReviews] = useState({});
  const [reviewDialog, setReviewDialog] = useState({
    open: false,
    booking: null,
    review: null,
    mode: 'create'
  });
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    text: ''
  });
  const [reportDialog, setReportDialog] = useState({
    open: false,
    review: null,
    label: ''
  });
  const [reportForm, setReportForm] = useState({
    reason: REPORT_REASONS[0],
    details: ''
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [loading, setLoading] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  const databaseUserId = getDatabaseUserId(currentUser?.id);


  async function loadReviewState(bookingsForView) {
    if (!databaseUserId) {
      setMyReviews({});
      setReceivedReviews({});
      return;
    }

    const userIdsToLoad = new Set();

    userIdsToLoad.add(databaseUserId);

    bookingsForView.forEach(function(booking) {
      const otherUserId = getOtherUserId(booking, view);

      if (otherUserId) {
        userIdsToLoad.add(otherUserId);
      }
    });

    const reviewResults = await Promise.all(
        Array.from(userIdsToLoad).map(async function(userId) {
          try {
            return await getUserReviews(userId);
          } catch {
            return [];
          }
        })
    );

    const allReviews = reviewResults.flat();

    const nextMyReviews = {};
    const nextReceivedReviews = {};

    bookingsForView.forEach(function(booking) {
      const bookingId = getBookingId(booking);
      const otherUserId = getOtherUserId(booking, view);

      const myReview = findReviewForBooking(
          allReviews,
          booking,
          databaseUserId,
          otherUserId,
          getReviewType(view)
      );

      const receivedReview = findReviewForBooking(
          allReviews,
          booking,
          otherUserId,
          databaseUserId,
          getReceivedReviewType(view)
      );

      if (myReview) {
        nextMyReviews[bookingId] = myReview;
      }

      if (receivedReview) {
        nextReceivedReviews[bookingId] = receivedReview;
      }
    });

    setMyReviews(nextMyReviews);
    setReceivedReviews(nextReceivedReviews);
  }


  async function loadCompletedStays() {
    if (!databaseUserId) {
      setCompletedBookings([]);
      setMyReviews({});
      setReceivedReviews({});
      return;
    }

    setLoading(true);

    try {
      const result = await getBookings(
          databaseUserId,
          view,
          'completed'
      );

      const bookingsForView = result.bookings || [];

      setCompletedBookings(bookingsForView);
      await loadReviewState(bookingsForView);
    } catch (error) {
      console.error('Could not load completed stays', error);

      setCompletedBookings([]);
      setMyReviews({});
      setReceivedReviews({});

      setSnackbar({
        open: true,
        message: 'Could not load completed stays.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  }


  useEffect(function() {
    loadCompletedStays();
  }, [databaseUserId, view]);


  function openReviewDialog(booking) {
    setReviewForm({
      rating: 5,
      text: ''
    });

    setReviewDialog({
      open: true,
      booking,
      review: null,
      mode: 'create'
    });
  }


  function openEditReviewDialog(booking, review) {
    setReviewForm({
      rating: review.rating,
      text: review.text || ''
    });

    setReviewDialog({
      open: true,
      booking,
      review,
      mode: 'edit'
    });
  }


  function closeReviewDialog() {
    setReviewDialog({
      open: false,
      booking: null,
      review: null,
      mode: 'create'
    });
  }

  function openReportDialog(review, label) {
    setReportForm({
      reason: REPORT_REASONS[0],
      details: ''
    });

    setReportDialog({
      open: true,
      review,
      label
    });
  }


  function closeReportDialog() {
    setReportDialog({
      open: false,
      review: null,
      label: ''
    });
  }


  async function handleSubmitReview() {
    const booking = reviewDialog.booking;

    if (!booking || !databaseUserId) {
      return;
    }

    const revieweeId = getOtherUserId(booking, view);

    if (!revieweeId) {
      setSnackbar({
        open: true,
        message: 'Could not identify the user to review.',
        severity: 'error'
      });
      return;
    }

    if (!reviewForm.rating) {
      setSnackbar({
        open: true,
        message: 'Please select a rating.',
        severity: 'error'
      });
      return;
    }

    setSubmittingReview(true);

    try {
      if (reviewDialog.mode === 'edit') {
        await updateReview(
            getIdString(reviewDialog.review._id),
            databaseUserId,
            Number(reviewForm.rating),
            reviewForm.text
        );
      } else {
        await createReview({
          bookingId: getBookingId(booking),
          reviewerId: databaseUserId,
          revieweeId,
          listingId: getBookingListingId(booking),
          reviewType: getReviewType(view),
          rating: Number(reviewForm.rating),
          text: reviewForm.text
        });
      }

      closeReviewDialog();

      setReviewForm({
        rating: 5,
        text: ''
      });

      setSnackbar({
        open: true,
        message: reviewDialog.mode === 'edit'
            ? 'Review updated successfully.'
            : 'Review submitted! Thank you for your feedback.',
        severity: 'success'
      });

      await loadCompletedStays();
    } catch (error) {
      console.error('Could not submit review', error);

      setSnackbar({
        open: true,
        message: error.message || 'Could not submit review.',
        severity: 'error'
      });

      await loadCompletedStays();
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleSubmitReport() {
    if (!reportDialog.review || !databaseUserId) {
      return;
    }

    setSubmittingReport(true);

    try {
      await createReport({
        reviewId: getIdString(reportDialog.review._id),
        reporterId: databaseUserId,
        reason: reportForm.reason,
        details: reportForm.details
      });

      closeReportDialog();

      setSnackbar({
        open: true,
        message: 'Report submitted for admin review.',
        severity: 'success'
      });
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'Could not submit report.',
        severity: 'error'
      });
    } finally {
      setSubmittingReport(false);
    }
  }


  return (
      <Box className="page-content container">
        <Typography variant="h3" fontWeight={800} gutterBottom className="animate-fade-in-up">
          Past Stays
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          View your completed trips and leave reviews.
        </Typography>

        <ToggleButtonGroup
            value={view}
            exclusive
            onChange={(e, v) => v && setView(v)}
            sx={{ mb: 4 }}
        >
          <ToggleButton value="guest" id="stays-as-guest">
            <FlightTakeoff sx={{ mr: 1 }} /> Stays as Guest
          </ToggleButton>

          <ToggleButton value="host" id="stays-as-host">
            <HomeWork sx={{ mr: 1 }} /> Stays as Host
          </ToggleButton>
        </ToggleButtonGroup>

        {!databaseUserId ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h5" fontWeight={600} color="text.secondary" gutterBottom>
                Could not identify the current user
              </Typography>
              <Typography color="text.secondary">
                Please switch to a valid test user and refresh the page.
              </Typography>
            </Box>
        ) : loading ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CircularProgress />
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                Loading completed stays...
              </Typography>
            </Box>
        ) : completedBookings.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h5" fontWeight={600} color="text.secondary" gutterBottom>
                No completed stays yet
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                {view === 'guest' ? 'Start exploring listings!' : 'Create a listing to start hosting!'}
              </Typography>
              <Button
                  component={Link}
                  to={view === 'guest' ? '/browse' : '/listing/new'}
                  variant="contained"
              >
                {view === 'guest' ? 'Browse Listings' : 'Create Listing'}
              </Button>
            </Box>
        ) : (
            <Box className="stays-timeline">
              {completedBookings.map(function(booking, i) {
                const bookingId = getBookingId(booking);
                const otherUser = getOtherUser(booking, view);
                const otherUserName = getOtherUserName(otherUser);
                const myReview = myReviews[bookingId];
                const receivedReview = receivedReviews[bookingId];

                return (
                    <Card
                        key={bookingId}
                        className="stay-card animate-fade-in-up"
                        sx={{
                          mb: 3,
                          animationDelay: `${i * 80}ms`,
                          animationFillMode: 'both'
                        }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Box
                            sx={{
                              display: 'flex',
                              gap: 2.5,
                              flexWrap: { xs: 'wrap', sm: 'nowrap' }
                            }}
                        >
                          <Box
                              component={Link}
                              to={getListingLink(booking)}
                              sx={{
                                width: { xs: '100%', sm: 180 },
                                height: { xs: 180, sm: 130 },
                                borderRadius: 2,
                                overflow: 'hidden',
                                flexShrink: 0,
                                bgcolor: 'grey.100'
                              }}
                          >
                            <img
                                src={getListingImage(booking)}
                                alt="Listing preview"
                                onError={function(event) {
                                  event.currentTarget.onerror = null;
                                  event.currentTarget.src = '/ubc_landscape.png';
                                }}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  display: 'block'
                                }}
                            />
                          </Box>

                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" fontWeight={600} gutterBottom>
                              {getListingTitle(booking)}
                            </Typography>

                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {getListingLocation(booking)}
                            </Typography>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                              <Avatar src={otherUser?.profilePicture} sx={{ width: 32, height: 32 }}>
                                {otherUserName[0]}
                              </Avatar>

                              <Typography variant="body2" fontWeight={500}>
                                {view === 'guest' ? 'Hosted by' : 'Guest'}: {otherUserName}
                              </Typography>
                            </Box>

                            <Typography variant="body2" color="text.secondary">
                              📅 {getDateValue(getCheckIn(booking))} — {getDateValue(getCheckOut(booking))}
                            </Typography>

                            <Divider sx={{ my: 2 }} />

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                {myReview ? (
                                    <>
                                      <Chip
                                          icon={<Star sx={{ fontSize: 16 }} />}
                                          label={`You rated ${myReview.rating}/5`}
                                          color="primary"
                                          variant="outlined"
                                          size="small"
                                      />

                                      <Button
                                          size="small"
                                          variant="text"
                                          onClick={() => openEditReviewDialog(booking, myReview)}
                                          sx={{ borderRadius: 'var(--radius-full)' }}
                                      >
                                        Edit Review
                                      </Button>
                                    </>
                                ) : (
                                    <Button
                                        id={`review-${bookingId}`}
                                        variant="outlined"
                                        size="small"
                                        startIcon={<RateReview />}
                                        onClick={() => openReviewDialog(booking)}
                                        sx={{ borderRadius: 'var(--radius-full)' }}
                                    >
                                      Leave Review
                                    </Button>
                                )}

                                {receivedReview && (
                                    <Chip
                                        icon={<Star sx={{ fontSize: 16 }} />}
                                        label={`They rated you ${receivedReview.rating}/5`}
                                        color="secondary"
                                        variant="outlined"
                                        size="small"
                                    />
                                )}
                              </Box>

                              {myReview && (
                                  <Box
                                      sx={{
                                        bgcolor: 'background.secondary',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        color: 'text.primary',
                                        borderRadius: 2,
                                        p: 1.5
                                      }}
                                  >
                                    <Typography variant="body2" fontWeight={700} sx={{ mb: 0.5 }}>
                                      Your review
                                    </Typography>

                                    <MuiRating
                                        value={myReview.rating}
                                        readOnly
                                        size="small"
                                        sx={{
                                          mb: 0.5,
                                          '& .MuiRating-iconFilled': { color: '#FF5A00' },
                                        }}
                                    />

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        className="stay-review-text"
                                    >
                                      {myReview.text || 'No written comment.'}
                                    </Typography>
                                  </Box>
                              )}

                              {receivedReview && (
                                  <Box
                                      sx={{
                                        bgcolor: 'background.secondary',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        color: 'text.primary',
                                        borderRadius: 2,
                                        p: 1.5
                                      }}
                                  >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
                                      <Typography variant="body2" fontWeight={700}>
                                        Review from {view === 'guest' ? 'host' : 'guest'}
                                      </Typography>

                                      <Button
                                          size="small"
                                          color="error"
                                          variant="outlined"
                                          startIcon={<ReportIcon />}
                                          onClick={() => openReportDialog(receivedReview, `review from ${view === 'guest' ? 'host' : 'guest'}`)}
                                          sx={{ borderRadius: 'var(--radius-full)' }}
                                      >
                                        Report
                                      </Button>
                                    </Box>

                                    <MuiRating
                                        value={receivedReview.rating}
                                        readOnly
                                        size="small"
                                        sx={{
                                          mb: 0.5,
                                          '& .MuiRating-iconFilled': { color: '#FF5A00' },
                                        }}
                                    />

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        className="stay-review-text"
                                    >
                                      {receivedReview.text || 'No written comment.'}
                                    </Typography>
                                  </Box>
                              )}
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                );
              })}
            </Box>
        )}

        <Dialog
            open={reviewDialog.open}
            onClose={closeReviewDialog}
            maxWidth="sm"
            fullWidth
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            {reviewDialog.mode === 'edit' ? 'Edit Review' : 'Leave a Review'}
          </DialogTitle>

          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                {reviewDialog.mode === 'edit'
                    ? 'Update your rating and comment.'
                    : 'How was your experience?'}
              </Typography>

              <MuiRating
                  id="review-rating"
                  value={reviewForm.rating}
                  onChange={(e, v) => setReviewForm({ ...reviewForm, rating: v })}
                  size="large"
                  sx={{ fontSize: '2.5rem' }}
              />

              <TextField
                  id="review-text"
                  fullWidth
                  multiline
                  rows={4}
                  label={reviewDialog.mode === 'edit'
                      ? 'Edit your review'
                      : 'Write your review (optional)'}
                  value={reviewForm.text}
                  onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                  placeholder="Share your experience with the community..."
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
                onClick={closeReviewDialog}
                disabled={submittingReview}
            >
              Cancel
            </Button>

            <Button
                variant="contained"
                onClick={handleSubmitReview}
                disabled={submittingReview || !reviewForm.rating}
            >
              {submittingReview
                  ? 'Saving...'
                  : reviewDialog.mode === 'edit'
                      ? 'Save Changes'
                      : 'Submit Review'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
            open={reportDialog.open}
            onClose={closeReportDialog}
            maxWidth="sm"
            fullWidth
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            Report {reportDialog.label || 'review'}
          </DialogTitle>

          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                Choose why this review should be checked by an admin.
              </Typography>

              <TextField
                  id="report-reason"
                  select
                  label="Reason"
                  value={reportForm.reason}
                  onChange={(event) => setReportForm({
                    ...reportForm,
                    reason: event.target.value
                  })}
                  fullWidth
              >
                {REPORT_REASONS.map(function(reason) {
                  return (
                      <MenuItem key={reason} value={reason}>
                        {reason}
                      </MenuItem>
                  );
                })}
              </TextField>

              <TextField
                  id="report-details"
                  label="Additional details"
                  value={reportForm.details}
                  onChange={(event) => setReportForm({
                    ...reportForm,
                    details: event.target.value
                  })}
                  multiline
                  rows={4}
                  fullWidth
                  placeholder="Explain what an admin should look at..."
              />
            </Box>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
                onClick={closeReportDialog}
                disabled={submittingReport}
            >
              Cancel
            </Button>

            <Button
                variant="contained"
                color="error"
                onClick={handleSubmitReport}
                disabled={submittingReport || !reportForm.reason}
            >
              {submittingReport ? 'Submitting...' : 'Submit Report'}
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
              severity={snackbar.severity}
              variant="filled"
              onClose={() => setSnackbar({ ...snackbar, open: false })}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
  );
}
