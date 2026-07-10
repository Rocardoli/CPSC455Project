import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Avatar,
  Rating,
  Typography,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import SchoolIcon from '@mui/icons-material/School';
import ExploreIcon from '@mui/icons-material/Explore';
import HotelIcon from '@mui/icons-material/Hotel';
import StarIcon from '@mui/icons-material/Star';
import ShieldIcon from '@mui/icons-material/Shield';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';
import HomeIcon from '@mui/icons-material/Home';
import { listings, users, getUserById } from '../../data/mockData';
import './Landing.css';

// --- Animated Counter Hook ---
function useAnimatedCounter(target, duration = 1800, shouldStart = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;
    let startTime = null;
    const numericTarget = parseInt(target, 10) || 0;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setCount(Math.floor(eased * numericTarget));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }, [target, duration, shouldStart]);

  return count;
}

// --- Intersection Observer Hook ---
function useInView(options = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.unobserve(element);
      }
    }, { threshold: 0.2, ...options });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, inView];
}

// --- Particles ---
function HeroParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        size: Math.random() * 6 + 2,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: Math.random() * 10 + 8,
      })),
    []
  );

  return (
    <div className="hero-particles">
      {particles.map((p) => (
        <div
          key={p.id}
          className="hero-particle"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

// --- University Data ---
const universityColors = {
  'University of Toronto': '#002A5C',
  'University of British Columbia': '#002145',
  'McGill University': '#ED1B2F',
  'University of Waterloo': '#FFD54F',
  'University of Alberta': '#007C41',
  'Harvard University': '#A51C30',
  'Stanford University': '#8C1515',
  'New York University': '#57068C',
  'York University': '#E31837',
  "Queen's University": '#B90E31',
  'Simon Fraser University': '#A6192E',
};

export default function Landing() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  // InView refs
  const [howRef, howInView] = useInView();
  const [featuredRef, featuredInView] = useInView();
  const [uniRef, uniInView] = useInView();
  const [statsRef, statsInView] = useInView();

  // Animated counters
  const uniCount = useAnimatedCounter(8, 1500, statsInView);
  const listingCount = useAnimatedCounter(12, 1500, statsInView);
  const verifiedCount = useAnimatedCounter(100, 1800, statsInView);

  // Featured listings (top 6 by rating)
  const featuredListings = useMemo(
    () =>
      [...listings]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6),
    []
  );

  // Unique universities
  const universities = useMemo(
    () => [...new Set(users.map((u) => u.university))],
    []
  );

  const handleSearch = () => {
    navigate('/browse');
  };

  return (
    <div className="landing-page">
      {/* ========== HERO ========== */}
      <section className="landing-hero" id="hero-section">
        <HeroParticles />

        <div className="hero-content">
          <div className="hero-badge">
            <ShieldIcon sx={{ fontSize: 16, color: '#6B7280' }} />
            <span>Verified University Students Only</span>
          </div>

          <h1 className="hero-title">
            Couchsurf With People <span className="hero-title-accent">You Will Know</span>
          </h1>

          {/* Call to Actions for Auth */}
          <div className="hero-ctas" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/signup')}
              sx={{
                background: 'linear-gradient(135deg, #FF6F61 0%, #E35D5B 100%)',
                color: 'white',
                fontWeight: 'bold',
                px: 4,
                py: 1.5,
                borderRadius: '30px',
                boxShadow: '0 4px 15px rgba(255, 111, 97, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #E35D5B 0%, #C24D4B 100%)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
              sx={{
                borderColor: '#FF6F61',
                color: '#FF6F61',
                fontWeight: 'bold',
                px: 4,
                py: 1.5,
                borderRadius: '30px',
                ml: 2,
                '&:hover': {
                  borderColor: '#E35D5B',
                  background: 'rgba(255, 111, 97, 0.08)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              Log In
            </Button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll-indicator">
          <KeyboardArrowDownIcon sx={{ fontSize: 32 }} />
        </div>
      </section>

      {/* ========== UNIVERSITY PARTNERS ========== */}
      <section
        className="university-section"
        id="university-partners-section"
        ref={uniRef}
        style={{
          opacity: uniInView ? 1 : 0,
          transform: uniInView ? 'translateY(0)' : 'translateY(30px)',
          transition: 'opacity 0.7s ease-out, transform 0.7s ease-out',
        }}
      >
        <div className="container">
          <div className="section-header">
            <p className="section-overline">Our Community</p>
            <h2 className="section-title">Students From Top Universities</h2>
            <p className="section-description">
              CouchMe connects students from leading Canadian & American universities.
            </p>
          </div>

          <div className="university-grid">
            {universities.map((uni, index) => {
              const color = universityColors[uni] || '#666';
              const initials = uni
                .split(' ')
                .filter((w) => w[0] === w[0].toUpperCase() && w.length > 2)
                .map((w) => w[0])
                .join('')
                .slice(0, 2);

              return (
                <div
                  key={uni}
                  className="university-chip"
                  id={`university-chip-${index}`}
                  style={{
                    transitionDelay: `${index * 0.05}s`,
                  }}
                >
                  <div
                    className="university-chip-icon"
                    style={{ background: color }}
                  >
                    {initials}
                  </div>
                  <span>{uni}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========== STATS ========== */}
      <section
        className="stats-section"
        id="stats-section"
        ref={statsRef}
      >
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card" id="stat-universities">
              <div className="stat-value">{uniCount}+</div>
              <div className="stat-label">Partner Universities</div>
            </div>
            <div className="stat-card" id="stat-listings">
              <div className="stat-value">{listingCount}+</div>
              <div className="stat-label">Active Listings</div>
            </div>
            <div className="stat-card" id="stat-verified">
              <div className="stat-value">{verifiedCount}%</div>
              <div className="stat-label">Verified Students</div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== HOW IT WORKS ========== */}
      <section
        className="landing-section"
        id="how-it-works-section"
        ref={howRef}
        style={{
          opacity: howInView ? 1 : 0,
          transform: howInView ? 'translateY(0)' : 'translateY(30px)',
          transition: 'opacity 0.7s ease-out, transform 0.7s ease-out',
        }}
      >
        <div className="container">
          <div className="section-header">
            <p className="section-overline">Simple & Secure</p>
            <h2 className="section-title">How CouchMe Works</h2>
            <p className="section-description">
              Four simple steps to find free lodging with verified students across Canada & the USA.
            </p>
          </div>

          <div className="how-it-works-grid">
            {[
              {
                icon: <SchoolIcon sx={{ fontSize: 36, color: '#FF5A00' }} />,
                title: 'Sign Up & Verify',
                description:
                  'Create your account with a university email. Get a referral from an existing member to join the community.',
                step: 1,
              },
              {
                icon: <ExploreIcon sx={{ fontSize: 36, color: '#FF5A00' }} />,
                title: 'Browse Couches',
                description:
                  'Explore listings from verified student hosts across Canada & the USA. Filter by city, dates, amenities, and more.',
                step: 2,
              },
              {
                icon: <HotelIcon sx={{ fontSize: 36, color: '#FF5A00' }} />,
                title: 'Stay & Connect',
                description:
                  'Book your stay, connect with your host, and enjoy free lodging while making lifelong friendships.',
                step: 3,
              },
              {
                icon: <HomeIcon sx={{ fontSize: 36, color: '#FF5A00' }} />,
                title: 'Host & Give Back',
                description:
                  'List your own couch, verify your preferences, and host traveling students to build a trusted, reciprocal safety net.',
                step: 4,
              },
            ].map((item, index) => (
              <Card
                key={item.step}
                className="how-it-works-card"
                id={`how-it-works-card-${item.step}`}
                elevation={0}
                sx={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border-light)',
                  borderRadius: 'var(--radius-md)',
                  position: 'relative',
                  overflow: 'visible',
                  animationDelay: `${index * 0.15}s`,
                }}
              >
                <span className="step-number">{item.step}</span>
                <div className="step-icon-wrapper">{item.icon}</div>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-description">{item.description}</p>
                {index < 3 && (
                  <span className="step-connector">
                    <ArrowRightAltIcon sx={{ fontSize: 32 }} />
                  </span>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FEATURED LISTINGS ========== */}
      <section
        className="landing-section landing-section-dark"
        id="featured-listings-section"
        ref={featuredRef}
        style={{
          opacity: featuredInView ? 1 : 0,
          transform: featuredInView ? 'translateY(0)' : 'translateY(30px)',
          transition: 'opacity 0.7s ease-out, transform 0.7s ease-out',
        }}
      >
        <div className="container">
          <div className="section-header">
            <p className="section-overline">Featured Stays</p>
            <h2 className="section-title">Popular Couches Near You</h2>
            <p className="section-description">
              Hand-picked listings from top-rated student hosts.
            </p>
          </div>

          <div className="featured-listings-grid">
            {featuredListings.map((listing, index) => {
              const host = getUserById(listing.hostId);
              return (
                <Link
                  key={listing.id}
                  to={`/listing/${listing.id}`}
                  className="listing-card-link"
                  id={`featured-listing-${listing.id}`}
                  style={{
                    animationDelay: `${index * 0.1}s`,
                  }}
                >
                  <Card
                    className="listing-card"
                    elevation={0}
                    sx={{
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border-light)',
                      boxShadow: 'var(--shadow-card)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    {/* Image */}
                    <div className="listing-card-image-wrapper">
                      <img
                        className="listing-card-image"
                        src={listing.images[0]}
                        alt={listing.title}
                        loading="lazy"
                      />
                      <div className="listing-card-rating-badge">
                        <StarIcon sx={{ fontSize: 14, color: '#FFD700' }} />
                        {listing.rating}
                      </div>
                    </div>

                    {/* Body */}
                    <CardContent className="listing-card-body" sx={{ p: '16px !important' }}>
                      <h3 className="listing-card-title">{listing.title}</h3>
                      <p className="listing-card-city">
                        <LocationOnIcon
                          sx={{
                            fontSize: 14,
                            verticalAlign: 'text-bottom',
                            mr: 0.3,
                            color: 'var(--color-text-tertiary)',
                          }}
                        />
                        {listing.location.city}, {listing.location.province}
                      </p>

                      {/* Host */}
                      {host && (
                        <div className="listing-card-host">
                          <Avatar
                            src={host.profilePicture}
                            alt={host.firstName}
                            sx={{ width: 28, height: 28 }}
                          />
                          <span className="listing-card-host-name">
                            {host.firstName} {host.lastName[0]}.
                          </span>
                          <Rating
                            value={host.hostRating}
                            precision={0.1}
                            size="small"
                            readOnly
                            sx={{ ml: 'auto' }}
                          />
                        </div>
                      )}

                      {/* Tags */}
                      <div className="listing-card-tags">
                        {listing.tags.slice(0, 3).map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{
                              fontSize: '0.7rem',
                              height: 24,
                              fontWeight: 500,
                              background: 'var(--color-bg-tertiary)',
                              color: 'var(--color-text-secondary)',
                              border: 'none',
                            }}
                          />
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          <Box sx={{ textAlign: 'center', mt: 5 }}>
            <Button
              id="view-all-listings-btn"
              component={Link}
              to="/browse"
              variant="outlined"
              endIcon={<ArrowForwardIcon />}
              sx={{
                borderRadius: 'var(--radius-sm)',
                borderColor: 'var(--color-primary)',
                color: 'var(--color-primary)',
                fontWeight: 600,
                px: 4,
                py: 1.2,
                textTransform: 'none',
                fontSize: '0.95rem',
                '&:hover': {
                  borderColor: 'var(--color-primary-dark)',
                  background: 'rgba(255, 56, 92, 0.06)',
                },
              }}
            >
              View All Listings
            </Button>
          </Box>
        </div>
      </section>





      {/* ========== BOTTOM CTA ========== */}
      <section className="landing-cta-section" id="cta-section">
        <div className="container">
          <h2 className="cta-title">Ready to Find Your Next Couch?</h2>
          <p className="cta-description">
            Join thousands of verified students sharing free stays across Canada & the USA.
          </p>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              id="cta-signup-btn"
              component={Link}
              to="/signup"
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                background: 'linear-gradient(135deg, #FF5A00, #D44B00)',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 600,
                textTransform: 'none',
                px: 5,
                py: 1.5,
                fontSize: '1rem',
                boxShadow: '0 4px 20px rgba(255, 90, 0, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #D44B00, #B84100)',
                  boxShadow: '0 6px 28px rgba(255, 90, 0, 0.45)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.25s ease',
              }}
            >
              Get Started Free
            </Button>
            <Button
              id="cta-browse-btn"
              component={Link}
              to="/browse"
              variant="outlined"
              size="large"
              sx={{
                borderRadius: 'var(--radius-sm)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
                fontWeight: 600,
                textTransform: 'none',
                px: 5,
                py: 1.5,
                fontSize: '1rem',
                '&:hover': {
                  borderColor: 'var(--color-primary)',
                  color: 'var(--color-primary)',
                  background: 'rgba(255, 56, 92, 0.04)',
                },
              }}
            >
              Browse Listings
            </Button>
          </Box>
        </div>
      </section>
    </div>
  );
}
