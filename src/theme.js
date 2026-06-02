import { createTheme } from '@mui/material/styles';

const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: '#FF5A00',
        dark: '#D44B00',
        light: '#FF7B33',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#6B7280',
        dark: '#4B5563',
        light: '#9CA3AF',
        contrastText: '#FFFFFF',
      },
      error: {
        main: '#C13515',
      },
      warning: {
        main: '#FFB400',
      },
      success: {
        main: '#6B7280',
      },
      info: {
        main: '#428BFF',
      },
      background: {
        default: mode === 'dark' ? '#121212' : '#FFFFFF',
        paper: mode === 'dark' ? '#1E1E1E' : '#FFFFFF',
        secondary: mode === 'dark' ? '#2A2A2A' : '#F7F7F7',
      },
      text: {
        primary: mode === 'dark' ? '#F5F5F5' : '#222222',
        secondary: mode === 'dark' ? '#A0A0A0' : '#717171',
      },
      divider: mode === 'dark' ? '#333333' : '#EBEBEB',
    },
    typography: {
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      h1: {
        fontSize: '3rem',
        fontWeight: 800,
        lineHeight: 1.2,
        letterSpacing: '-0.02em',
      },
      h2: {
        fontSize: '2.25rem',
        fontWeight: 700,
        lineHeight: 1.25,
        letterSpacing: '-0.01em',
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 700,
        lineHeight: 1.3,
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 600,
        lineHeight: 1.35,
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      h6: {
        fontSize: '1.125rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      subtitle1: {
        fontSize: '1rem',
        fontWeight: 500,
        lineHeight: 1.5,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.6,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
      },
      caption: {
        fontSize: '0.75rem',
        lineHeight: 1.4,
        color: mode === 'dark' ? '#A0A0A0' : '#717171',
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
        fontSize: '0.9375rem',
      },
    },
    shape: {
      borderRadius: 12,
    },
    shadows: [
      'none',
      '0 1px 2px rgba(0,0,0,0.06)',
      '0 2px 4px rgba(0,0,0,0.06)',
      '0 2px 8px rgba(0,0,0,0.08)',
      '0 4px 12px rgba(0,0,0,0.08)',
      '0 4px 16px rgba(0,0,0,0.12)',
      '0 8px 24px rgba(0,0,0,0.12)',
      '0 8px 28px rgba(0,0,0,0.15)',
      '0 12px 32px rgba(0,0,0,0.16)',
      '0 16px 40px rgba(0,0,0,0.18)',
      ...Array(15).fill('0 16px 40px rgba(0,0,0,0.18)'),
    ],
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '10px 24px',
            fontSize: '0.9375rem',
            fontWeight: 600,
            boxShadow: 'none',
            transition: 'all 200ms ease',
            '&:hover': {
              boxShadow: 'none',
              transform: 'translateY(-1px)',
            },
          },
          containedPrimary: {
            background: 'linear-gradient(135deg, #FF5A00 0%, #D44B00 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #D44B00 0%, #B84100 100%)',
            },
          },
          outlined: {
            borderWidth: 2,
            '&:hover': {
              borderWidth: 2,
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            transition: 'all 300ms ease',
            '&:hover': {
              boxShadow: '0 8px 28px rgba(0,0,0,0.15)',
              transform: 'translateY(-4px)',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 500,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 12,
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            border: `2px solid ${mode === 'dark' ? '#333' : '#EBEBEB'}`,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            backdropFilter: 'blur(12px)',
            backgroundColor: mode === 'dark'
              ? 'rgba(18, 18, 18, 0.9)'
              : 'rgba(255, 255, 255, 0.9)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
    },
  });

export default getTheme;
