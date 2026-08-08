import { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  Slider,
  Switch,
  Radio,
  RadioGroup,
  FormControl,
  FormControlLabel,
  FormLabel,
  Select,
  MenuItem,
  InputLabel,
  Chip,
  Avatar,
  Rating,
  Tabs,
  Tab,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ToggleButton,
  ToggleButtonGroup,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
  OutlinedInput,
  InputAdornment,
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme,
  FormGroup,
  Checkbox,
} from '@mui/material';
import {
  Person as PersonIcon,
  Lock as LockIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Settings as SettingsIcon,
  HotelOutlined as GuestIcon,
  HomeOutlined as HostIcon,
  Notifications as NotificationsIcon,
  Shield as PrivacyIcon,
  Code as CodeIcon,
  DeleteForever as DeleteIcon,
  Save as SaveIcon,
  Warning as WarningIcon,
  SwapHoriz as SwapIcon,
  BugReport as BugIcon,
  Tune as TuneIcon,
} from '@mui/icons-material';
import PhoneInput from 'react-phone-number-input'
import 'react-phone-number-input/style.css';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import './Settings.css';
import axios from 'axios';
import { Weight, ALL_LANGUAGES, AMENITIES_LIST } from '../../options';

const CATEGORY_ITEMS = [
  { id: 'account', label: 'Account', icon: <PersonIcon /> },
  { id: 'guest', label: 'Guest Preferences', icon: <GuestIcon /> },
  { id: 'host', label: 'Host Preferences', icon: <HostIcon /> },
  // { id: 'notifications', label: 'Notifications', icon: <NotificationsIcon /> },
  // { id: 'privacy', label: 'Privacy', icon: <PrivacyIcon /> },
];

export default function Settings() {
  const { currentUser, switchUser, allUsers } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));

  // --- Active category ---
  const [activeCategory, setActiveCategory] = useState('account');

  // --- Account State ---
  const [phone, setPhone] = useState(currentUser?.phoneNumber || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // --- Guest Preferences ---
  const [guestGender, setGuestGender] = useState('Any');
  const [guestAgeRange, setGuestAgeRange] = useState([18, 40]);
  const [guestMinStay, setGuestMinStay] = useState(7);
  const [guestLanguages, setGuestLanguages] = useState(['English']);
  const [guestMinRating, setGuestMinRating] = useState(2.5);
  const [guestAmenities, setGuestAmenities] = useState([]);
  const [guestWeight, setGuestWeight] = useState({
    gender: Weight.REQUIRED,
    ageRange: Weight.REQUIRED,
    minStay: Weight.REQUIRED,
    language: Weight.REQUIRED,
    minRating: Weight.REQUIRED,
    amenities: Weight.REQUIRED,
  });

  // --- Host Preferences ---
  const [hostGender, setHostGender] = useState('Any');
  const [hostAgeRange, setHostAgeRange] = useState([18, 40]);
  const [hostMinRating, setHostMinRating] = useState(2.5);
  const [hostLanguages, setHostLanguages] = useState(['English']);
  const [hostWeight, setHostWeight] = useState({
      gender: Weight.REQUIRED,
      ageRange: Weight.REQUIRED,
      minRating: Weight.REQUIRED,
      language: Weight.REQUIRED,
    }
  );

  const currentUserId =
      currentUser?.id ||
      currentUser?._id ||
      currentUser?.uid ||
      '';

  useMemo(() => {
    function getPreferences() {
      axios.get("http://localhost:8080/api/filter/user-preferences", {
        params: {
          id: currentUserId
        }
      }).then((result) => {
        setGuestGender(result.data.guest.genderPreference);
        setGuestAgeRange(result.data.guest.ageRange);
        setGuestMinStay(result.data.guest.minStayDays);
        setGuestLanguages(result.data.guest.languages);
        setGuestMinRating(result.data.guest.minRating);
        setGuestAmenities(result.data.guest.amenities);
        setGuestWeight(result.data.guest.weight);

        setHostGender(result.data.host.genderPreference);
        setHostAgeRange(result.data.host.ageRange);
        setHostMinRating(result.data.host.minRating);
        setHostLanguages(result.data.host.languages);
        setHostWeight(result.data.host.weight);
      })
    }
    getPreferences();
  }, [currentUser])

  // --- Notifications ---
  const [notifBookings, setNotifBookings] = useState(true);
  const [notifMessages, setNotifMessages] = useState(true);
  const [notifReviews, setNotifReviews] = useState(true);
  const [notifMarketing, setNotifMarketing] = useState(false);

  // --- Privacy ---
  const [profileVisibility, setProfileVisibility] = useState('public');
  const [showLastActive, setShowLastActive] = useState(true);
  const [showUniversity, setShowUniversity] = useState(true);
  const [locationPrecision, setLocationPrecision] = useState(1);
  const [showInstagram, setShowInstagram] = useState(currentUser?.privacy?.showInstagram ?? true);
  const [showFacebook, setShowFacebook] = useState(currentUser?.privacy?.showFacebook ?? false);
  const [showLinkedin, setShowLinkedin] = useState(currentUser?.privacy?.showLinkedin ?? true);
  const [showWhatsapp, setShowWhatsapp] = useState(currentUser?.privacy?.showWhatsapp ?? true);
  const [showPhone, setShowPhone] = useState(currentUser?.privacy?.showPhone ?? false);
  const [showEmail, setShowEmail] = useState(currentUser?.privacy?.showEmail ?? true);

  // Sync privacy states on user switch
  useEffect(() => {
    if (currentUser) {
      setShowInstagram(currentUser.privacy?.showInstagram ?? true);
      setShowFacebook(currentUser.privacy?.showFacebook ?? false);
      setShowLinkedin(currentUser.privacy?.showLinkedin ?? true);
      setShowWhatsapp(currentUser.privacy?.showWhatsapp ?? true);
      setShowPhone(currentUser.privacy?.showPhone ?? false);
      setShowEmail(currentUser.privacy?.showEmail ?? true);
    }
  }, [currentUser]);

  // --- Snackbar ---
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // --- Delete Dialog ---
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // --- Dev Tools ---
  const [devUserId, setDevUserId] = useState(currentUser?.id || '');

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleSaveAccount = () => {
    if (newPassword && newPassword !== confirmPassword) {
      showSnackbar('Passwords do not match, changes not saved.', 'error');
      return;
    } else if (newPassword && newPassword.length < 8) {
      showSnackbar('New password must be at least 8 characters long, changes not saved.', 'error');
      return;
    } else if (!phone || phone.length < 12) { // Assuming country code is included, so 10 digits + country code
      showSnackbar('Please enter a valid phone number, changes not saved.', 'error');
      return;
    }
    console.log('Saving account settings:', { phone, newPassword });
    axios.put("http://localhost:8080/api/user/settings", {
      id: currentUserId,
      phoneNumber: phone,
      currentPassword: currentPassword,
      newPassword: newPassword,
    }).then(() => {
      currentUser.phoneNumber = phone;
      showSnackbar('Account settings saved successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }).catch((error) => {
      showSnackbar(error.response.data.message, 'error');
      setPhone(currentUser?.phoneNumber || '');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    });
  };

  const handleSaveGuestPrefs = () => {
    axios.put("http://localhost:8080/api/filter/user-guest-preferences", {
      id: currentUserId,
      gender: guestGender,
      ageRange: guestAgeRange,
      minStay: guestMinStay,
      languages: guestLanguages,
      minRating: guestMinRating,
      amenities: guestAmenities,
      weight: guestWeight,
    }).then(() => {
      showSnackbar('Guest preferences saved successfully!');
    });
  };

  const handleSaveHostPrefs = () => {
    axios.put("http://localhost:8080/api/filter/user-host-preferences", {
      id: currentUserId,
      gender: hostGender,
      ageRange: hostAgeRange,
      languages: hostLanguages,
      minRating: hostMinRating,
      weight: hostWeight,
    }).then(() => {
      showSnackbar('Host preferences saved successfully!');
    })
  };

  const handleDeleteAccount = () => {
    setDeleteDialogOpen(false);
    showSnackbar('Account deletion requested. (Simulated)', 'warning');
  };

  const handleSwitchUser = (userId) => {
    setDevUserId(userId);
    switchUser(userId);
    showSnackbar('Switched user perspective!', 'info');
  };

  const handleTogglePrivacy = (field, value) => {
    if (currentUser) {
      currentUser.privacy = currentUser.privacy || {};
      currentUser.privacy[field] = value;
      showSnackbar('Privacy settings updated successfully!');
    }
  };

  const locationPrecisionLabels = ['City level', 'Neighborhood', 'Street'];

  // Build importance toggle
  // const ImportanceToggle = ({ value, onChange, id }) => (
  //   <ToggleButtonGroup
  //     value={value}
  //     exclusive
  //     onChange={(_, val) => val && onChange(val)}
  //     size="small"
  //     id={id}
  //     sx={{
  //       '& .MuiToggleButton-root': {
  //         fontSize: '0.7rem',
  //         px: 1.2,
  //         py: 0.4,
  //         fontWeight: 600,
  //         textTransform: 'capitalize',
  //         borderRadius: '6px !important',
  //         border: '1px solid',
  //         borderColor: 'divider',
  //         '&.Mui-selected': {
  //           color: '#fff',
  //           '&[value="required"]': { bgcolor: 'error.main', borderColor: 'error.main' },
  //           '&[value="preferred"]': { bgcolor: 'primary.main', borderColor: 'primary.main' },
  //         },
  //       },
  //     }}
  //   >
  //     <ToggleButton value={Weight.REQUIRED}>Required</ToggleButton>
  //     <ToggleButton value={Weight.PREFERRED}>Preferred</ToggleButton>
  //   </ToggleButtonGroup>
  // );

  /* =====================
     RENDER SECTIONS
     ===================== */

  const renderAccount = () => (
    <div className="settings-section animate-fade-in-up" key="account">
      <div className="settings-section-title">
        <PersonIcon className="section-icon" />
        Account Settings
      </div>
      <p className="settings-section-subtitle">Manage your account details, password, and phone number.</p>

      {/* Email (read-only) */}
      <div className="settings-form-group">
        <TextField
          id="settings-email"
          label="Email Address"
          value={currentUser?.email || ''}
          disabled={true}
          fullWidth
          InputProps={{
            readOnly: true,
            startAdornment: (
              <InputAdornment position="start"><EmailIcon sx={{ color: 'text.secondary' }} /></InputAdornment>
            ),
          }}
          helperText="Email is linked to your university account and cannot be changed."
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
      </div>

      <Divider sx={{ my: 3 }} />

      {/* Change Password */}
      <Typography variant="subtitle1" fontWeight={600} mb={2}>Change Password</Typography>
      <div className="settings-form-group">
        <TextField
          id="settings-current-password"
          label="Current Password"
          type={showCurrentPw ? 'text' : 'password'}
          fullWidth
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          InputProps={{
            startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: 'text.secondary' }} /></InputAdornment>,
            endAdornment: (
              <InputAdornment position="end">
                <IconButton id="toggle-current-pw" onClick={() => setShowCurrentPw(!showCurrentPw)} size="small">
                  {showCurrentPw ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
        />
        <div className="settings-form-row">
          <TextField
            id="settings-new-password"
            label="New Password"
            type={showNewPw ? 'text' : 'password'}
            fullWidth
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton id="toggle-new-pw" onClick={() => setShowNewPw(!showNewPw)} size="small">
                    {showNewPw ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
          />
          <TextField
            id="settings-confirm-password"
            label="Confirm New Password"
            type={showConfirmPw ? 'text' : 'password'}
            fullWidth
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={confirmPassword !== '' && confirmPassword !== newPassword}
            helperText={confirmPassword !== '' && confirmPassword !== newPassword ? 'Passwords don\'t match' : ''}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton id="toggle-confirm-pw" onClick={() => setShowConfirmPw(!showConfirmPw)} size="small">
                    {showConfirmPw ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
          />
        </div>
      </div>

      <Divider sx={{ my: 3 }} />

      {/* Phone Number */}
      <div className="settings-form-group">
        <Box className="settings-phone-field">
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75, color: 'text.primary' }}>
            Phone Number
          </Typography>
          <div className="settings-phone-input-wrapper">
            <PhoneInput
              className="settings-phone-input"
              inputClassName="settings-phone-input__input"
              countrySelectProps={{ className: 'settings-phone-input__country' }}
              value={phone}
              onChange={(value) => setPhone(value || '')}
              placeholder="Enter phone number"
              defaultCountry="CA"
              international
            />
          </div>
          <Typography variant="caption" color="text.secondary">
            Used for booking confirmations and emergency contact.
          </Typography>
        </Box>
      </div>

      {/* Actions */}
      <div className="settings-actions">
        <Button
          id="save-account-btn"
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSaveAccount}
          sx={{
            borderRadius: '10px',
            px: 4,
            py: 1.2,
            fontWeight: 600,
            textTransform: 'none',
            bgcolor: 'primary.main',
            '&:hover': { bgcolor: 'primary.dark', transform: 'translateY(-1px)' },
            transition: 'all 0.2s ease',
          }}
        >
          Save Changes
        </Button>
      </div>

      {/* Danger Zone */}
      {/* <div className="danger-zone">
        <Typography className="danger-zone-title" sx={{ color: 'error.main', fontWeight: 600, mb: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon fontSize="small" /> Danger Zone
        </Typography>
        <p className="danger-zone-text">
          Once you delete your account, there is no going back. All your data, listings, and reviews will be permanently removed.
        </p>
        <Button
          id="delete-account-btn"
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteDialogOpen(true)}
          sx={{
            borderRadius: '10px',
            fontWeight: 600,
            textTransform: 'none',
            borderWidth: 2,
            '&:hover': { borderWidth: 2, bgcolor: 'error.main', color: '#fff' },
          }}
        >
          Delete Account
        </Button>
      </div> */}
    </div>
  );

  const renderGuestPreferences = () => (
    <div className="settings-section animate-fade-in-up" key="guest">
      <div className="settings-section-title">
        <GuestIcon className="section-icon" />
        Guest Preferences
      </div>
      <p className="settings-section-subtitle">Customize your preferences when browsing listings as a guest. These help match you with compatible hosts.</p>

      {/* Gender Preference */}
      <div className="preference-row">
        <div className="preference-main">
          <FormControl component="fieldset">
            <FormLabel sx={{ fontWeight: 600, fontSize: '0.875rem', mb: 1 }}>Host Gender Preference</FormLabel>
            <RadioGroup
              id="guest-gender-pref"
              row
              value={guestGender}
              onChange={(e) => setGuestGender(e.target.value)}
            >
              <FormControlLabel value="Any" control={<Radio id="guest-gender-any" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Any" />
              <FormControlLabel value="Male" control={<Radio id="guest-gender-male" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Male" />
              <FormControlLabel value="Female" control={<Radio id="guest-gender-female" sx={{ '&.Mui-checked': { color: 'primary.main' } }} />} label="Female" />
            </RadioGroup>
          </FormControl>
        </div>

        <ToggleButtonGroup size="small" exclusive value={guestWeight.gender} onChange={(e, v) => v && setGuestWeight({...guestWeight, gender: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Age Range */}
      <div className="preference-row">
        <div className="preference-main">
          <label>Host Age Range</label>
          <Box sx={{ px: 1, mt: 1 }}>
            <Slider
              id="guest-age-range"
              value={guestAgeRange}
              onChange={(_, val) => setGuestAgeRange(val)}
              min={18}
              max={40}
              valueLabelDisplay="auto"
              sx={{ color: 'primary.main' }}
            />
            <div className="slider-labels">
              <span>18</span>
              <span>{guestAgeRange[0]} – {guestAgeRange[1]}</span>
              <span>40</span>
            </div>
          </Box>
        </div>
        <ToggleButtonGroup size="small" exclusive value={guestWeight.ageRange} onChange={(e, v) => v && setGuestWeight({...guestWeight, ageRange: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Min Stay Length */}
      <div className="preference-row">
        <div className="preference-main">
          <label>Min Stay Length (Days)</label>
          <Box sx={{ mt: 1 }}>
            <TextField
              id="guest-min-stay"
              type="number"
              value={guestMinStay}
              onChange={(e) => setGuestMinStay(Math.max(1, parseInt(e.target.value) || 1))}
              inputProps={{ min: 1, max: 90 }}
              size="small"
              sx={{ width: 120, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />
          </Box>
        </div>
        <ToggleButtonGroup size="small" exclusive value={guestWeight.minStay} onChange={(e, v) => v && setGuestWeight({...guestWeight, minStay: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Preferred Languages */}
      <div className="preference-row">
        <div className="preference-main">
          <FormControl fullWidth size="small">
            <InputLabel id="guest-lang-label">Preferred Languages</InputLabel>
            <Select
              id="guest-languages"
              labelId="guest-lang-label"
              multiple
              value={guestLanguages}
              onChange={(e) => setGuestLanguages(e.target.value)}
              input={<OutlinedInput label="Preferred Languages" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((lang) => (
                    <Chip key={lang} label={lang} size="small" sx={{ borderRadius: '6px', fontWeight: 500 }} />
                  ))}
                </Box>
              )}
              sx={{ borderRadius: '10px' }}
            >
              {ALL_LANGUAGES.map((lang) => (
                <MenuItem key={lang} value={lang}>{lang}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
        <ToggleButtonGroup size="small" exclusive value={guestWeight.language} onChange={(e, v) => v && setGuestWeight({...guestWeight, language: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Amenities */}
      <div className="preference-row">
        <div className="preference-main">
          <Box>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Amenities</Typography>
            <FormGroup size="small" row>
              {AMENITIES_LIST.map(a => (
                <FormControlLabel key={a} label={a} control={
                  <Checkbox checked={guestAmenities.includes(a)} onChange={() => setGuestAmenities(guestAmenities.includes(a) ? guestAmenities.filter(x => x !== a) : [...guestAmenities, a])} />
                }  />
              ))}
            </FormGroup>
          </Box>
        </div>
        <ToggleButtonGroup size="small" exclusive value={guestWeight.amenities} onChange={(e, v) => v && setGuestWeight({...guestWeight, amenities: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Minimum Host Rating */}
      <div className="preference-row">
        <div className="preference-main">
          <label>Minimum Host Rating</label>
          <Box sx={{ px: 1, mt: 1 }}>
            <Slider
              id="guest-min-rating"
              value={guestMinRating}
              onChange={(_, val) => setGuestMinRating(val)}
              min={1}
              max={5}
              step={0.5}
              valueLabelDisplay="auto"
              marks={[
                { value: 1, label: '1' },
                { value: 2.5, label: '2.5' },
                { value: 5, label: '5' },
              ]}
              sx={{ color: 'primary.main' }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Rating value={guestMinRating} precision={0.5} readOnly size="small" />
              <Typography variant="body2" color="text.secondary">{guestMinRating} / 5</Typography>
            </Box>
          </Box>
        </div>
        <ToggleButtonGroup size="small" exclusive value={guestWeight.minRating} onChange={(e, v) => v && setGuestWeight({...guestWeight, minRating: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Actions */}
      <div className="settings-actions">
        <Button
          id="save-guest-prefs-btn"
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSaveGuestPrefs}
          sx={{
            borderRadius: '10px',
            px: 4,
            py: 1.2,
            fontWeight: 600,
            textTransform: 'none',
            bgcolor: 'primary.main',
            '&:hover': { bgcolor: 'primary.dark', transform: 'translateY(-1px)' },
            transition: 'all 0.2s ease',
          }}
        >
          Save Preferences
        </Button>
      </div>
    </div>
  );

  const renderHostPreferences = () => (
    <div className="settings-section animate-fade-in-up" key="host">
      <div className="settings-section-title">
        <HostIcon className="section-icon" />
        Host Preferences
      </div>
      <p className="settings-section-subtitle">Configure your guest acceptance criteria when hosting. These filters help you find the right guests.</p>

      {/* Guest Gender Preference */}
      <div className="preference-row">
        <div className="preference-main">
          <FormControl component="fieldset">
            <FormLabel sx={{ fontWeight: 600, fontSize: '0.875rem', mb: 1 }}>Guest Gender Preference</FormLabel>
            <RadioGroup
              id="host-gender-pref"
              row
              value={hostGender}
              onChange={(e) => setHostGender(e.target.value)}
            >
              <FormControlLabel value="Any" control={<Radio id="host-gender-any" sx={{ '&.Mui-checked': { color: 'secondary.main' } }} />} label="Any" />
              <FormControlLabel value="Male" control={<Radio id="host-gender-male" sx={{ '&.Mui-checked': { color: 'secondary.main' } }} />} label="Male" />
              <FormControlLabel value="Female" control={<Radio id="host-gender-female" sx={{ '&.Mui-checked': { color: 'secondary.main' } }} />} label="Female" />
            </RadioGroup>
          </FormControl>
        </div>
        <ToggleButtonGroup size="small" exclusive value={hostWeight.gender} onChange={(e, v) => v && setHostWeight({...hostWeight, gender: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Guest Age Range */}
      <div className="preference-row">
        <div className="preference-main">
          <label>Guest Age Range</label>
          <Box sx={{ px: 1, mt: 1 }}>
            <Slider
              id="host-age-range"
              value={hostAgeRange}
              onChange={(_, val) => setHostAgeRange(val)}
              min={18}
              max={40}
              valueLabelDisplay="auto"
              sx={{ color: 'secondary.main' }}
            />
            <div className="slider-labels">
              <span>18</span>
              <span>{hostAgeRange[0]} – {hostAgeRange[1]}</span>
              <span>40</span>
            </div>
          </Box>
        </div>
        <ToggleButtonGroup size="small" exclusive value={hostWeight.ageRange} onChange={(e, v) => v && setHostWeight({...hostWeight, ageRange: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Minimum Guest Rating */}
      <div className="preference-row">
        <div className="preference-main">
          <label>Minimum Guest Rating</label>
          <Box sx={{ px: 1, mt: 1 }}>
            <Slider
              id="host-min-rating"
              value={hostMinRating}
              onChange={(_, val) => setHostMinRating(val)}
              min={1}
              max={5}
              step={0.5}
              valueLabelDisplay="auto"
              marks={[
                { value: 1, label: '1' },
                { value: 2.5, label: '2.5' },
                { value: 5, label: '5' },
              ]}
              sx={{ color: 'secondary.main' }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Rating value={hostMinRating} precision={0.5} readOnly size="small" />
              <Typography variant="body2" color="text.secondary">{hostMinRating} / 5</Typography>
            </Box>
          </Box>
        </div>
        <ToggleButtonGroup size="small" exclusive value={hostWeight.minRating} onChange={(e, v) => v && setHostWeight({...hostWeight, minRating: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Required Languages */}
      <div className="preference-row">
        <div className="preference-main">
          <FormControl fullWidth size="small">
            <InputLabel id="host-lang-label">Required Languages</InputLabel>
            <Select
              id="host-languages"
              labelId="host-lang-label"
              multiple
              value={hostLanguages}
              onChange={(e) => setHostLanguages(e.target.value)}
              input={<OutlinedInput label="Required Languages" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((lang) => (
                    <Chip key={lang} label={lang} size="small" color="secondary" variant="outlined" sx={{ borderRadius: '6px', fontWeight: 500 }} />
                  ))}
                </Box>
              )}
              sx={{ borderRadius: '10px' }}
            >
              {ALL_LANGUAGES.map((lang) => (
                <MenuItem key={lang} value={lang}>{lang}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
        <ToggleButtonGroup size="small" exclusive value={hostWeight.language} onChange={(e, v) => v && setHostWeight({...hostWeight, language: v})}>
          <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
          <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
        </ToggleButtonGroup>
      </div>

      {/* Actions */}
      <div className="settings-actions">
        <Button
          id="save-host-prefs-btn"
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSaveHostPrefs}
          sx={{
            borderRadius: '10px',
            px: 4,
            py: 1.2,
            fontWeight: 600,
            textTransform: 'none',
            bgcolor: 'secondary.main',
            '&:hover': { bgcolor: 'secondary.dark', transform: 'translateY(-1px)' },
            transition: 'all 0.2s ease',
          }}
        >
          Save Preferences
        </Button>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="settings-section animate-fade-in-up" key="notifications">
      <div className="settings-section-title">
        <NotificationsIcon className="section-icon" />
        Notifications
      </div>
      <p className="settings-section-subtitle">Choose what email notifications you'd like to receive.</p>

      <div className="notification-row">
        <div className="notification-info">
          <h4>Booking Requests</h4>
          <p>Get notified when someone requests to book your listing.</p>
        </div>
        <Switch
          id="notif-bookings"
          checked={notifBookings}
          onChange={(e) => setNotifBookings(e.target.checked)}
          sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
        />
      </div>

      <div className="notification-row">
        <div className="notification-info">
          <h4>Messages</h4>
          <p>Get notified when you receive a new message from a guest or host.</p>
        </div>
        <Switch
          id="notif-messages"
          checked={notifMessages}
          onChange={(e) => setNotifMessages(e.target.checked)}
          sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
        />
      </div>

      <div className="notification-row">
        <div className="notification-info">
          <h4>Reviews</h4>
          <p>Get notified when someone leaves you a review.</p>
        </div>
        <Switch
          id="notif-reviews"
          checked={notifReviews}
          onChange={(e) => setNotifReviews(e.target.checked)}
          sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
        />
      </div>

      <div className="notification-row">
        <div className="notification-info">
          <h4>Marketing Emails</h4>
          <p>Receive promotional emails, tips, and CouchMe news.</p>
        </div>
        <Switch
          id="notif-marketing"
          checked={notifMarketing}
          onChange={(e) => setNotifMarketing(e.target.checked)}
          sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
        />
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="settings-section animate-fade-in-up" key="privacy">
      <div className="settings-section-title">
        <PrivacyIcon className="section-icon" />
        Privacy
      </div>
      <p className="settings-section-subtitle">Control how your information is shared with other users.</p>

      {/* Profile Visibility */}
      <div className="privacy-option">
        <div className="privacy-option-info">
          <h4>Profile Visibility</h4>
          <p>Choose who can view your full profile.</p>
        </div>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <Select
            id="privacy-visibility"
            value={profileVisibility}
            onChange={(e) => setProfileVisibility(e.target.value)}
            sx={{ borderRadius: '10px' }}
          >
            <MenuItem value="public">Public</MenuItem>
            <MenuItem value="verified">Verified Users Only</MenuItem>
          </Select>
        </FormControl>
      </div>

      {/* Show Last Active */}
      <div className="privacy-option">
        <div className="privacy-option-info">
          <h4>Show Last Active Status</h4>
          <p>Let other users see when you were last online.</p>
        </div>
        <Switch
          id="privacy-last-active"
          checked={showLastActive}
          onChange={(e) => setShowLastActive(e.target.checked)}
          sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
        />
      </div>

      {/* Show University */}
      <div className="privacy-option">
        <div className="privacy-option-info">
          <h4>Show University</h4>
          <p>Display your university on your public profile.</p>
        </div>
        <Switch
          id="privacy-university"
          checked={showUniversity}
          onChange={(e) => setShowUniversity(e.target.checked)}
          sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
        />
      </div>

      {/* Location Precision */}
      <div className="privacy-option" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <div className="privacy-option-info" style={{ marginBottom: 'var(--space-md)' }}>
          <h4>Location Precision for Listings</h4>
          <p>Control how precisely your listing location is shown on the map.</p>
        </div>
        <Box sx={{ px: 2 }}>
          <Slider
            id="privacy-location-precision"
            value={locationPrecision}
            onChange={(_, val) => setLocationPrecision(val)}
            min={0}
            max={2}
            step={1}
            marks={[
              { value: 0, label: 'City level' },
              { value: 1, label: 'Neighborhood' },
              { value: 2, label: 'Street' },
            ]}
            sx={{
              color: 'primary.main',
              '& .MuiSlider-markLabel': { fontSize: '0.75rem' },
            }}
          />
        </Box>
      </div>

      <Divider sx={{ my: 3 }} />
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1, color: 'text.primary' }}>Social & Contact Info Visibility</Typography>
      <p className="settings-section-subtitle" style={{ marginTop: 0, marginBottom: 'var(--space-md)' }}>Toggle which contact details are publicly visible on your profile.</p>

      {[
        { id: 'privacy-show-instagram', label: 'Show Instagram', desc: 'Display your Instagram link on your profile.', state: showInstagram, setState: setShowInstagram, field: 'showInstagram' },
        { id: 'privacy-show-facebook', label: 'Show Facebook', desc: 'Display your Facebook link on your profile.', state: showFacebook, setState: setShowFacebook, field: 'showFacebook' },
        { id: 'privacy-show-linkedin', label: 'Show LinkedIn', desc: 'Display your LinkedIn link on your profile.', state: showLinkedin, setState: setShowLinkedin, field: 'showLinkedin' },
        { id: 'privacy-show-whatsapp', label: 'Show WhatsApp', desc: 'Display your WhatsApp link on your profile.', state: showWhatsapp, setState: setShowWhatsapp, field: 'showWhatsapp' },
        { id: 'privacy-show-phone', label: 'Show Phone Number', desc: 'Display your phone number on your profile.', state: showPhone, setState: setShowPhone, field: 'showPhone' },
        { id: 'privacy-show-email', label: 'Show Email Address', desc: 'Display your university email on your profile.', state: showEmail, setState: setShowEmail, field: 'showEmail' },
      ].map(({ id, label, desc, state, setState, field }) => (
        <div className="privacy-option" key={id}>
          <div className="privacy-option-info">
            <h4>{label}</h4>
            <p>{desc}</p>
          </div>
          <Switch
            id={id}
            checked={state}
            onChange={(e) => {
              setState(e.target.checked);
              handleTogglePrivacy(field, e.target.checked);
            }}
            sx={{ '& .Mui-checked': { color: 'primary.main' }, '& .Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.light' } }}
          />
        </div>
      ))}
    </div>
  );



  const renderDevTools = () => (
    <div className="dev-tools-section animate-fade-in-up" key="devtools">
      <div className="dev-tools-badge">
        <BugIcon sx={{ fontSize: 14 }} />
        Developer Only
      </div>
      <div className="dev-tools-title">
        <CodeIcon /> Developer Tools
      </div>
      <p className="dev-tools-subtitle">Switch between user perspectives to test different views. This section is for demo/testing purposes only.</p>

      {/* Current User Display */}
      <div className="dev-current-user">
        <Avatar
          src={currentUser?.profilePicture}
          alt={`${currentUser?.firstName} ${currentUser?.lastName}`}
          sx={{ width: 48, height: 48, border: '2px solid', borderColor: 'primary.main' }}
        />
        <div className="dev-current-user-info">
          <h4>Currently viewing as: {currentUser?.firstName} {currentUser?.lastName}</h4>
          <p>{currentUser?.email} — {currentUser?.university}</p>
        </div>
      </div>

      {/* Switch User Select */}
      <FormControl fullWidth>
        <InputLabel id="dev-switch-user-label">Switch User</InputLabel>
        <Select
          id="dev-switch-user"
          labelId="dev-switch-user-label"
          value={devUserId}
          onChange={(e) => handleSwitchUser(e.target.value)}
          label="Switch User"
          sx={{ borderRadius: '10px' }}
        >
          {allUsers.filter((user) => !user.id.includes("user")).map((user) => (
            <MenuItem key={user.id} value={user.id}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar src={user.profilePicture} sx={{ width: 32, height: 32 }} />
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {user.firstName} {user.lastName}
                    {user.id === currentUser?.id && (
                      <Chip label="Current" size="small" color="primary" sx={{ ml: 1, height: 20, fontSize: '0.65rem' }} />
                    )}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">{user.university}</Typography>
                </Box>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  );

  const SECTION_RENDERERS = {
    account: renderAccount,
    guest: renderGuestPreferences,
    host: renderHostPreferences,
    notifications: renderNotifications,
    privacy: renderPrivacy,
  };

  return (
    <section className="settings-page">
      <div className="settings-container">
        {/* Header */}
        <header className="settings-header">
          <Typography variant="h3" component="h1" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <SettingsIcon sx={{ fontSize: '2rem', color: 'primary.main' }} />
            Settings
          </Typography>
          <Typography variant="body1" color="text.secondary" mt={0.5}>
            Manage your account, preferences, and privacy settings.
          </Typography>
        </header>

        {/* Mobile Tabs */}
        {isMobile && (
          <div className="settings-mobile-tabs">
            <Tabs
              value={activeCategory}
              onChange={(_, val) => setActiveCategory(val)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  minHeight: 48,
                },
                '& .Mui-selected': { color: 'primary.main' },
                '& .MuiTabs-indicator': { bgcolor: 'primary.main', height: 3, borderRadius: '3px 3px 0 0' },
                bgcolor: 'background.paper',
                borderRadius: '12px',
                boxShadow: 1,
              }}
            >
              {CATEGORY_ITEMS.map((cat) => (
                <Tab
                  key={cat.id}
                  value={cat.id}
                  label={cat.label}
                  icon={cat.icon}
                  iconPosition="start"
                  id={`tab-${cat.id}`}
                />
              ))}
            </Tabs>
          </div>
        )}

        <div className="settings-layout">
          {/* Sidebar — Desktop */}
          {!isMobile && (
            <nav className="settings-sidebar" aria-label="Settings categories">
              <div className="sidebar-card">
                <List component="nav" disablePadding>
                  {CATEGORY_ITEMS.map((cat) => (
                    <ListItemButton
                      key={cat.id}
                      id={`sidebar-${cat.id}`}
                      selected={activeCategory === cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      sx={{
                        py: 1.5,
                        px: 2.5,
                        '&.Mui-selected': {
                          bgcolor: 'rgba(255, 56, 92, 0.06)',
                          borderRight: '3px solid',
                          borderColor: 'primary.main',
                          '& .MuiListItemIcon-root': { color: 'primary.main' },
                          '& .MuiListItemText-primary': { color: 'primary.main', fontWeight: 700 },
                        },
                        '&:hover': {
                          bgcolor: 'action.hover',
                        },
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 40, color: 'text.secondary' }}>{cat.icon}</ListItemIcon>
                      <ListItemText
                        primary={cat.label}
                        primaryTypographyProps={{ fontWeight: 600, fontSize: '0.9rem' }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </div>
            </nav>
          )}

          {/* Content Area */}
          <main className="settings-content">
            {SECTION_RENDERERS[activeCategory]?.()}

            {/* Developer Tools always visible at bottom */}
            {/* {renderDevTools()} */}
          </main>
        </div>
      </div>

      {/* Delete Account Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '16px', p: 1 } }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'error.main', fontWeight: 700 }}>
          <WarningIcon /> Delete Account
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete your account? This action is <strong>permanent</strong> and cannot be undone.
            All your listings, bookings, reviews, and personal data will be permanently removed.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button
            id="cancel-delete-btn"
            onClick={() => setDeleteDialogOpen(false)}
            variant="outlined"
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            id="confirm-delete-btn"
            onClick={handleDeleteAccount}
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
          >
            Yes, Delete My Account
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          id="settings-snackbar"
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', borderRadius: '10px', fontWeight: 600 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </section>
  );
}
