import { Box, Typography, Grid, Link as MuiLink, IconButton, Divider, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { GitHub, Twitter, Instagram } from '@mui/icons-material';

export default function Footer() {
  const theme = useTheme();

  const footerLinks = [
    {
      title: 'CouchMe',
      links: [
        { label: 'About', path: '/' },
        { label: 'How it works', path: '/' },
        { label: 'Safety', path: '/' },
        { label: 'Careers', path: '/' },
      ],
    },
    {
      title: 'Hosting',
      links: [
        { label: 'List your space', path: '/listing/new' },
        { label: 'Host guidelines', path: '/' },
        { label: 'Responsible hosting', path: '/' },
      ],
    },
    {
      title: 'Traveling',
      links: [
        { label: 'Browse listings', path: '/browse' },
        { label: 'Guest guidelines', path: '/' },
        { label: 'Travel tips', path: '/' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help center', path: '/' },
        { label: 'Contact us', path: '/' },
        { label: 'Privacy policy', path: '/' },
        { label: 'Terms of service', path: '/' },
      ],
    },
  ];

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: theme.palette.mode === 'dark' ? '#0A0A0A' : '#F7F7F7',
        borderTop: '1px solid',
        borderColor: 'divider',
        mt: 'auto',
      }}
    >
      <Box sx={{ maxWidth: 'var(--max-width)', mx: 'auto', px: { xs: 2, md: 3 }, py: 6 }}>
        {/* <Grid container spacing={4}>
          {footerLinks.map((section) => (
            <Grid size={{ xs: 6, sm: 3 }} key={section.title}>
              <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                {section.title}
              </Typography>
              {section.links.map((link) => (
                <>
                <MuiLink
                  key={link.label}
                  component={Link}
                  to={link.path}
                  display="block"
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    py: 0.5,
                    textDecoration: 'none',
                    transition: 'color 150ms ease',
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {link.label}
                </MuiLink>
                <br></br>
                </>
              ))}
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ my: 4 }} /> */}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
            <svg width="24" height="18" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '6px', display: 'inline-block', verticalAlign: 'middle' }}>
              <rect x="4" y="2" width="20" height="10" rx="3" fill="#FF5A00" />
              <rect x="1" y="8" width="4" height="9" rx="2" fill="#D44B00" />
              <rect x="23" y="8" width="4" height="9" rx="2" fill="#D44B00" />
              <rect x="4" y="9" width="20" height="7" rx="2" fill="#FF7B33" />
              <line x1="14" y1="9" x2="14" y2="16" stroke="#D44B00" strokeWidth="1.5" />
              <rect x="6" y="16" width="2" height="3" rx="0.5" fill="#6B7280" />
              <rect x="20" y="16" width="2" height="3" rx="0.5" fill="#6B7280" />
            </svg>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #FF5A00, #E05300)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              CouchMe
            </Typography>
          </Box>
            <Typography variant="caption" color="text.secondary">
              © {new Date().getFullYear()} CouchMe. Free lodging for verified students.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
              <Twitter fontSize="small" />
            </IconButton>
            <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
              <Instagram fontSize="small" />
            </IconButton>
            <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
              <GitHub fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
