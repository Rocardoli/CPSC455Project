import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Collapse } from 'react-collapse';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  LinearProgress,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  HourglassEmpty,
  EventAvailable,
  Person,
  Star,
  Instagram,
  Facebook,
  LinkedIn,
  WhatsApp,
  Email,
  Phone,
} from '@mui/icons-material';

import { useAuth } from '../../context/AuthContext';
import {
  getBookings,
  updateBookingStatus,
} from '../../api/bookingApi';
import {
  getDatabaseUserId,
  getFrontendUserId,
  getFrontendListingId,
} from '../../api/ratingIdMap';

import './Bookings.css';
import { Weight } from '../../options';


const STATUS_CONFIG = {
  pending: {
    color: 'warning',
    icon: <HourglassEmpty />,
    label: 'Pending',
  },

  approved: {
    color: 'success',
    icon: <CheckCircle />,
    label: 'Approved',
  },

  denied: {
    color: 'error',
    icon: <Cancel />,
    label: 'Denied',
  },

  cancelled: {
    color: 'default',
    icon: <Cancel />,
    label: 'Cancelled',
  },

  completed: {
    color: 'info',
    icon: <EventAvailable />,
    label: 'Completed',
  },
};


function getProfileId(user) {
  if (!user?._id) {
    return '';
  }

  return getFrontendUserId(user._id) || user._id;
}


function getListingId(listing) {
  if (!listing?._id) {
    return '';
  }

  return listing.frontendId ||
      getFrontendListingId(listing._id) ||
      listing._id;
}


function formatDate(date) {
  if (!date) {
    return '';
  }

  return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
  );
}

function canMarkCompleted(booking) {
  if (!booking?.checkOut) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkOutDate = new Date(`${booking.checkOut}T00:00:00`);

  return today >= checkOutDate;
}

export default function Bookings() {
  const { currentUser } = useAuth();

  const [tab, setTab] = useState(0);

  const [guestBookings, setGuestBookings] = useState([]);
  const [hostBookings, setHostBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState('');

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });


  const databaseUserId = getDatabaseUserId(currentUser?.id);

  const [isOpen, setIsOpen] = useState({
      'pending': false,
      'approved': false,
      'completed': false,
      'denied': false,
      'cancelled': false,
    });


  async function loadBookings() {
    if (!databaseUserId) {
      setGuestBookings([]);
      setHostBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const [guestResult, hostResult] = await Promise.all([
        getBookings(databaseUserId, 'guest'),
        getBookings(databaseUserId, 'host'),
      ]);

      setGuestBookings(guestResult.bookings || []);
      setHostBookings(hostResult.bookings || []);
    } catch (error) {
      console.error('Could not load bookings', error);

      setSnackbar({
        open: true,
        message: 'Could not load bookings. Please try again.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }


  useEffect(function() {
    loadBookings();
  }, [databaseUserId]);


  async function handleAction(bookingId, status) {
    if (!databaseUserId) {
      return;
    }

    setActionLoadingId(bookingId);

    try {
      await updateBookingStatus(
          bookingId,
          databaseUserId,
          status
      );

      await loadBookings();

      const actionMessages = {
        approved: 'Booking approved! Guest has been notified.',
        denied: 'Booking denied.',
        cancelled: 'Booking cancelled.',
        completed: 'Stay marked as completed. Reviews can now be submitted.',
      };

      setSnackbar({
        open: true,
        message: actionMessages[status] || 'Booking updated.',
        severity: status === 'approved' || status === 'completed'
            ? 'success'
            : 'info',
      });

    } catch (error) {
      console.error('Could not update booking status', error);

      setSnackbar({
        open: true,
        message: error.response?.data?.message ||
            'Could not update this booking.',
        severity: 'error',
      });
    } finally {
      setActionLoadingId('');
    }
  }


  function groupByStatus(bookings) {
    const groups = {
      pending: [],
      approved: [],
      completed: [],
      denied: [],
      cancelled: [],
    };

    bookings.forEach(function(booking) {
      if (groups[booking.status]) {
        groups[booking.status].push(booking);
      }
    });

    return groups;
  }


  function renderBookingCard(booking, isHost) {
    const listing = booking.listing;
    const otherUser = isHost ? booking.guest : booking.host;

    const status = STATUS_CONFIG[booking.status] ||
        STATUS_CONFIG.pending;

    const listingId = getListingId(listing);
    const profileId = getProfileId(otherUser);

    return (
        <Card
            key={booking._id}
            className="booking-card animate-fade-in-up"
            sx={{ mb: 2 }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box
                sx={{
                  display: 'flex',
                  gap: 2.5,
                  flexWrap: { xs: 'wrap', sm: 'nowrap' },
                }}
            >
              {listing && (
                  <Box
                      component={Link}
                      to={`/listing/${listingId}`}
                      sx={{
                        width: { xs: '100%', sm: 140 },
                        height: { xs: 160, sm: 100 },
                        borderRadius: 2,
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                  >
                    <img
                        src={listing.images?.[0] || '/ubc_landscape.png'}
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
              )}

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      mb: 1,
                    }}
                >
                  <Box>
                    <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        noWrap
                    >
                      {listing?.title || 'Listing'}
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                      {listing?.location?.city || 'Unknown city'}
                      {listing?.location?.province
                          ? `, ${listing.location.province}`
                          : ''}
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

                <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      my: 1.5,
                    }}
                >
                  <Avatar
                      component={Link}
                      to={`/profile/${profileId}`}
                      src={otherUser?.profilePicture}
                      sx={{
                        width: 36,
                        height: 36,
                        cursor: 'pointer',
                      }}
                  >
                    {otherUser?.name?.[0]}
                  </Avatar>

                  <Box>
                    <Typography
                        variant="body2"
                        fontWeight={500}
                    >
                      {isHost ? 'Guest' : 'Host'}: {otherUser?.name || 'User'}
                    </Typography>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                      {otherUser?.university || ''}
                    </Typography>
                  </Box>

                  {isHost && otherUser && (
                      <Box
                          sx={{
                            ml: 'auto',
                            display: 'flex',
                            gap: 1,
                          }}
                      >
                        <Chip
                            size="small"
                            icon={<Star sx={{ fontSize: 14 }} />}
                            label={`${otherUser.rating || 0} guest`}
                            variant="outlined"
                            color="secondary"
                        />
                      </Box>
                  )}
                </Box>

                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                  📅 {formatDate(booking.checkIn)} — {formatDate(booking.checkOut)}
                </Typography>

                {isHost && booking.unmetPreferences.filter((p) => p.weight == Weight.REQUIRED).length != 0 && 
                booking.status === "pending" && (
                    <Box
                        sx={{
                          mt: 1.5,
                          p: 1.5,
                          borderRadius: 2,
                          backgroundColor: 'background.secondary',
                          border: '1px solid',
                          borderColor: 'divider',
                        }}
                    >
                      <Typography
                          variant="caption"
                          color="text.secondary"
                          fontWeight={600}
                      >
                        Unmet Requirements:
                      </Typography>

                      {booking.unmetPreferences.filter((p) => p.weight == Weight.REQUIRED).map((p) => {
                        return (
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {p.message}
                          </Typography>
                        )
                        })
                      }
                    </Box>
                )
                }

                {isHost && booking.unmetPreferences.filter((p) => p.weight == Weight.PREFERRED).length != 0 && 
                booking.status === "pending" && (
                    <Box
                        sx={{
                          mt: 1.5,
                          p: 1.5,
                          borderRadius: 2,
                          backgroundColor: 'background.secondary',
                          border: '1px solid',
                          borderColor: 'divider',
                        }}
                    >
                      <Typography
                          variant="caption"
                          color="text.secondary"
                          fontWeight={600}
                      >
                        Unmet Preferences:
                      </Typography>

                      {booking.unmetPreferences.filter((p) => p.weight == Weight.PREFERRED).map((p) => {
                        return (
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {p.message}
                          </Typography>
                        )
                        })
                      }
                    </Box>
                )
                }

                {booking.message &&
                    isHost &&
                    booking.status === 'pending' && (
                        <Box
                            sx={{
                              mt: 1.5,
                              p: 1.5,
                              borderRadius: 2,
                              backgroundColor: 'background.secondary',
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                        >
                          <Typography
                              variant="caption"
                              color="text.secondary"
                              fontWeight={600}
                          >
                            Message from guest:
                          </Typography>

                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {booking.message}
                          </Typography>
                        </Box>
                    )}

                {isHost &&
                    otherUser &&
                    booking.status !== 'denied' &&
                    booking.status !== 'cancelled' && (
                        <Box
                            sx={{
                              mt: 1.5,
                              p: 1.5,
                              borderRadius: 2,
                              border: '1px dashed',
                              borderColor: 'secondary.main',
                              backgroundColor: 'rgba(0, 166, 153, 0.04)',
                            }}
                        >
                          <Typography
                              variant="caption"
                              color="secondary.main"
                              fontWeight={700}
                              sx={{
                                display: 'block',
                                mb: 1,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                              }}
                          >
                            Guest Contact Info
                          </Typography>

                          <Box
                              sx={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 1,
                              }}
                          >
                            {[
                              {
                                label: 'Instagram',
                                value: otherUser.instagram,
                                icon: <Instagram sx={{ fontSize: 14 }} />,
                              },
                              {
                                label: 'Facebook',
                                value: otherUser.facebook,
                                icon: <Facebook sx={{ fontSize: 14 }} />,
                              },
                              {
                                label: 'LinkedIn',
                                value: otherUser.linkedin,
                                icon: <LinkedIn sx={{ fontSize: 14 }} />,
                              },
                              {
                                label: 'WhatsApp',
                                value: otherUser.whatsapp,
                                icon: <WhatsApp sx={{ fontSize: 14 }} />,
                              },
                              {
                                label: 'Phone',
                                value: otherUser.phoneNumber,
                                icon: <Phone sx={{ fontSize: 14 }} />,
                              },
                              {
                                label: 'Email',
                                value: otherUser.email,
                                icon: <Email sx={{ fontSize: 14 }} />,
                              },
                            ].map(function(item) {
                              if (!item.value) {
                                return null;
                              }

                              return (
                                  <Chip
                                      key={item.label}
                                      icon={item.icon}
                                      label={`${item.label}: ${item.value}`}
                                      size="small"
                                      color="secondary"
                                      variant="outlined"
                                      sx={{
                                        height: 22,
                                        fontSize: '0.7rem',
                                        fontWeight: 500,
                                      }}
                                  />
                              );
                            })}
                          </Box>
                        </Box>
                    )}

                {isHost && booking.status === 'pending' && (
                    <Box
                        sx={{
                          display: 'flex',
                          gap: 1.5,
                          mt: 2,
                        }}
                    >
                      <Button
                          id={`approve-${booking._id}`}
                          variant="contained"
                          color="success"
                          size="small"
                          startIcon={<CheckCircle />}
                          disabled={actionLoadingId === booking._id}
                          onClick={() => handleAction(booking._id, 'approved')}
                          sx={{
                            borderRadius: 'var(--radius-full)',
                          }}
                      >
                        Approve
                      </Button>

                      <Button
                          id={`deny-${booking._id}`}
                          variant="outlined"
                          color="error"
                          size="small"
                          startIcon={<Cancel />}
                          disabled={actionLoadingId === booking._id}
                          onClick={() => handleAction(booking._id, 'denied')}
                          sx={{
                            borderRadius: 'var(--radius-full)',
                          }}
                      >
                        Deny
                      </Button>
                    </Box>
                )}

                {isHost && booking.status === 'approved' && (
                    <Box
                        sx={{
                          display: 'flex',
                          gap: 1.5,
                          mt: 2,
                          alignItems: 'center',
                          flexWrap: 'wrap',
                        }}
                    >
                      <Alert
                          severity="success"
                          sx={{ py: 0 }}
                          icon={<CheckCircle fontSize="small" />}
                      >
                        Stay approved
                      </Alert>

                      <Button
                          id={`complete-${booking._id}`}
                          variant="contained"
                          color="primary"
                          size="small"
                          startIcon={<EventAvailable />}
                          disabled={
                              actionLoadingId === booking._id ||
                              !canMarkCompleted(booking)
                          }
                          onClick={() => handleAction(booking._id, 'completed')}
                          sx={{
                            borderRadius: 'var(--radius-full)',
                          }}
                      >
                        Mark Completed
                      </Button>

                      {!canMarkCompleted(booking) && (
                          <Typography
                              variant="caption"
                              color="text.secondary"
                          >
                            This stay can be marked completed after the check-out date.
                          </Typography>
                      )}

                    </Box>
                )}

                {!isHost && booking.status === 'pending' && (
                    <Box sx={{ mt: 1.5 }}>
                      <Alert
                          severity="info"
                          sx={{ py: 0 }}
                          icon={<HourglassEmpty fontSize="small" />}
                      >
                        Waiting for host response
                      </Alert>

                      <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          startIcon={<Cancel />}
                          disabled={actionLoadingId === booking._id}
                          onClick={() => handleAction(booking._id, 'cancelled')}
                          sx={{
                            mt: 1.5,
                            borderRadius: 'var(--radius-full)',
                          }}
                      >
                        Cancel Request
                      </Button>
                    </Box>
                )}

                {!isHost && booking.status === 'approved' && (
                    <Box sx={{ mt: 1.5 }}>
                      <Alert
                          severity="success"
                          sx={{ py: 0 }}
                          icon={<CheckCircle fontSize="small" />}
                      >
                        Your stay is confirmed!
                      </Alert>

                      <Button
                          variant="outlined"
                          color="error"
                          size="small"
                          startIcon={<Cancel />}
                          disabled={actionLoadingId === booking._id}
                          onClick={() => handleAction(booking._id, 'cancelled')}
                          sx={{
                            mt: 1.5,
                            borderRadius: 'var(--radius-full)',
                          }}
                      >
                        Cancel Booking
                      </Button>
                    </Box>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
    );
  }


  function renderGroup(bookings, isHost) {
    const groups = groupByStatus(bookings);

    const order = [
      'pending',
      'approved',
      'completed',
      'denied',
      'cancelled',
    ];

    return (
        <Box>
          {order.map(function(status) {
            const items = groups[status];

            if (!items || items.length === 0) {
              return null;
            }

            const config = STATUS_CONFIG[status];

            return (
                <Box key={status} sx={{ mb: 4 }}>
                  <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 2,
                      }}
                  >
                    <Chip
                        icon={config.icon}
                        label={`${config.label} (${items.length})`}
                        color={config.color}
                        size="small"
                    />
                  </Box>

                  <button
                    onClick={() => setIsOpen({...isOpen, [status]: !isOpen[status]})}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#FF5A00',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      marginBottom: '10px'
                    }}
                  >
                    {isOpen[status] ? 'Collapse' : 'Expand'}
                  </button>

                  <Collapse isOpened={isOpen[status]}>
                    <div style={{
                      padding: '20px',
                      backgroundColor: '#f8f9fa',
                      border: '1px solid #ddd',
                      borderRadius: '4px'
                    }}>
                      {items.map(function(booking) {
                        return renderBookingCard(booking, isHost);
                      })}
                    </div>
                  </Collapse>
                </Box>
            );
          }    
          )}

          {!loading && bookings.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography
                    variant="h6"
                    color="text.secondary"
                    gutterBottom
                >
                  No bookings yet
                </Typography>

                <Button
                    component={Link}
                    to="/browse"
                    variant="contained"
                    sx={{ mt: 1 }}
                >
                  Browse Listings
                </Button>
              </Box>
          )}
        </Box>
    );
  }


  if (loading) {
    return (
        <Box
            className="page-content container"
            sx={{ py: 8 }}
        >
          <Typography color="text.secondary">
            Loading bookings...
          </Typography>
        </Box>
    );
  }


  return (
      <Box className="page-content container">
        <Typography
            variant="h3"
            fontWeight={800}
            gutterBottom
            className="animate-fade-in-up"
        >
          Bookings
        </Typography>

        <Tabs
            value={tab}
            onChange={(event, value) => setTab(value)}
            sx={{
              mb: 3,
              borderBottom: 1,
              borderColor: 'divider',
            }}
        >
          <Tab
              id="bookings-guest-tab"
              label={`As Guest (${guestBookings.length})`}
              icon={<Person />}
              iconPosition="start"
          />

          <Tab
              id="bookings-host-tab"
              label={`As Host (${hostBookings.length})`}
              icon={<EventAvailable />}
              iconPosition="start"
          />
        </Tabs>

        {tab === 0 && renderGroup(guestBookings, false)}
        {tab === 1 && renderGroup(hostBookings, true)}

        <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => {
              setSnackbar({
                ...snackbar,
                open: false,
              });
            }}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'center',
            }}
        >
          <Alert
              severity={snackbar.severity}
              variant="filled"
              onClose={() => {
                setSnackbar({
                  ...snackbar,
                  open: false,
                });
              }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
  );
}