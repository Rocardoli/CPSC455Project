import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Badge,
  Divider,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemButton,
} from '@mui/material';
import {
  DarkMode,
  LightMode,
  Person,
  Logout,
  Settings,
  History,
  BookmarkBorder,
  Add,
  Menu as MenuIcon,
  Close,
  Home,
  Search,
  EventNote,
  AdminPanelSettings,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import './Header.css';
import DevUserSwitcher from '../DevUserSwitcher/DevUserSwitcher';

function isAdminUser(user) {
  return user?.role === 'admin' || user?.isAdmin === true;
}

export default function Header() {
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isAdmin = isAuthenticated && isAdminUser(currentUser);

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuOpen = Boolean(anchorEl);

  const handleProfileMenu = (e) => setAnchorEl(e.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);
  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const navItems = isAdmin
    ? [
        { label: 'Review Reports', path: '/admin/reports', icon: <AdminPanelSettings />, auth: true },
      ]
    : [
        { label: 'Browse', path: '/browse', icon: <Search />, auth: true },
        { label: 'Bookings', path: '/bookings', icon: <EventNote />, auth: true },
        { label: 'Past Stays', path: '/stays', icon: <History />, auth: true },
      ].filter(item => !item.auth || isAuthenticated);

  const isActive = (path) => location.pathname === path;

  const mobileDrawer = (
    <Box sx={{ width: 280, p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>CouchMe</Typography>
        <IconButton onClick={handleDrawerToggle}><Close /></IconButton>
      </Box>
      <Divider sx={{ mb: 2 }} />
      {isAuthenticated && currentUser && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, p: 1 }}>
          <Avatar src={currentUser.profilePicture} sx={{ width: 44, height: 44 }}>{currentUser.firstName[0]}</Avatar>
          <Box>
            <Typography variant="subtitle2" fontWeight={600}>{currentUser.firstName} {currentUser.lastName}</Typography>
            <Typography variant="caption" color="text.secondary">{currentUser.university}</Typography>
          </Box>
        </Box>
      )}
      <List>
        {navItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton component={Link} to={item.path} onClick={handleDrawerToggle} selected={isActive(item.path)}>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
        {isAuthenticated && currentUser && !isAdmin && (
          <ListItem disablePadding>
            <ListItemButton component={Link} to="/listing/new" onClick={handleDrawerToggle}>
              <ListItemIcon><Add /></ListItemIcon>
              <ListItemText primary="Create Listing" />
            </ListItemButton>
          </ListItem>
        )}
        {isAuthenticated && currentUser && !isAdmin && (
          <ListItem disablePadding>
            <ListItemButton component={Link} to={`/profile/${currentUser?.id}`} onClick={handleDrawerToggle}>
              <ListItemIcon><Person /></ListItemIcon>
              <ListItemText primary="My Profile" />
            </ListItemButton>
          </ListItem>
        )}
        {isAuthenticated && currentUser && !isAdmin && (
          <ListItem disablePadding>
            <ListItemButton component={Link} to="/settings" onClick={handleDrawerToggle}>
              <ListItemIcon><Settings /></ListItemIcon>
              <ListItemText primary="Settings" />
            </ListItemButton>
          </ListItem>
        )}
        <ListItem disablePadding>
          <ListItemButton onClick={toggleTheme}>
            <ListItemIcon>{mode === 'dark' ? <LightMode /> : <DarkMode />}</ListItemIcon>
            <ListItemText primary={mode === 'dark' ? 'Light Mode' : 'Dark Mode'} />
          </ListItemButton>
        </ListItem>
        {isAuthenticated && currentUser && (
          <ListItem disablePadding>
            <ListItemButton onClick={() => { logout(); navigate('/login'); handleDrawerToggle(); }}>
              <ListItemIcon><Logout /></ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="sticky" color="default" elevation={0} className="header">
        <Toolbar sx={{ maxWidth: 'var(--max-width)', width: '100%', mx: 'auto', px: { xs: 2, md: 3 } }}>
          {/* Logo */}
          <Link to={isAdmin ? "/admin/reports" : isAuthenticated && currentUser ? "/browse" : "/"} className="header-logo" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <svg width="28" height="20" viewBox="0 0 28 20" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px', display: 'inline-block', verticalAlign: 'middle' }}>
              <rect x="4" y="2" width="20" height="10" rx="3" fill="#FF5A00" />
              <rect x="1" y="8" width="4" height="9" rx="2" fill="#D44B00" />
              <rect x="23" y="8" width="4" height="9" rx="2" fill="#D44B00" />
              <rect x="4" y="9" width="20" height="7" rx="2" fill="#FF7B33" />
              <line x1="14" y1="9" x2="14" y2="16" stroke="#D44B00" strokeWidth="1.5" />
              <rect x="6" y="16" width="2" height="3" rx="0.5" fill="#6B7280" />
              <rect x="20" y="16" width="2" height="3" rx="0.5" fill="#6B7280" />
            </svg>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #FF5A00, #E05300)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.5px',
              }}
            >
              CouchMe
            </Typography>
          </Link>

          {/* Desktop Nav */}
          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 0.5, mx: 'auto' }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  sx={{
                    px: 2.5,
                    py: 1,
                    borderRadius: 'var(--radius-full)',
                    color: isActive(item.path) ? 'primary.main' : 'text.primary',
                    fontWeight: isActive(item.path) ? 700 : 500,
                    backgroundColor: isActive(item.path) ? 'rgba(255, 56, 92, 0.08)' : 'transparent',
                    '&:hover': {
                      backgroundColor: isActive(item.path) ? 'rgba(255, 56, 92, 0.12)' : 'action.hover',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          {/* Right side actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {!isMobile && isAuthenticated && currentUser && !isAdmin && (
              <Button
                component={Link}
                to="/listing/new"
                variant="outlined"
                color="primary"
                size="small"
                startIcon={<Add />}
                sx={{ borderRadius: 'var(--radius-full)', mr: 1 }}
              >
                Host a place
              </Button>
            )}

            <IconButton onClick={toggleTheme} size="small" sx={{ color: 'text.secondary' }}>
              {mode === 'dark' ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
            </IconButton>

            {/* {!isMobile && <DevUserSwitcher />} */}

            {isAuthenticated && currentUser ? (
              <>
                <IconButton onClick={handleProfileMenu} sx={{ p: 0.5 }}>
                  <Avatar
                    src={currentUser.profilePicture}
                    alt={currentUser.firstName}
                    sx={{ width: 36, height: 36, border: '2px solid', borderColor: 'primary.main' }}
                  >
                    {currentUser.firstName[0]}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={menuOpen}
                  onClose={handleCloseMenu}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  PaperProps={{
                    sx: {
                      mt: 1,
                      minWidth: 220,
                      borderRadius: 3,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                    },
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700}>{currentUser.firstName} {currentUser.lastName}</Typography>
                    <Typography variant="caption" color="text.secondary">{currentUser.email}</Typography>
                  </Box>
                  <Divider />
                  {isAdmin ? (
                    <MenuItem onClick={() => { navigate('/admin/reports'); handleCloseMenu(); }}>
                      <ListItemIcon><AdminPanelSettings fontSize="small" /></ListItemIcon>
                      <ListItemText>Review Reports</ListItemText>
                    </MenuItem>
                  ) : (
                    <>
                      <MenuItem onClick={() => { navigate(`/profile/${currentUser.id}`); handleCloseMenu(); }}>
                        <ListItemIcon><Person fontSize="small" /></ListItemIcon>
                        <ListItemText>My Profile</ListItemText>
                      </MenuItem>
                      <MenuItem onClick={() => { navigate('/bookings'); handleCloseMenu(); }}>
                        <ListItemIcon><BookmarkBorder fontSize="small" /></ListItemIcon>
                        <ListItemText>Bookings</ListItemText>
                      </MenuItem>
                      <MenuItem onClick={() => { navigate('/stays'); handleCloseMenu(); }}>
                        <ListItemIcon><History fontSize="small" /></ListItemIcon>
                        <ListItemText>Past Stays</ListItemText>
                      </MenuItem>
                      <MenuItem onClick={() => { navigate('/settings'); handleCloseMenu(); }}>
                        <ListItemIcon><Settings fontSize="small" /></ListItemIcon>
                        <ListItemText>Settings</ListItemText>
                      </MenuItem>
                    </>
                  )}
                  <Divider />
                  <MenuItem onClick={() => { logout(); navigate('/login'); handleCloseMenu(); }}>
                    <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                    <ListItemText>Logout</ListItemText>
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button component={Link} to="/login" variant="text" size="small">Log in</Button>
                <Button component={Link} to="/signup" variant="contained" size="small">Sign up</Button>
              </Box>
            )}

            {isMobile && (
              <IconButton onClick={handleDrawerToggle} sx={{ ml: 0.5 }}>
                <MenuIcon />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
      >
        {mobileDrawer}
      </Drawer>
    </>
  );
}
