import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import axios from "axios";
import {
  Box,
  Typography,
  Avatar,
  Button,
  Chip,
  Card,
  CardContent,
  CardMedia,
  Tabs,
  Tab,
  Rating,
  Tooltip,
  IconButton,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Snackbar,
  Alert,
  Divider,
  FormControlLabel,
  Switch,
  InputAdornment,
} from '@mui/material';
import {
  Edit,
  Save,
  Close,
  ContentCopy,
  Verified as VerifiedIcon,
  Email,
  School,
  Phone,

  CalendarMonth,
  AccessTime,
  Wc,
  Translate,
  Star,
  StarBorder,
  Info,
  Message,
  Settings,
  Person,
  PersonOutlined as PersonOutline,
  Home,
  RateReview,
  ArrowForward,
  CheckCircle,
  Cancel,
  Group,
  Link as LinkIcon,
  Instagram,
  Facebook,
  LinkedIn,
  WhatsApp,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import {
  getUserById,
  getListingsByHost,
  getReferredUsers,
  getReferrer,
  bookings,
} from '../../data/mockData';
import './Profile.css';

import { getListingRating, getUserRatings } from '../../api/ratingApi';
import { getListingReviews, getUserReviews } from '../../api/reviewApi';
import { getListingsByHost as getApiListingsByHost } from '../../api/listingApi';
import { getListingImages } from '../../data/listingImages';

import { getDatabaseUserId, getFrontendUserId } from '../../api/ratingIdMap';


async function loadUserReviews(databaseUserId, setReviewsForUser) {
  if (!databaseUserId) {
    setReviewsForUser([]);
    return;
  }

  try {
    const reviews = await getUserReviews(databaseUserId);

    setReviewsForUser(reviews);
  } catch (error) {
    console.error('Could not load user reviews', error);
    setReviewsForUser([]);
  }
}


async function loadUserRatings(databaseUserId, setUserRatings) {
  if (!databaseUserId) {

    setUserRatings(null);
    return;
  }

  try {
    const ratings = await getUserRatings(databaseUserId);

    console.log('User ratings from backend:', ratings);
    setUserRatings(ratings);
  } catch (error) {
    console.error('Could not load user ratings', error);
    setUserRatings(null);
  }
}

async function loadHostListings(databaseUserId, fallbackListings, setHostListings) {
  if (!databaseUserId) {
    setHostListings(fallbackListings);
    return;
  }

  try {
    const result = await getApiListingsByHost(databaseUserId);

    setHostListings(result.listings || []);
  } catch (error) {
    console.error('Could not load host listings', error);
    setHostListings(fallbackListings);
  }
}


function normalizeProfileUser(profile) {
  if (!profile) {
    return null;
  }

  const userId =
      profile.id ||
      profile._id ||
      profile.uid ||
      '';

  return {
    ...profile,

    id: userId.toString(),
    _id: userId.toString(),
    uid: userId.toString(),

    firstName:
        profile.firstName ||
        profile.firstname ||
        'User',

    lastName:
        profile.lastName ||
        profile.lastname ||
        '',

    email: profile.email || '',
    university: profile.university || '',
    profilePicture: profile.profilePicture || '',
    bio: profile.bio || '',
    gender: profile.gender || '',

    languages: Array.isArray(profile.languages)
        ? profile.languages
        : [],

    phoneNumber: profile.phoneNumber || '',

    guestRating: Number(profile.guestRating ?? 0),

    guestReviewCount: Number(
        profile.guestReviewCount ??
        profile.guestRatingCount ??
        0
    ),

    hostRating: Number(profile.hostRating ?? 0),

    hostReviewCount: Number(
        profile.hostReviewCount ??
        profile.hostRatingCount ??
        0
    ),

    verified: {
      email: Boolean(profile.email),
      university: Boolean(profile.university),
      phone: false,
      ...(profile.verified || {})
    },

    joinedDate:
        profile.joinedDate ||
        profile.joinDate ||
        new Date(),

    lastActive:
        profile.lastActive ||
        new Date(),

    referralCode: profile.referralCode || '',

    instagram: profile.instagram || '',
    facebook: profile.facebook || '',
    linkedin: profile.linkedin || '',
    whatsapp: profile.whatsapp || '',

    privacy: {
      showInstagram: true,
      showFacebook: false,
      showLinkedin: true,
      showWhatsapp: true,
      showPhone: false,
      showEmail: true,
      ...(profile.privacy || {})
    }
  };
}

function isGuestReview(review) {
  return review.reviewType === 'host-to-guest';
}

function isHostReview(review) {
  return review.reviewType === 'guest-to-host';
}

async function getUserData(userId) {
  const r = await axios.get("http://localhost:8080/api/user/data", {
    params: { id: userId },
  });
  return normalizeProfileUser(r.data);
}

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const frontendProfileId = getFrontendUserId(id) || id;

  const currentUserId =
      currentUser?.id ||
      currentUser?._id ||
      currentUser?.uid ||
      '';

  const mappedDatabaseId =
      getDatabaseUserId(frontendProfileId) ||
      id;

  const isOwnProfile =
      currentUserId === id ||
      currentUserId === frontendProfileId ||
      currentUserId === mappedDatabaseId;

  const [user, setUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (isOwnProfile && currentUser) {
        const profile = normalizeProfileUser(currentUser);
        if (!cancelled) {
          setUser(profile);
        }
        return;
      }

      try {
        const profile = await getUserData(mappedDatabaseId);
        if (!cancelled) {
          setUser(profile);
        }
      } catch (error) {
        console.error('Could not load profile', error);
        if (!cancelled) {
          setUser(null);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [currentUser, id, isOwnProfile]);

  // State
  const [mainTab, setMainTab] = useState(0);
  const [reviewSubTab, setReviewSubTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Edit form state
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    gender: '',
    languages: '',
    instagram: '',
    facebook: '',
    linkedin: '',
    whatsapp: '',
    phoneNumber: '',
    email: '',
    showInstagram: true,
    showFacebook: false,
    showLinkedin: true,
    showWhatsapp: true,
    showPhone: false,
    showEmail: true,
  });

  useEffect(() => {
    if (!user) {
      return;
    }

    setEditForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      bio: user.bio || '',
      gender: user.gender || '',
      languages: Array.isArray(user.languages) ? user.languages.join(', ') : '',
      instagram: user.instagram || '',
      facebook: user.facebook || '',
      linkedin: user.linkedin || '',
      whatsapp: user.whatsapp || '',
      phoneNumber: user.phoneNumber || '',
      email: user.email || '',
      showInstagram: user.privacy?.showInstagram ?? true,
      showFacebook: user.privacy?.showFacebook ?? false,
      showLinkedin: user.privacy?.showLinkedin ?? true,
      showWhatsapp: user.privacy?.showWhatsapp ?? true,
      showPhone: user.privacy?.showPhone ?? false,
      showEmail: user.privacy?.showEmail ?? true,
    });
  }, [user]);

  // Data
  const mockListings = useMemo(() => getListingsByHost(frontendProfileId), [frontendProfileId]);
  const [listings, setListings] = useState(mockListings);
  const [reviewsForUser, setReviewsForUser] = useState([]);
  const [userRatings, setUserRatings] = useState(null);

  const databaseUserId = isOwnProfile
      ? currentUserId
      : mappedDatabaseId;

  useEffect(function() {
    setListings(mockListings);

    loadHostListings(
        databaseUserId,
        mockListings,
        setListings
    );

    loadUserReviews(databaseUserId, setReviewsForUser);

    loadUserRatings(databaseUserId, setUserRatings);
  }, [databaseUserId, mockListings]);

  const referredUsers = useMemo(() => getReferredUsers(frontendProfileId), [frontendProfileId]);
  const referrer = useMemo(() => getReferrer(frontendProfileId), [frontendProfileId]);

  const guestReviews = reviewsForUser.filter(isGuestReview);
  const hostReviews = reviewsForUser.filter(isHostReview);

  const guestRating = userRatings
      ? userRatings.guestRating
      : user?.guestRating ?? 0;

  const guestReviewCount = userRatings
      ? userRatings.guestRatingCount
      : user?.guestReviewCount ?? 0;

  const hostRating = userRatings
      ? userRatings.hostRating
      : user?.hostRating ?? 0;

  const hostReviewCount = userRatings
      ? userRatings.hostRatingCount
      : user?.hostReviewCount ?? 0;


  const handleStartEdit = () => {
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      bio: user.bio,
      gender: user.gender,
      languages: Array.isArray(user.languages) ? user.languages.join(', ') : '',
      instagram: user.instagram || '',
      facebook: user.facebook || '',
      linkedin: user.linkedin || '',
      whatsapp: user.whatsapp || '',
      phoneNumber: user.phoneNumber || '',
      email: user.email || '',
      showInstagram: user.privacy?.showInstagram ?? true,
      showFacebook: user.privacy?.showFacebook ?? false,
      showLinkedin: user.privacy?.showLinkedin ?? true,
      showWhatsapp: user.privacy?.showWhatsapp ?? true,
      showPhone: user.privacy?.showPhone ?? false,
      showEmail: user.privacy?.showEmail ?? true,
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    user.firstName = editForm.firstName;
    user.lastName = editForm.lastName;
    user.bio = editForm.bio;
    user.gender = editForm.gender;
    user.languages = editForm.languages.split(',').map(l => l.trim()).filter(Boolean);
    user.instagram = editForm.instagram;
    user.facebook = editForm.facebook;
    user.linkedin = editForm.linkedin;
    user.whatsapp = editForm.whatsapp;
    user.phoneNumber = editForm.phoneNumber;
    user.email = editForm.email;
    user.privacy = {
      showInstagram: editForm.showInstagram,
      showFacebook: editForm.showFacebook,
      showLinkedin: editForm.showLinkedin,
      showWhatsapp: editForm.showWhatsapp,
      showPhone: editForm.showPhone,
      showEmail: editForm.showEmail,
    };
    setIsEditing(false);
    setSnackbar({ open: true, message: 'Profile updated successfully!', severity: 'success' });
  };

  const handleCopyReferralCode = () => {
    navigator.clipboard?.writeText(user.referralCode);
    setSnackbar({ open: true, message: 'Referral code copied!', severity: 'success' });
  };

  const verificationItems = [
    { key: 'email', label: 'Email', icon: <Email fontSize="small" />, verified: user?.verified?.email },
    { key: 'university', label: 'University', icon: <School fontSize="small" />, verified: user?.verified?.university },
    { key: 'phone', label: 'Phone', icon: <Phone fontSize="small" />, verified: user?.verified?.phone },
  ];

  const hasStayRequest = useMemo(() => {
    if (!currentUser || isOwnProfile || !user) return false;
    return bookings.some(
      (b) => b.hostId === currentUser.id && b.guestId === user.id && (b.status === 'pending' || b.status === 'approved')
    );
  }, [currentUser, user?.id, isOwnProfile]);

  if (!user) {
    return (
      <Box className="profile-page">
        <Box className="empty-state">
          <PersonOutline sx={{ fontSize: 80 }} className="empty-state-icon" />
          <Typography variant="h5" sx={{ mb: 1 }}>User not found</Typography>
          <Typography className="empty-state-text">
            The user you\'re looking for doesn\'t exist.
          </Typography>
          <Button
            id="profile-back-home-btn"
            variant="contained"
            onClick={() => navigate('/')}
            sx={{ mt: 3 }}
          >
            Go Home
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="profile-page">
      {/* ===== PROFILE HEADER ===== */}
      <section className="profile-header" aria-label="Profile header">
        <div className="profile-header-avatar-section">
          <div className="profile-avatar">
            <Avatar
              id="profile-avatar"
              src={user.profilePicture}
              alt={`${user.firstName} ${user.lastName}`}
              sx={{
                width: 120,
                height: 120,
                border: '4px solid',
                borderColor: 'primary.main',
                boxShadow: '0 4px 20px rgba(255, 56, 92, 0.2)',
              }}
            >
              {user.firstName[0]}
            </Avatar>
            {user.verified?.university && (
              <div className="verified-ring">
                <VerifiedIcon sx={{ fontSize: 16, color: '#fff' }} />
              </div>
            )}
          </div>
        </div>

        <div className="profile-header-info">
          {isEditing ? (
            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
              <TextField
                id="edit-first-name"
                label="First Name"
                value={editForm.firstName}
                onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                size="small"
                sx={{ flex: 1, minWidth: 140 }}
              />
              <TextField
                id="edit-last-name"
                label="Last Name"
                value={editForm.lastName}
                onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                size="small"
                sx={{ flex: 1, minWidth: 140 }}
              />
            </Box>
          ) : (
            <h1 className="profile-name">{user.firstName} {user.lastName}</h1>
          )}

          <div className="profile-university">
            <School sx={{ fontSize: 18 }} />
            <span>{user.university}</span>
            {user.verified?.university && (
              <Chip
                icon={<VerifiedIcon sx={{ fontSize: 14 }} />}
                label="Verified Student"
                size="small"
                color="secondary"
                variant="outlined"
                sx={{ height: 24, fontSize: '0.7rem' }}
              />
            )}
          </div>

          <div className="profile-meta">
            <div className="profile-meta-item">
              <CalendarMonth sx={{ fontSize: 16 }} />
              <span>Joined {dayjs(user.joinedDate).format('MMMM YYYY')}</span>
            </div>
            <div className="profile-meta-item">
              <AccessTime sx={{ fontSize: 16 }} />
              <span>Active {dayjs(user.lastActive).fromNow?.() || dayjs(user.lastActive).format('MMM D, YYYY')}</span>
            </div>
            {!isEditing && (
              <div className="profile-meta-item">
                <Wc sx={{ fontSize: 16 }} />
                <span>{user.gender}</span>
              </div>
            )}
          </div>

          {isEditing ? (
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel id="edit-gender-label">Gender</InputLabel>
                <Select
                  id="edit-gender"
                  labelId="edit-gender-label"
                  value={editForm.gender}
                  label="Gender"
                  onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Non-binary">Non-binary</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
              <TextField
                id="edit-languages"
                label="Languages (comma separated)"
                value={editForm.languages}
                onChange={(e) => setEditForm({ ...editForm, languages: e.target.value })}
                size="small"
                sx={{ flex: 1, minWidth: 200 }}
              />
            </Box>
          ) : (
            <div className="profile-languages">
              {user.languages.map((lang) => (
                <Chip
                  key={lang}
                  icon={<Translate sx={{ fontSize: 14 }} />}
                  label={lang}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: 'divider',
                    '&:hover': { borderColor: 'primary.main', backgroundColor: 'rgba(255,56,92,0.04)' },
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="profile-header-actions">
          {isOwnProfile ? (
            isEditing ? (
              <>
                <Button
                  id="profile-save-btn"
                  variant="contained"
                  color="primary"
                  startIcon={<Save />}
                  onClick={handleSaveEdit}
                >
                  Save
                </Button>
                <Button
                  id="profile-cancel-btn"
                  variant="outlined"
                  startIcon={<Close />}
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  id="profile-edit-btn"
                  variant="contained"
                  startIcon={<Edit />}
                  onClick={handleStartEdit}
                  sx={{
                    background: 'linear-gradient(135deg, #FF5A00, #D44B00)',
                    '&:hover': { background: 'linear-gradient(135deg, #D44B00, #B84100)' },
                  }}
                >
                  Edit Profile
                </Button>
                <Button
                  id="profile-settings-btn"
                  variant="outlined"
                  startIcon={<Settings />}
                  component={Link}
                  to="/settings"
                >
                  Settings
                </Button>
              </>
            )
          ) : (
            <Button
              id="profile-contact-btn"
              variant="contained"
              startIcon={<Message />}
              disabled
              sx={{ opacity: 0.8 }}
            >
              Contact
            </Button>
          )}
        </div>
      </section>

      {/* ===== DUAL RATING SECTION ===== */}
      <section className="dual-rating-section" aria-label="User ratings">
        <div className="rating-card rating-card--guest animate-fade-in-up">
          <div className="rating-card-label">★ Guest Rating</div>
          <div className="rating-card-value">
            {guestRating.toFixed(1)}
            <span className="rating-card-denominator"> / 5</span>
          </div>
          <div className="rating-card-stars">
            <Rating
              id="guest-rating-stars"
              value={guestRating}
              precision={0.1}
              readOnly
              size="large"
              sx={{
                '& .MuiRating-iconFilled': { color: '#6B7280' },
                '& .MuiRating-iconHover': { color: '#9CA3AF' },
              }}
            />
          </div>
          <div className="rating-card-reviews">
            {guestReviewCount} review{guestReviewCount !== 1 ? 's' : ''}
          </div>
        </div>

        <div className="rating-card rating-card--host animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="rating-card-label">★ Host Rating</div>
          <div className="rating-card-value">
            {hostRating.toFixed(1)}
            <span className="rating-card-denominator"> / 5</span>
          </div>
          <div className="rating-card-stars">
            <Rating
              id="host-rating-stars"
              value={hostRating}
              precision={0.1}
              readOnly
              size="large"
              sx={{
                '& .MuiRating-iconFilled': { color: '#FF5A00' },
                '& .MuiRating-iconHover': { color: '#FF7B33' },
              }}
            />
          </div>
          <div className="rating-card-reviews">
            {hostReviewCount} review{hostReviewCount !== 1 ? 's' : ''}
          </div>
        </div>
      </section>

      {/* ===== VERIFICATION BADGES ===== */}
      <section className="verification-section" aria-label="Verification badges">
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Verification
        </Typography>
        <div className="verification-grid">
          {verificationItems.map((item) => (
            <div
              key={item.key}
              className={`verification-item ${
                item.verified ? 'verification-item--verified' : 'verification-item--unverified'
              }`}
            >
              <span className="verification-icon">{item.icon}</span>
              <span className="verification-label">{item.label}</span>
              {item.verified ? (
                <CheckCircle sx={{ fontSize: 18, color: '#6B7280', ml: 'auto' }} />
              ) : (
                <Cancel sx={{ fontSize: 18, color: 'text.disabled', ml: 'auto' }} />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== CONTACT INFORMATION ===== */}
      <section className="verification-section" aria-label="Contact Information">
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Contact Information
        </Typography>

        {hasStayRequest && (
          <Alert severity="info" sx={{ mb: 2 }}>
            🛡️ <strong>Host Access Granted:</strong> Contact details are shared because you have a stay request from {user.firstName}.
          </Alert>
        )}

        {isEditing ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[
              { field: 'instagram', label: 'Instagram Username', icon: <Instagram />, toggle: 'showInstagram' },
              { field: 'facebook', label: 'Facebook Username', icon: <Facebook />, toggle: 'showFacebook' },
              { field: 'linkedin', label: 'LinkedIn Username', icon: <LinkedIn />, toggle: 'showLinkedin' },
              { field: 'whatsapp', label: 'WhatsApp Number', icon: <WhatsApp />, toggle: 'showWhatsapp' },
              { field: 'phoneNumber', label: 'Phone Number', icon: <Phone />, toggle: 'showPhone' },
              { field: 'email', label: 'Email Address', icon: <Email />, toggle: 'showEmail' },
            ].map(({ field, label, icon, toggle }) => (
              <Box key={field} sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                  id={`edit-${field}`}
                  label={label}
                  value={editForm[field]}
                  onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
                  size="small"
                  sx={{ flex: 1, minWidth: 200 }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
                  }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      id={`edit-toggle-${field}`}
                      checked={editForm[toggle]}
                      onChange={(e) => setEditForm({ ...editForm, [toggle]: e.target.checked })}
                      color="primary"
                    />
                  }
                  label="Visible"
                />
              </Box>
            ))}
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            {[
              { label: 'Instagram', value: user.instagram, icon: <Instagram color="action" />, show: user.privacy?.showInstagram, link: `https://instagram.com/${user.instagram}` },
              { label: 'Facebook', value: user.facebook, icon: <Facebook color="action" />, show: user.privacy?.showFacebook, link: `https://facebook.com/${user.facebook}` },
              { label: 'LinkedIn', value: user.linkedin, icon: <LinkedIn color="action" />, show: user.privacy?.showLinkedin, link: `https://linkedin.com/in/${user.linkedin}` },
              { label: 'WhatsApp', value: user.whatsapp, icon: <WhatsApp color="action" />, show: user.privacy?.showWhatsapp, link: `https://wa.me/${user.whatsapp?.replace(/[^0-9]/g, '')}` },
              { label: 'Phone', value: user.phoneNumber, icon: <Phone color="action" />, show: user.privacy?.showPhone, link: `tel:${user.phoneNumber}` },
              { label: 'Email', value: user.email, icon: <Email color="action" />, show: user.privacy?.showEmail, link: `mailto:${user.email}` },
            ].map(({ label, value, icon, show, link }) => {
              const isVisible = isOwnProfile || hasStayRequest || show;
              if (!value) return null;

              return (
                <Card key={label} variant="outlined" sx={{ borderRadius: 2, opacity: isVisible ? 1 : 0.6, borderStyle: isVisible ? 'solid' : 'dashed', borderColor: isVisible ? 'divider' : 'text.disabled' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: '12px !important', px: 2 }}>
                    {icon}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>{label}</Typography>
                      {isVisible ? (
                        <Typography
                          variant="body2"
                          component="a"
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ textDecoration: 'none', color: 'primary.main', fontWeight: 500, '&:hover': { textDecoration: 'underline' }, wordBreak: 'break-all' }}
                        >
                          {value}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.disabled" sx={{ fontStyle: 'italic' }}>Private</Typography>
                      )}
                    </Box>
                    {isOwnProfile && (
                      <Chip
                        label={show ? "Public" : "Private"}
                        size="small"
                        color={show ? "success" : "default"}
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.65rem' }}
                      />
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        )}
      </section>

      {/* ===== BIO SECTION ===== */}
      <section className="bio-section" aria-label="About">
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          About {isOwnProfile ? 'Me' : user.firstName}
        </Typography>
        {isEditing ? (
          <TextField
            id="edit-bio"
            label="Bio"
            value={editForm.bio}
            onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            multiline
            rows={4}
            fullWidth
          />
        ) : (
          <p className="bio-text">{user.bio}</p>
        )}

        {isEditing && (
          <div className="edit-actions">
            <Button
              id="profile-save-bio-btn"
              variant="contained"
              startIcon={<Save />}
              onClick={handleSaveEdit}
            >
              Save Changes
            </Button>
            <Button
              id="profile-cancel-bio-btn"
              variant="outlined"
              startIcon={<Close />}
              onClick={handleCancelEdit}
            >
              Cancel
            </Button>
          </div>
        )}
      </section>

      {/* ===== REFERRAL SECTION ===== */}
      <section className="referral-section" aria-label="Referrals">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Referrals
          </Typography>
          <Tooltip title="Referral ratings impact your profile — the performance of users you refer reflects on you." arrow>
            <IconButton id="referral-info-tooltip" size="small">
              <Info sx={{ fontSize: 18, color: 'text.secondary' }} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Referred By */}
        {referrer && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
              Referred by
            </Typography>
            <div
              className="referrer-card"
              onClick={() => navigate(`/profile/${referrer.id}`)}
              role="button"
              tabIndex={0}
              id="referrer-link"
            >
              <Avatar
                src={referrer.profilePicture}
                sx={{ width: 40, height: 40 }}
              >
                {referrer.firstName[0]}
              </Avatar>
              <Box>
                <Typography variant="subtitle2" fontWeight={600}>
                  {referrer.firstName} {referrer.lastName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {referrer.university}
                </Typography>
              </Box>
              <ArrowForward sx={{ ml: 'auto', fontSize: 18, color: 'text.secondary' }} />
            </div>
          </Box>
        )}

        {/* Referred Users */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 500 }}>
            Referred Users ({referredUsers.length}/5)
          </Typography>

          {/* Slot indicators */}
          <div className="referral-slots">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={`referral-slot ${i < referredUsers.length ? 'referral-slot--filled' : 'referral-slot--empty'}`}
              >
                {i < referredUsers.length ? (
                  <Avatar
                    src={referredUsers[i].profilePicture}
                    sx={{ width: 28, height: 28, border: 'none' }}
                  >
                    {referredUsers[i].firstName[0]}
                  </Avatar>
                ) : (
                  <Person sx={{ fontSize: 14, color: 'text.disabled' }} />
                )}
              </div>
            ))}
          </div>

          {referredUsers.length > 0 && (
            <div className="referred-users-list">
              {referredUsers.map((refUser) => (
                <div
                  key={refUser.id}
                  className="referred-user-card"
                  onClick={() => navigate(`/profile/${refUser.id}`)}
                  role="button"
                  tabIndex={0}
                  id={`referred-user-${refUser.id}`}
                >
                  <Avatar
                    src={refUser.profilePicture}
                    sx={{ width: 36, height: 36 }}
                  >
                    {refUser.firstName[0]}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight={600} noWrap>
                      {refUser.firstName} {refUser.lastName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {refUser.university}
                    </Typography>
                  </Box>
                  <div className="referred-user-ratings">
                    <div className="referred-user-rating referred-user-rating--guest">
                      <Star sx={{ fontSize: 14 }} />
                      {refUser.guestRating.toFixed(1)}
                    </div>
                    <div className="referred-user-rating referred-user-rating--host">
                      <Star sx={{ fontSize: 14 }} />
                      {refUser.hostRating.toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {referredUsers.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
              No referred users yet.
            </Typography>
          )}
        </Box>

        {/* Referral Code — own profile only */}
        {isOwnProfile && (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              Your Referral Code
            </Typography>
            <div className="referral-code-box">
              <LinkIcon sx={{ color: 'primary.main' }} />
              <span className="referral-code-text">{user.referralCode}</span>
              <Tooltip title="Copy code" arrow>
                <IconButton
                  id="copy-referral-code-btn"
                  size="small"
                  onClick={handleCopyReferralCode}
                  sx={{ ml: 'auto' }}
                >
                  <ContentCopy sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </div>
          </Box>
        )}
      </section>

      {/* ===== CONTENT TABS: LISTINGS & REVIEWS ===== */}
      <section className="content-tabs-section" aria-label="Listings and reviews">
        <Tabs
          id="profile-main-tabs"
          value={mainTab}
          onChange={(_, v) => setMainTab(v)}
          variant="fullWidth"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': { fontWeight: 600, py: 2 },
            '& .Mui-selected': { color: 'primary.main' },
          }}
        >
          <Tab
            id="tab-listings"
            icon={<Home sx={{ fontSize: 20 }} />}
            iconPosition="start"
            label={`Listings (${listings.length})`}
          />
          <Tab
            id="tab-reviews"
            icon={<RateReview sx={{ fontSize: 20 }} />}
            iconPosition="start"
            label={`Reviews (${reviewsForUser.length})`}
          />
        </Tabs>

        <div className="tab-content">
          {/* Listings Tab */}
          {mainTab === 0 && (
            <Box>
              {listings.length > 0 ? (
                <div className="listings-grid">
                  {listings.map((listing) => {
                    const listingId = listing.frontendId || listing.id || listing._id;
                    const listingImages = getListingImages(listing);

                    return (
                      <Card
                        key={listingId}
                        className="listing-card"
                        id={`listing-card-${listingId}`}
                        onClick={() => navigate(`/listing/${listingId}`)}
                        sx={{
                          cursor: 'pointer',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: 6,
                          },
                        }}
                      >
                        <div className="listing-card-image-wrapper">
                          <CardMedia
                            component="img"
                            image={listingImages[0]}
                            alt={listing.title}
                            className="listing-card-image"
                          />
                        </div>
                        <CardContent className="listing-card-content">
                          <Typography className="listing-card-title" noWrap>
                            {listing.title}
                          </Typography>
                          <Typography className="listing-card-location">
                            {listing.location.city}, {listing.location.province}
                          </Typography>
                          <div className="listing-card-footer">
                            <div className="listing-card-rating">
                              <Star sx={{ fontSize: 16, color: '#FF5A00' }} />
                              <span>{listing.rating}</span>
                              <Typography variant="caption" color="text.secondary">
                                ({listing.reviewCount || listing.numRatings || 0})
                              </Typography>
                            </div>
                            <span className="listing-card-guests">
                              {listing.maxGuests} guest{listing.maxGuests > 1 ? 's' : ''}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Box className="empty-state">
                  <Home sx={{ fontSize: 64 }} className="empty-state-icon" />
                  <Typography className="empty-state-text">
                    {isOwnProfile
                      ? "You haven't created any listings yet."
                      : `${user.firstName} hasn't created any listings yet.`}
                  </Typography>
                  {isOwnProfile && (
                    <Button
                      id="create-listing-btn"
                      variant="contained"
                      component={Link}
                      to="/listing/new"
                      sx={{ mt: 2 }}
                    >
                      Create a Listing
                    </Button>
                  )}
                </Box>
              )}
            </Box>
          )}

          {/* Reviews Tab */}
          {mainTab === 1 && (
            <Box>
              <Tabs
                id="review-sub-tabs"
                value={reviewSubTab}
                onChange={(_, v) => setReviewSubTab(v)}
                sx={{
                  mb: 3,
                  '& .MuiTab-root': { fontWeight: 500 },
                }}
              >
                <Tab
                  id="tab-reviews-as-guest"
                  label={`Reviews as Guest (${guestReviews.length})`}
                  sx={{
                    '&.Mui-selected': { color: '#6B7280' },
                  }}
                />
                <Tab
                  id="tab-reviews-as-host"
                  label={`Reviews as Host (${hostReviews.length})`}
                  sx={{
                    '&.Mui-selected': { color: '#FF5A00' },
                  }}
                />
              </Tabs>

              {/* Guest Reviews */}
              {reviewSubTab === 0 && (
                  <ReviewsList reviews={guestReviews} type="guest" />
              )}

              {/* Host Reviews */}
              {reviewSubTab === 1 && (
                  <ReviewsList reviews={hostReviews} type="host" />
              )}
            </Box>
          )}
        </div>
      </section>

      {/* ===== SNACKBAR ===== */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ borderRadius: 3 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

/* ===== Reviews List Sub-component ===== */
function ReviewsList({ reviews, type }) {
  if (reviews.length === 0) {
    return (
        <Box className="empty-state">
          <RateReview sx={{ fontSize: 64 }} className="empty-state-icon" />
          <Typography className="empty-state-text">
            No reviews as {type} yet.
          </Typography>
        </Box>
    );
  }

  return (
      <div className="reviews-container">
        {reviews.map((review) => (
            <div
                key={review._id}
                className="review-card"
                id={`review-${review._id}`}
            >
              <div className="review-header">
                <Avatar
                    sx={{
                      width: 44,
                      height: 44,
                    }}
                >
                  U
                </Avatar>

                <div className="review-author-info">
                  <Typography className="review-author-name">
                    CouchMe user
                  </Typography>

                  <Typography className="review-date">
                    {dayjs(review.createdAt).format('MMMM D, YYYY')}
                  </Typography>
                </div>

                <Rating
                    value={review.rating}
                    readOnly
                    size="small"
                    sx={{
                      '& .MuiRating-iconFilled': {
                        color: type === 'guest' ? '#6B7280' : '#FF5A00',
                      },
                    }}
                />
              </div>

              <p className="review-text">{review.text}</p>
            </div>
        ))}
      </div>
  );
}
