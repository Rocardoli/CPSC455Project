import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Stepper, Step, StepLabel,
  Avatar, Chip, Paper, InputAdornment, IconButton, Select,
  MenuItem, FormControl, InputLabel, OutlinedInput, FormHelperText,
  Alert, Fade, Slide,
} from '@mui/material';
import {
  Visibility, VisibilityOff, CheckCircle, Error as ErrorIcon,
  ArrowBack, ArrowForward, CloudUpload, ContentCopy,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { users } from '../../data/mockData';
import './Signup.css';

const steps = ['Account', 'Referral', 'Verify Email', 'Profile Setup'];

const LANGUAGES = ['English', 'French', 'Spanish', 'Mandarin', 'Hindi', 'Japanese', 'Korean', 'German', 'Portuguese', 'Arabic'];

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    referralCode: '', verificationCode: '',
    bio: '', gender: '', dateOfBirth: '', languages: [],
    profilePicture: '',
  });

  const validReferralCodes = users.map(u => u.referralCode);
  const referrer = users.find(u => u.referralCode === form.referralCode.toUpperCase());

  const isEduEmail = (email) => /\.(edu|ca|ac\.\w+)$/i.test(email);

  const handleChange = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    if (errors[field]) setErrors({ ...errors, [field]: '' });
  };

  const validateStep = () => {
    const newErrors = {};
    if (activeStep === 0) {
      if (!form.firstName.trim()) newErrors.firstName = 'First name required';
      if (!form.lastName.trim()) newErrors.lastName = 'Last name required';
      if (!form.email.trim()) newErrors.email = 'Email required';
      else if (!isEduEmail(form.email)) newErrors.email = 'Must be a university email (.edu, .ca, etc.)';
      if (!form.password) newErrors.password = 'Password required';
      else if (form.password.length < 8) newErrors.password = 'At least 8 characters';
      if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    } else if (activeStep === 1) {
      if (!form.referralCode.trim()) newErrors.referralCode = 'Referral code required';
      else if (!validReferralCodes.includes(form.referralCode.toUpperCase())) newErrors.referralCode = 'Invalid referral code';
    } else if (activeStep === 2) {
      if (!form.verificationCode.trim()) newErrors.verificationCode = 'Enter verification code';
      else if (form.verificationCode.length !== 6 || !/^\d+$/.test(form.verificationCode)) newErrors.verificationCode = 'Must be 6 digits';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (activeStep === steps.length - 1) {
        signup(form);
        navigate('/browse');
      } else {
        setActiveStep((prev) => prev + 1);
      }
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
                error={!!errors.email} helperText={errors.email || (form.email && isEduEmail(form.email) ? '' : '')}
                InputProps={{
                  endAdornment: form.email && (
                    <InputAdornment position="end">
                      {isEduEmail(form.email) ? <CheckCircle color="success" /> : <ErrorIcon color="error" />}
                    </InputAdornment>
                  ),
                }}
                sx={{ mt: 2 }}
              />
              {form.email && isEduEmail(form.email) && (
                <Alert severity="success" sx={{ mt: 1 }}>Valid university email detected!</Alert>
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
                You need a referral from an existing CouchMe member
              </Typography>
              <TextField
                id="signup-referralCode" fullWidth label="Referral Code" value={form.referralCode}
                onChange={handleChange('referralCode')} error={!!errors.referralCode} helperText={errors.referralCode}
                placeholder="e.g. SARAH2024"
                inputProps={{ style: { textTransform: 'uppercase', letterSpacing: 2 } }}
              />
              {referrer && (
                <Paper elevation={0} sx={{ mt: 3, p: 3, borderRadius: 3, backgroundColor: 'background.secondary', border: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={referrer.profilePicture} sx={{ width: 56, height: 56 }}>{referrer.firstName[0]}</Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>Referred by {referrer.firstName} {referrer.lastName}</Typography>
                      <Typography variant="body2" color="text.secondary">{referrer.university}</Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                        <Chip size="small" label={`★ ${referrer.hostRating} host`} color="primary" variant="outlined" />
                        <Chip size="small" label={`★ ${referrer.guestRating} guest`} color="secondary" variant="outlined" />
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
              <Typography variant="h4" fontWeight={700} gutterBottom>Verify your email</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                We've sent a 6-digit code to
              </Typography>
              <Typography variant="subtitle1" fontWeight={600} color="primary.main" sx={{ mb: 3 }}>
                {form.email}
              </Typography>
              <TextField
                id="signup-verificationCode" fullWidth label="Verification Code" value={form.verificationCode}
                onChange={handleChange('verificationCode')} error={!!errors.verificationCode} helperText={errors.verificationCode}
                placeholder="000000"
                inputProps={{ maxLength: 6, style: { textAlign: 'center', letterSpacing: 8, fontSize: '1.5rem', fontWeight: 700 } }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
                Didn't receive the code? <Button size="small" sx={{ textTransform: 'none' }}>Resend</Button>
              </Typography>
              <Alert severity="info" sx={{ mt: 2 }}>
                For demo purposes, any 6-digit number will work.
              </Alert>
            </Box>
          </Fade>
        );

      case 3:
        return (
          <Fade in timeout={400}>
            <Box className="signup-step">
              <Typography variant="h4" fontWeight={700} gutterBottom>Set up your profile</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Tell the community about yourself
              </Typography>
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
                id="signup-bio" fullWidth multiline rows={3} label="Bio" value={form.bio}
                onChange={handleChange('bio')} placeholder="Tell hosts and guests about yourself..."
                sx={{ mb: 2 }}
              />
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <FormControl fullWidth>
                  <InputLabel>Gender</InputLabel>
                  <Select id="signup-gender" value={form.gender} onChange={handleChange('gender')} label="Gender">
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Non-binary">Non-binary</MenuItem>
                    <MenuItem value="Prefer not to say">Prefer not to say</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  id="signup-dob" fullWidth type="date" label="Date of Birth" value={form.dateOfBirth}
                  onChange={handleChange('dateOfBirth')} InputLabelProps={{ shrink: true }}
                />
              </Box>
              <FormControl fullWidth>
                <InputLabel>Languages</InputLabel>
                <Select
                  id="signup-languages" multiple value={form.languages}
                  onChange={(e) => setForm({ ...form, languages: e.target.value })}
                  input={<OutlinedInput label="Languages" />}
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
              </FormControl>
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
              disabled={activeStep === 0}
              startIcon={<ArrowBack />}
              sx={{ visibility: activeStep === 0 ? 'hidden' : 'visible' }}
            >
              Back
            </Button>
            <Button
              id="signup-next-btn"
              variant="contained"
              onClick={handleNext}
              endIcon={activeStep < steps.length - 1 ? <ArrowForward /> : null}
              size="large"
            >
              {activeStep === steps.length - 1 ? 'Complete Signup' : 'Next'}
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
              🔞 Must be 18+ to join CouchMe
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
