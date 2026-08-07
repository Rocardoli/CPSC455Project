import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';
import { Box } from '@mui/material';
import { ThemeProvider } from './context/ThemeContext';
import {
  AuthProvider,
  useAuth,
} from './context/AuthContext';
import { AdminModeProvider } from './context/AdminModeContext';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import Landing from './pages/Landing/Landing';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import Browse from './pages/Browse/Browse';
import ListingDetail from './pages/ListingDetail/ListingDetail';
import CreateListing from './pages/CreateListing/CreateListing';
import Profile from './pages/Profile/Profile';
import Bookings from './pages/Bookings/Bookings';
import PastStays from './pages/PastStays/PastStays';
import Settings from './pages/Settings/Settings';
import AdminRatings from './pages/Admin/AdminRatings';
import AdminReports from './pages/Admin/AdminReports';


function HomeRoute() {
  const { currentUser } = useAuth();

  if (currentUser) {
    return <Navigate to="/browse" replace />;
  }

  return <Landing />;
}


function ProtectedRoute() {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

function PublicOnlyRoute() {
  const { currentUser } = useAuth();

  if (currentUser) {
    return <Navigate to="/browse" replace />;
  }

  return <Outlet />;
}

function AppContent() {
  return (
      <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
          }}
      >
        <Header />

        <Box component="main" sx={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomeRoute />} />

            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/browse" element={<Browse />} />
              <Route path="/listing/new" element={<CreateListing />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/listing/:id/edit" element={<CreateListing />} />
              <Route path="/profile/:id" element={<Profile />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/stays" element={<PastStays />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/admin/ratings" element={<AdminRatings />} />
              <Route path="/admin/reports" element={<AdminReports />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Box>

        <Footer />
      </Box>
  );
}


export default function App() {
  return (
      <ThemeProvider>
        <AuthProvider>
          <AdminModeProvider>
            <BrowserRouter>
              <AppContent />
            </BrowserRouter>
          </AdminModeProvider>
        </AuthProvider>
      </ThemeProvider>
  );
}