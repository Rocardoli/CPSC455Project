import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Tabs, Tab, Card, CardContent, Avatar, Chip, Button,
  LinearProgress, Snackbar, Alert, Divider, IconButton,
} from '@mui/material';
import {
  CheckCircle, Cancel, HourglassEmpty, EventAvailable, Person,
  Star, ArrowForward, Instagram, Facebook, LinkedIn, WhatsApp, Email, Phone
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { getBookingsForGuest, getBookingsForHost, getListingById, getUserById } from '../../data/mockData';
import './Bookings.css';

const STATUS_CONFIG = {
  pending: { color: 'warning', icon: <HourglassEmpty />, label: 'Pending' },
  approved: { color: 'success', icon: <CheckCircle />, label: 'Approved' },
  denied: { color: 'error', icon: <Cancel />, label: 'Denied' },
  completed: { color: 'info', icon: <EventAvailable />, label: 'Completed' },
};

export default function Bookings() {
  const { currentUser } = useAuth();
  const [tab, setTab] = useState(0);
  const [bookingsState, setBookingsState] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const guestBookings = getBookingsForGuest(currentUser?.id);
  const hostBookings = bookingsState || getBookingsForHost(currentUser?.id);

  const handleAction = (bookingId, action) => {
    const updated = (bookingsState || getBookingsForHost(currentUser?.id)).map(b =>
      b.id === bookingId ? { ...b, status: action === 'approve' ? 'approved' : 'denied' } : b
    );
    setBookingsState(updated);
    setSnackbar({
      open: true,
      message: action === 'approve' ? 'Booking approved! Guest has been notified.' : 'Booking denied.',
      severity: action === 'approve' ? 'success' : 'info',
    });
  };

  const groupByStatus = (bookings) => {
    const groups = { pending: [], approved: [], denied: [], completed: [] };
    bookings.forEach(b => groups[b.status]?.push(b));
    return groups;
  };

  const renderBookingCard = (booking, isHost) => {
    const listing = getListingById(booking.listingId);
    const otherUser = getUserById(isHost ? booking.guestId : booking.hostId);
    const status = STATUS_CONFIG[booking.status];

    return (
      <Card key={booking.id} className="booking-card animate-fade-in-up" sx={{ mb: 2 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2.5, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
            {/* Listing Image */}
            {listing && (
              <Box
                component={Link}
                to={`/listing/${listing.id}`}
                sx={{
                  width: { xs: '100%', sm: 140 },
                  height: { xs: 160, sm: 100 },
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
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={600} noWrap>
                    {listing?.title || 'Listing'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {listing?.location.city}, {listing?.location.province}
                  </Typography>
                </Box>
                <Chip
                  icon={status.icon}
                  label={status.label}
                  color={status.color}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Box>

              {/* Other User */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, my: 1.5 }}>
                <Avatar
                  component={Link}
                  to={`/profile/${otherUser?.id}`}
                  src={otherUser?.profilePicture}
                  sx={{ width: 36, height: 36, cursor: 'pointer' }}
                >
                  {otherUser?.firstName?.[0]}
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight={500}>
                    {isHost ? 'Guest' : 'Host'}: {otherUser?.firstName} {otherUser?.lastName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {otherUser?.university}
                  </Typography>
                </Box>
                {isHost && otherUser && (
                  <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
                    <Chip size="small" icon={<Star sx={{ fontSize: 14 }} />} label={`${otherUser.guestRating} guest`} variant="outlined" color="secondary" />
                    <Chip size="small" icon={<Star sx={{ fontSize: 14 }} />} label={`${otherUser.hostRating} host`} variant="outlined" color="primary" />
                  </Box>
                )}
              </Box>

              {/* Dates */}
              <Typography variant="body2" color="text.secondary">
                📅 {new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — {new Date(booking.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </Typography>

              {/* Preference Match */}
              {isHost && booking.preferenceMatch && (
                <Box sx={{ mt: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="caption" fontWeight={600}>Preference Match</Typography>
                    <Typography variant="caption" fontWeight={700} color={booking.preferenceMatch >= 80 ? 'success.main' : booking.preferenceMatch >= 60 ? 'warning.main' : 'error.main'}>
                      {booking.preferenceMatch}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={booking.preferenceMatch}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: 'action.hover',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 3,
                        background: booking.preferenceMatch >= 80
                          ? 'linear-gradient(90deg, #6B7280, #9CA3AF)'
                          : booking.preferenceMatch >= 60
                          ? 'linear-gradient(90deg, #FFB400, #FFC940)'
                          : 'linear-gradient(90deg, #C13515, #FF5A00)',
                      },
                    }}
                  />
                </Box>
              )}

              {/* Message */}
              {booking.message && isHost && booking.status === 'pending' && (
                <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, backgroundColor: 'background.secondary', border: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>Message from guest:</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{booking.message}</Typography>
                </Box>
              )}

              {/* Guest Contact Information for Hosts */}
              {isHost && otherUser && (
                <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, border: '1px dashed', borderColor: 'secondary.main', backgroundColor: 'rgba(0, 166, 153, 0.04)' }}>
                  <Typography variant="caption" color="secondary.main" fontWeight={700} sx={{ display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    🛡️ Guest Contact Info (Shared for stay request)
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {[
                      { label: 'Instagram', value: otherUser.instagram, icon: <Instagram sx={{ fontSize: 14 }} /> },
                      { label: 'Facebook', value: otherUser.facebook, icon: <Facebook sx={{ fontSize: 14 }} /> },
                      { label: 'LinkedIn', value: otherUser.linkedin, icon: <LinkedIn sx={{ fontSize: 14 }} /> },
                      { label: 'WhatsApp', value: otherUser.whatsapp, icon: <WhatsApp sx={{ fontSize: 14 }} /> },
                      { label: 'Phone', value: otherUser.phoneNumber, icon: <Phone sx={{ fontSize: 14 }} /> },
                      { label: 'Email', value: otherUser.email, icon: <Email sx={{ fontSize: 14 }} /> },
                    ].map(({ label, value, icon }) => {
                      if (!value) return null;
                      return (
                        <Chip
                          key={label}
                          icon={icon}
                          label={`${label}: ${value}`}
                          size="small"
                          color="secondary"
                          variant="outlined"
                          sx={{ height: 22, fontSize: '0.7rem', fontWeight: 500 }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              )}

              {/* Actions */}
              {isHost && booking.status === 'pending' && (
                <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
                  <Button
                    id={`approve-${booking.id}`}
                    variant="contained"
                    color="success"
                    size="small"
                    startIcon={<CheckCircle />}
                    onClick={() => handleAction(booking.id, 'approve')}
                    sx={{ borderRadius: 'var(--radius-full)' }}
                  >
                    Approve
                  </Button>
                  <Button
                    id={`deny-${booking.id}`}
                    variant="outlined"
                    color="error"
                    size="small"
                    startIcon={<Cancel />}
                    onClick={() => handleAction(booking.id, 'deny')}
                    sx={{ borderRadius: 'var(--radius-full)' }}
                  >
                    Deny
                  </Button>
                </Box>
              )}

              {!isHost && booking.status === 'pending' && (
                <Alert severity="info" sx={{ mt: 1.5, py: 0 }} icon={<HourglassEmpty fontSize="small" />}>
                  Waiting for host response
                </Alert>
              )}
              {!isHost && booking.status === 'approved' && (
                <Alert severity="success" sx={{ mt: 1.5, py: 0 }} icon={<CheckCircle fontSize="small" />}>
                  Your stay is confirmed!
                </Alert>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  };

  const renderGroup = (bookings, isHost) => {
    const groups = groupByStatus(bookings);
    const order = ['pending', 'approved', 'completed', 'denied'];

    return (
      <Box>
        {order.map((status) => {
          const items = groups[status];
          if (!items || items.length === 0) return null;
          const config = STATUS_CONFIG[status];
          return (
            <Box key={status} sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Chip icon={config.icon} label={`${config.label} (${items.length})`} color={config.color} size="small" />
              </Box>
              {items.map((b) => renderBookingCard(b, isHost))}
            </Box>
          );
        })}
        {bookings.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>No bookings yet</Typography>
            <Button component={Link} to="/browse" variant="contained" sx={{ mt: 1 }}>Browse Listings</Button>
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Box className="page-content container">
      <Typography variant="h3" fontWeight={800} gutterBottom className="animate-fade-in-up">
        Bookings
      </Typography>

      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab id="bookings-guest-tab" label={`As Guest (${guestBookings.length})`} icon={<Person />} iconPosition="start" />
        <Tab id="bookings-host-tab" label={`As Host (${hostBookings.length})`} icon={<EventAvailable />} iconPosition="start" />
      </Tabs>

      {tab === 0 && renderGroup(guestBookings, false)}
      {tab === 1 && renderGroup(hostBookings, true)}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
