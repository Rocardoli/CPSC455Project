import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Stepper, Step, StepLabel,
  Avatar, Chip, Paper, InputAdornment, IconButton, Select,
  MenuItem, FormControl, InputLabel, OutlinedInput,
  Alert, Fade, CircularProgress, Switch, FormControlLabel, Slider
} from '@mui/material';
import {
  Visibility, VisibilityOff, CheckCircle, Error as ErrorIcon,
  ArrowBack, ArrowForward, CloudUpload, Shield as PrivacyIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { verifyEmailDomain, verifyReferralCode } from '../../api/authApi';
import './Signup.css';

const steps = ['Account', 'Referral', 'Profile Setup', 'Privacy & Visibility'];

const LANGUAGES = ['English', 'French', 'Spanish', 'Mandarin', 'Hindi', 'Japanese', 'Korean', 'German', 'Portuguese', 'Arabic'];

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [referrerDetails, setReferrerDetails] = useState(null);
  const [verifiedUniversity, setVerifiedUniversity] = useState('');

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    referralCode: '', verificationCode: '',
    bio: '', gender: '', dateOfBirth: '', languages: [],
    profilePicture: '',
    privacy: {
      profileVisibility: 'public',
      showLastActive: true,
      showUniversity: true,
      locationPrecision: 1,
      showInstagram: true,
      showFacebook: false,
      showLinkedin: true,
      showWhatsapp: true,
      showPhone: false,
      showEmail: true,
    },
  });

  const isEduEmail = (email) => /\.(edu|ca|ac\.\w+)$/i.test(email);

  // Validate referral code reactively as they type (with debounce)
  useEffect(() => {
    const checkReferral = async () => {
      const code = form.referralCode.trim();
      if (code.length >= 6) {
        try {
          const res = await verifyReferralCode(code);
          if (res.success) {
            setReferrerDetails(res);
            setErrors((prev) => ({ ...prev, referralCode: '' }));
          } else {
            setReferrerDetails(null);
          }
        } catch (err) {
          setReferrerDetails(null);
        }
      } else {
        setReferrerDetails(null);
      }
    };

    const timer = setTimeout(checkReferral, 400);
    return () => clearTimeout(timer);
  }, [form.referralCode]);

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: '' });
  };

  const handlePrivacyToggle = (field) => (e) => {
    const val = e.target.checked !== undefined ? e.target.checked : e.target.value;
    setForm((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [field]: val,
      },
    }));
  };

  const validateLocalStep = () => {
    const newErrors = {};
    if (activeStep === 0) {
      if (!form.firstName.trim()) newErrors.firstName = 'First name required';
      if (!form.lastName.trim()) newErrors.lastName = 'Last name required';
      if (!form.email.trim()) newErrors.email = 'Email required';
      else if (!isEduEmail(form.email)) newErrors.email = 'Must end with university domain (.edu, .ca, etc.)';
      if (!form.password) newErrors.password = 'Password required';
      else if (form.password.length < 8) newErrors.password = 'At least 8 characters';
      if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    } else if (activeStep === 1) {
      if (!form.referralCode.trim()) newErrors.referralCode = 'Referral code required';
    } else if (activeStep === 2) {
      if (!form.bio.trim()) newErrors.bio = 'Bio is required';
      if (!form.gender) newErrors.gender = 'Please select a gender';
      if (!form.languages || form.languages.length === 0) newErrors.languages = 'Select at least one language';
    }
    return newErrors;
  };

  const handleNext = async () => {
    // 1. Local validation
    const localErrors = validateLocalStep();
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    // 2. Async backend validation
    if (activeStep === 0) {
      try {
        setLoading(true);
        const res = await verifyEmailDomain(form.email);
        if (res.success) {
          setVerifiedUniversity(res.university);
          setErrors((prev) => ({ ...prev, email: '' }));
        } else {
          setErrors({ email: res.message || 'Verification failed' });
          return;
        }
      } catch (error) {
        setErrors({ email: error.message || 'Email check failed' });
        return;
      } finally {
        setLoading(false);
      }
    } else if (activeStep === 1) {
      try {
        setLoading(true);
        const res = await verifyReferralCode(form.referralCode);
        if (res.success) {
          setReferrerDetails(res);
          setErrors((prev) => ({ ...prev, referralCode: '' }));
        } else {
          setErrors({ referralCode: res.message || 'Invalid referral code' });
          return;
        }
      } catch (error) {
        setErrors({ referralCode: error.message || 'Referral check failed' });
        return;
      } finally {
        setLoading(false);
      }
    }

    // Move next or complete signup
    if (activeStep === steps.length - 1) {
      try {
        setLoading(true);
        const res = await signup(form);
        if (res.success) {
          navigate('/browse');
        } else {
          setErrors({ submit: res.error || 'Registration failed' });
        }
      } catch (error) {
        setErrors({ submit: error.message || 'Registration failed' });
      } finally {
        setLoading(false);
      }
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => setActiveStep((prev) => prev - 1);

  const renderStep = () => {
    switch (activeStep) {
      case 0:
        return (
          <Fade in timeout={400}>
            <Box className="signup-step">
              <Typography variant="h4" fontWeight={700} gutterBottom>Create your account</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Join CouchMe with your university email
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField id="signup-firstName" fullWidth label="First Name" value={form.firstName} onChange={handleChange('firstName')} error={!!errors.firstName} helperText={errors.firstName} />
                <TextField id="signup-lastName" fullWidth label="Last Name" value={form.lastName} onChange={handleChange('lastName')} error={!!errors.lastName} helperText={errors.lastName} />
              </Box>
              <TextField
                id="signup-email" fullWidth label="University Email" value={form.email} onChange={handleChange('email')}
                error={!!errors.email} helperText={errors.email}
                InputProps={{
                  endAdornment: form.email && (
                    <InputAdornment position="end">
                      {isEduEmail(form.email) ? <CheckCircle color="success" /> : <ErrorIcon color="error" />}
                    </InputAdornment>
                  ),
                }}
                sx={{ mt: 2 }}
              />
              {verifiedUniversity && (
                <Alert severity="success" sx={{ mt: 1.5 }}>
                  Verified: {verifiedUniversity}
                </Alert>
              )}
              <TextField
                id="signup-password" fullWidth label="Password" type={showPassword ? 'text' : 'password'}
                value={form.password} onChange={handleChange('password')} error={!!errors.password} helperText={errors.password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mt: 2 }}
              />
              <TextField
                id="signup-confirmPassword" fullWidth label="Confirm Password" type="password"
                value={form.confirmPassword} onChange={handleChange('confirmPassword')}
                error={!!errors.confirmPassword} helperText={errors.confirmPassword}
                sx={{ mt: 2 }}
              />
            </Box>
          </Fade>
        );

      case 1:
        return (
          <Fade in timeout={400}>
            <Box className="signup-step">
              <Typography variant="h4" fontWeight={700} gutterBottom>Enter your referral code</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                You need a referral from an existing CouchMe member to join (Max 5 uses)
              </Typography>
              <TextField
                id="signup-referralCode" fullWidth label="Referral Code" value={form.referralCode}
                onChange={handleChange('referralCode')} error={!!errors.referralCode} helperText={errors.referralCode}
                placeholder="e.g. HAN2024"
                inputProps={{ style: { textTransform: 'uppercase', letterSpacing: 2 } }}
              />
              {referrerDetails && (
                <Paper elevation={0} sx={{ mt: 3, p: 3, borderRadius: 3, backgroundColor: 'background.secondary', border: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={referrerDetails.profilePicture} sx={{ width: 56, height: 56 }}>{referrerDetails.referrerName[0]}</Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>Referred by {referrerDetails.referrerName}</Typography>
                      <Typography variant="body2" color="text.secondary">{referrerDetails.university}</Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                        <Chip size="small" label={`★ ${referrerDetails.hostRating} host`} color="primary" variant="outlined" />
                        <Chip size="small" label={`★ ${referrerDetails.guestRating} guest`} color="secondary" variant="outlined" />
                      </Box>
                    </Box>
                  </Box>
                </Paper>
              )}
            </Box>
          </Fade>
        );

      case 2:
        return (
          <Fade in timeout={400}>
            <Box className="signup-step">
              <Typography variant="h4" fontWeight={700} gutterBottom>Set up your profile</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Tell the community about yourself
              </Typography>
              {errors.submit && (
                <Alert severity="error" sx={{ mb: 2 }}>{errors.submit}</Alert>
              )}
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                <Box className="signup-photo-upload" onClick={() => {}}>
                  {form.profilePicture ? (
                    <Avatar src={form.profilePicture} sx={{ width: 100, height: 100 }} />
                  ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <CloudUpload sx={{ fontSize: 36, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">Upload Photo</Typography>
                    </Box>
                  )}
                </Box>
              </Box>
              <TextField
                id="signup-bio" fullWidth multiline rows={3} label="Bio *" value={form.bio}
                onChange={handleChange('bio')} placeholder="Tell hosts and guests about yourself..."
                error={!!errors.bio} helperText={errors.bio}
                sx={{ mb: 2 }}
              />
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <FormControl fullWidth error={!!errors.gender}>
                  <InputLabel>Gender *</InputLabel>
                  <Select id="signup-gender" value={form.gender} onChange={handleChange('gender')} label="Gender *">
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Non-binary">Non-binary</MenuItem>
                    <MenuItem value="Prefer not to say">Prefer not to say</MenuItem>
                  </Select>
                  {errors.gender && <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>{errors.gender}</Typography>}
                </FormControl>
                <TextField
                  id="signup-dob" fullWidth type="date" value={form.dateOfBirth}
                  onChange={handleChange('dateOfBirth')}
                  error={!!errors.dateOfBirth} helperText={errors.dateOfBirth}
                />
              </Box>
              <FormControl fullWidth error={!!errors.languages}>
                <InputLabel>Languages *</InputLabel>
                <Select
                  id="signup-languages" multiple value={form.languages}
                  onChange={(e) => { setForm({ ...form, languages: e.target.value }); if (errors.languages) setErrors({ ...errors, languages: '' }); }}
                  input={<OutlinedInput label="Languages *" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((val) => <Chip key={val} label={val} size="small" />)}
                    </Box>
                  )}
                >
                  {LANGUAGES.map((lang) => (
                    <MenuItem key={lang} value={lang}>{lang}</MenuItem>
                  ))}
                </Select>
                {errors.languages && <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>{errors.languages}</Typography>}
              </FormControl>
            </Box>
          </Fade>
        );

      case 3:
        return (
          <Fade in timeout={400}>
            <Box className="signup-step">
              <Typography variant="h4" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PrivacyIcon color="primary" /> Privacy & Visibility
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Control how your profile and contact information are shared with other members.
              </Typography>
              {errors.submit && (
                <Alert severity="error" sx={{ mb: 2 }}>{errors.submit}</Alert>
              )}

              <Box sx={{ mb: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel id="signup-visibility-label">Profile Visibility</InputLabel>
                  <Select
                    labelId="signup-visibility-label"
                    id="signup-visibility"
                    value={form.privacy.profileVisibility}
                    label="Profile Visibility"
                    onChange={(e) => handlePrivacyToggle('profileVisibility')(e)}
                  >
                    <MenuItem value="public">Public</MenuItem>
                    <MenuItem value="verified">Verified Users Only</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Profile Activity
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-last-active"
                        checked={form.privacy.showLastActive}
                        onChange={handlePrivacyToggle('showLastActive')}
                      />
                    }
                    label="Show Last Active Status"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-university"
                        checked={form.privacy.showUniversity}
                        onChange={handlePrivacyToggle('showUniversity')}
                      />
                    }
                    label="Show University"
                  />
                </Box>
              </Paper>

              <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Social & Contact Details Visibility
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-email"
                        checked={form.privacy.showEmail}
                        onChange={handlePrivacyToggle('showEmail')}
                      />
                    }
                    label="Show Email Address"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-phone"
                        checked={form.privacy.showPhone}
                        onChange={handlePrivacyToggle('showPhone')}
                      />
                    }
                    label="Show Phone Number"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-instagram"
                        checked={form.privacy.showInstagram}
                        onChange={handlePrivacyToggle('showInstagram')}
                      />
                    }
                    label="Show Instagram"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-linkedin"
                        checked={form.privacy.showLinkedin}
                        onChange={handlePrivacyToggle('showLinkedin')}
                      />
                    }
                    label="Show LinkedIn"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        id="signup-privacy-whatsapp"
                        checked={form.privacy.showWhatsapp}
                        onChange={handlePrivacyToggle('showWhatsapp')}
                      />
                    }
                    label="Show WhatsApp"
                  />
                </Box>
              </Paper>
            </Box>
          </Fade>
        );

      default:
        return null;
    }
  };

  return (
    <Box className="signup-page">
      <Box className="signup-sidebar">
        <Box className="signup-sidebar-content">
          <Typography variant="h3" fontWeight={800} sx={{ color: '#fff', mb: 2 }}>
            Join CouchMe
          </Typography>
          <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 400, mb: 4 }}>
            Free, safe lodging with verified university students worldwide.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {['University-verified members only', 'Referral-based trust system', 'Dual rating system for safety'].map((text, i) => (
              <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'rgba(255,255,255,0.9)' }}>
                <CheckCircle sx={{ fontSize: 20 }} />
                <Typography variant="body2">{text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      <Box className="signup-form-area">
        <Box sx={{ maxWidth: 520, mx: 'auto', width: '100%' }}>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {renderStep()}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0 || loading}
              startIcon={<ArrowBack />}
              sx={{ visibility: activeStep === 0 ? 'hidden' : 'visible' }}
            >
              Back
            </Button>
            <Button
              id="signup-next-btn"
              variant="contained"
              onClick={handleNext}
              disabled={loading}
              endIcon={activeStep < steps.length - 1 && !loading ? <ArrowForward /> : null}
              size="large"
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                activeStep === steps.length - 1 ? 'Complete Signup' : 'Next'
              )}
            </Button>
          </Box>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
            Already have an account?{' '}
            <Button component={Link} to="/login" size="small" sx={{ textTransform: 'none', fontWeight: 600 }}>Log in</Button>
          </Typography>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              disabled
              sx={{
                borderRadius: 'var(--radius-full)',
                textTransform: 'none',
                fontSize: '0.75rem',
                fontWeight: 600,
                px: 2,
                py: 0.5,
                '&.Mui-disabled': {
                  color: 'var(--color-text-secondary)',
                  borderColor: 'var(--color-border)',
                }
              }}
            >
              Link to Verification Guidelines
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
