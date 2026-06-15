import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, ToggleButtonGroup, ToggleButton, Card, CardContent,
  Avatar, Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Rating as MuiRating, Snackbar, Alert, Divider,
} from '@mui/material';
import {
  Star, RateReview, Visibility, FlightTakeoff, HomeWork,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { bookings, reviews, getListingById, getUserById } from '../../data/mockData';
import './PastStays.css';

export default function PastStays() {
  const { currentUser } = useAuth();
  const [view, setView] = useState('guest');
  const [reviewDialog, setReviewDialog] = useState({ open: false, booking: null });
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  const completedBookings = bookings.filter(b =>
    b.status === 'completed' &&
    (view === 'guest' ? b.guestId === currentUser?.id : b.hostId === currentUser?.id)
  );

  const hasReview = (booking) => {
    const type = view === 'guest' ? 'guest-to-host' : 'host-to-guest';
    return reviews.some(r =>
      r.reviewerId === currentUser?.id &&
      r.revieweeId === (view === 'guest' ? booking.hostId : booking.guestId) &&
      r.type === type
    );
  };

  const getReview = (booking) => {
    const type = view === 'guest' ? 'guest-to-host' : 'host-to-guest';
    return reviews.find(r =>
      r.reviewerId === currentUser?.id &&
      r.revieweeId === (view === 'guest' ? booking.hostId : booking.guestId) &&
      r.type === type
    );
  };

  const getReceivedReview = (booking) => {
    const type = view === 'guest' ? 'host-to-guest' : 'guest-to-host';
    return reviews.find(r =>
      r.revieweeId === currentUser?.id &&
      r.reviewerId === (view === 'guest' ? booking.hostId : booking.guestId) &&
      r.type === type
    );
  };

  const handleSubmitReview = () => {
    setReviewDialog({ open: false, booking: null });
    setReviewForm({ rating: 5, text: '' });
    setSnackbar({ open: true, message: 'Review submitted! Thank you for your feedback.' });
  };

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

      {completedBookings.length === 0 ? (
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
          {completedBookings.map((booking, i) => {
            const listing = getListingById(booking.listingId);
            const otherUser = getUserById(view === 'guest' ? booking.hostId : booking.guestId);
            const reviewed = hasReview(booking);
            const myReview = getReview(booking);
            const receivedReview = getReceivedReview(booking);

            return (
              <Card
                key={booking.id}
                className="stay-card animate-fade-in-up"
                sx={{ mb: 3, animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', gap: 2.5, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                    {/* Listing Image */}
                    {listing && (
                      <Box
                        component={Link}
                        to={`/listing/${listing.id}`}
                        sx={{
                          width: { xs: '100%', sm: 180 },
                          height: { xs: 180, sm: 130 },
                          borderRadius: 2,
                          overflow: 'hidden',
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Box>
                    )}

                    {/* Content */}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" fontWeight={600} gutterBottom>
                        {listing?.title || 'Listing'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {listing?.location.city}, {listing?.location.province}
                      </Typography>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                        <Avatar src={otherUser?.profilePicture} sx={{ width: 32, height: 32 }}>
                          {otherUser?.firstName?.[0]}
                        </Avatar>
                        <Typography variant="body2" fontWeight={500}>
                          {view === 'guest' ? 'Hosted by' : 'Guest'}: {otherUser?.firstName} {otherUser?.lastName}
                        </Typography>
                      </Box>

                      <Typography variant="body2" color="text.secondary">
                        📅 {new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — {new Date(booking.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Typography>

                      <Divider sx={{ my: 2 }} />

                      {/* Reviews */}
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        {/* Your review */}
                        {reviewed && myReview ? (
                          <Chip
                            icon={<Star sx={{ fontSize: 16 }} />}
                            label={`You rated ${myReview.rating}/5`}
                            color="primary"
                            variant="outlined"
                            size="small"
                          />
                        ) : (
                          <Button
                            id={`review-${booking.id}`}
                            variant="outlined"
                            size="small"
                            startIcon={<RateReview />}
                            onClick={() => setReviewDialog({ open: true, booking })}
                            sx={{ borderRadius: 'var(--radius-full)' }}
                          >
                            Leave Review
                          </Button>
                        )}

                        {/* Received review */}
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
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {/* Review Dialog */}
      <Dialog
        open={reviewDialog.open}
        onClose={() => setReviewDialog({ open: false, booking: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Leave a Review</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, pt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              How was your experience?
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
              label="Write your review (optional)"
              value={reviewForm.text}
              onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
              placeholder="Share your experience with the community..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setReviewDialog({ open: false, booking: null })}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitReview}>Submit Review</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
