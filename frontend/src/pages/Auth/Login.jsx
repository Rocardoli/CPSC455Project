import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  TextField,
  Button,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon,
  SchoolOutlined,
  VerifiedUserOutlined,
  PeopleOutlined,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const result = await login(email, password);

    if (result.success) {
      navigate('/browse');
    } else {
      setError(result.error || 'Invalid email or password. Try one of the mock user emails (e.g. han.zhang@utoronto.ca).');
      setLoading(false);
    }
  };

  return (
    <section className="login-page">
      <div className="login-container animate-scale-in">
        {/* Left Branding Panel */}
        <aside className="login-branding" aria-label="CouchMe branding">
          <div className="login-branding-content">
            <div className="login-branding-logo">
              Couch<span className="logo-accent">Me</span>
            </div>
            <p className="login-branding-tagline">
              Free student lodging powered by trust, community, and verified university connections.
            </p>
            <div className="login-branding-features">
              <div className="branding-feature">
                <span className="branding-feature-icon">
                  <SchoolOutlined sx={{ fontSize: 16, color: '#fff' }} />
                </span>
                Verified university students only
              </div>
              <div className="branding-feature">
                <span className="branding-feature-icon">
                  <VerifiedUserOutlined sx={{ fontSize: 16, color: '#fff' }} />
                </span>
                Trust-based rating system
              </div>
              <div className="branding-feature">
                <span className="branding-feature-icon">
                  <PeopleOutlined sx={{ fontSize: 16, color: '#fff' }} />
                </span>
                Growing community of 10,000+
              </div>
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="login-form-section">
          <header className="login-form-header animate-fade-in-up">
            <h1>Welcome back</h1>
            <p>Sign in to continue your journey</p>
          </header>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <Alert
                id="login-error-alert"
                severity="error"
                className="login-error"
                sx={{ borderRadius: 'var(--radius-sm)' }}
                onClose={() => setError('')}
              >
                {error}
              </Alert>
            )}

            <TextField
              id="login-email"
              label="University Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              required
              autoComplete="email"
              autoFocus
              placeholder="you@university.ca"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: 'var(--color-text-tertiary)' }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 'var(--radius-sm)',
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'var(--color-primary)',
                  },
                },
                '& .MuiInputLabel-root.Mui-focused': {
                  color: 'var(--color-primary)',
                },
              }}
            />

            <TextField
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: 'var(--color-text-tertiary)' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        id="login-toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        size="small"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 'var(--radius-sm)',
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'var(--color-primary)',
                  },
                },
                '& .MuiInputLabel-root.Mui-focused': {
                  color: 'var(--color-primary)',
                },
              }}
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    id="login-remember-me"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    size="small"
                    sx={{
                      color: 'var(--color-text-tertiary)',
                      '&.Mui-checked': { color: 'var(--color-primary)' },
                    }}
                  />
                }
                label="Remember me"
                slotProps={{
                  typography: {
                    sx: {
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-text-secondary)',
                    },
                  },
                }}
              />
              <Link
                to="#"
                id="login-forgot-password"
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-primary)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                Forgot password?
              </Link>
            </div>

            <Button
              id="login-submit-btn"
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                bgcolor: 'var(--color-primary)',
                borderRadius: 'var(--radius-sm)',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: 'var(--font-size-md)',
                py: 1.5,
                boxShadow: '0 4px 14px rgba(255, 56, 92, 0.35)',
                '&:hover': {
                  bgcolor: 'var(--color-primary-dark)',
                  boxShadow: '0 6px 20px rgba(255, 56, 92, 0.45)',
                  transform: 'translateY(-1px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: '#fff' }} />
              ) : (
                'Log In'
              )}
            </Button>
          </form>

          <footer className="login-footer animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <p>
              Don&apos;t have an account?{' '}
              <Link to="/signup" id="login-signup-link">
                Sign up
              </Link>
            </p>
            <div style={{ marginTop: '16px' }}>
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
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
