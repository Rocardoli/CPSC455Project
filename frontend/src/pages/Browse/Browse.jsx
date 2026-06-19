import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import {
  Box, Typography, TextField, Button, Chip, Drawer, Slider, Radio,
  RadioGroup, FormControlLabel, FormControl, FormLabel, Select, MenuItem,
  InputLabel, OutlinedInput, Badge, IconButton, useTheme, useMediaQuery,
  InputAdornment, Divider, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import {
  FilterList, Map as MapIcon, ViewList, Search, Close, Tune,
  Sort as SortIcon,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { getUserById } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import ListingCard from '../../components/ListingCard/ListingCard';
import './Browse.css';
import { useEffect } from 'react';

// Fix leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const CATEGORIES = ['All', 'Host Attending Hackathon', 'Host Attending Internship', 'Host Attending Exchange'];

const UNIVERSITIES = ["University of British Columbia", "Simon Fraser University", "McGill University"];
const ALL_LANGUAGES = ['English', 'French', 'Spanish', 'Mandarin', 'Hindi', 'Japanese', 'Korean', 'German', 'Portuguese'];

export default function Browse() {
  const { currentUser, switchUser, allUsers } = useAuth();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const [searchLocation, setSearchLocation] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showMap, setShowMap] = useState(!isMobile);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [listings, setListings] = useState([]);
  
  const [dateError, setDateError] = useState(false);

  const [filters, setFilters] = useState({
    default: true,
    minRating: 1,
    gender: 'Any',
    ageRange: [18, 40],
    universities: [],
    languages: [],
    minStay: 1,
    checkIn: (new Date()).toISOString().split('T')[0],
    checkOut: (new Date()).toISOString().split('T')[0],
  });

  function applyFilter() {
    setFilters({ ...filters, default: false })
    axios.get("http://localhost:8080/filter/filter-listings", {
        params: {
          id: currentUser.id,
          filters
        }
    }).then((result) => {
      setListings(result.data.result);
    });
  }

  useEffect(() => {
    applyFilter();
  }, [])

  // Edit this function
  const filteredListings = useMemo(() => {

    let result = [...listings];

    // TODO: Update to search results returned by API call
    if (searchLocation.trim()) {
      const q = searchLocation.toLowerCase();
      result = result.filter(l =>
        l.location.city.toLowerCase().includes(q) ||
        l.location.province.toLowerCase().includes(q)
      );
    }

    // TODO: Remove
    if (activeCategory !== 'All') {
      result = result.filter(l => l.tags.some(t => t.toLowerCase() === activeCategory.toLowerCase()));
    }

    // TODO: Remove
    result = result.filter(l => l.rating >= filters.minRating);

    // TODO: Remove
    if (filters.universities.length > 0) {
      result = result.filter(l => {
        const host = getUserById(l.hostId);
        return host && filters.universities.includes(host.university);
      });
    }

    // TODO: Remove
    if (filters.languages.length > 0) {
      result = result.filter(l => {
        const host = getUserById(l.hostId);
        return host && host.languages.some(lang => filters.languages.includes(lang));
      });
    }

    // TODO: Update to sort results returned by API call
    switch (sortBy) {
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'reviews': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      case 'newest': result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
      default: break;
    }

    return result;
  }, [searchLocation, activeCategory, listings, sortBy]);  // TODO: Change just update on changes to 'listings', 'activeCategory', and 'searchLocation'

  const activeFilterCount = [
    filters.minRating > 1,
    filters.gender !== 'Any',
    filters.universities.length > 0,
    filters.languages.length > 0,
    filters.minStay > 1,
  ].filter(Boolean).length;

  const mapCenter = filteredListings.length > 0
    ? [filteredListings[0].location.lat, filteredListings[0].location.lng]
    : [45.5, -75.0];

  useMemo(() => {
    const checkDate = () => {
      const checkInDate = new Date(filters.checkIn);
      const checkOutDate = new Date(filters.checkOut);

      if (checkInDate.getTime() > checkOutDate.getTime()) {
        setDateError(true);
      } else {
        setDateError(false);
      }
    }
    checkDate();
  }, [filters])

  return (
    <Box className="browse-page">
      {/* Search Bar */}
      <Box className="browse-search-bar">
        <Box sx={{ maxWidth: 'var(--max-width)', mx: 'auto', px: { xs: 2, md: 3 }, py: 2 }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              id="browse-search"
              placeholder="Search by city or province..."
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              size="small"
              sx={{ flex: 1, minWidth: 200 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search color="action" /></InputAdornment>,
              }}
            />
            <Badge badgeContent={activeFilterCount} color="primary">
              <Button
                id="browse-filters-btn"
                variant="outlined"
                startIcon={<Tune />}
                onClick={() => setFiltersOpen(true)}
                sx={{ borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap' }}
              >
                Filters
              </Button>
            </Badge>
            {isMobile && (
              <ToggleButtonGroup value={showMap ? 'map' : 'list'} exclusive onChange={(e, v) => v && setShowMap(v === 'map')} size="small">
                <ToggleButton value="list"><ViewList /></ToggleButton>
                <ToggleButton value="map"><MapIcon /></ToggleButton>
              </ToggleButtonGroup>
            )}
          </Box>

          {/* Category Chips */}
          <Box className="browse-categories">
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                clickable
                variant={activeCategory === cat ? 'filled' : 'outlined'}
                color={activeCategory === cat ? 'primary' : 'default'}
                onClick={() => setActiveCategory(cat)}
                sx={{ fontWeight: activeCategory === cat ? 600 : 400 }}
              />
            ))}
          </Box>
        </Box>
      </Box>

      {/* Results Header */}
      <Box sx={{ maxWidth: 'var(--max-width)', mx: 'auto', px: { xs: 2, md: 3 }, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          <strong>{filteredListings.length}</strong> listing{filteredListings.length !== 1 ? 's' : ''} found
        </Typography>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            id="browse-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            startAdornment={<SortIcon sx={{ mr: 0.5, color: 'text.secondary', fontSize: 18 }} />}
            sx={{ borderRadius: 'var(--radius-full)', fontSize: '0.875rem' }}
          >
            <MenuItem value="rating">Top Rated</MenuItem>
            <MenuItem value="reviews">Most Reviews</MenuItem>
            <MenuItem value="newest">Newest</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Main Content */}
      <Box className="browse-content" sx={{ maxWidth: 'var(--max-width)', mx: 'auto', px: { xs: 2, md: 3 } }}>
        {/* Listing Grid */}
        {(!isMobile || !showMap) && (
          <Box className="browse-grid" sx={{ flex: showMap ? '0 0 60%' : 1 }}>
            {filteredListings.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h5" fontWeight={600} gutterBottom>No listings found</Typography>
                <Typography color="text.secondary">Try adjusting your filters or search</Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: showMap ? '1fr' : 'repeat(2, 1fr)', lg: showMap ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)' }, gap: 3 }}>
                {filteredListings.map((listing, i) => (
                  <Box key={listing.id} className="animate-fade-in-up" sx={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                    <ListingCard listing={listing} />
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}

        {/* Map */}
        {showMap && (!isMobile || showMap) && (
          <Box className="browse-map" sx={{ flex: isMobile ? 1 : '0 0 38%', height: isMobile ? 'calc(100vh - 280px)' : 'calc(100vh - 220px)', position: isMobile ? 'relative' : 'sticky', top: isMobile ? 0 : 100 }}>
            <MapContainer center={mapCenter} zoom={5} style={{ height: '100%', width: '100%', borderRadius: 16 }} scrollWheelZoom>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredListings.map((listing) => (
                <Marker key={listing.id} position={[listing.location.lat, listing.location.lng]}>
                  <Popup>
                    <Box sx={{ minWidth: 180 }}>
                      <Typography variant="subtitle2" fontWeight={600}>{listing.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{listing.location.city}, {listing.location.province}</Typography>
                      <br />
                      <Typography variant="caption">★ {listing.rating} ({listing.reviewCount} reviews)</Typography>
                      <br />
                      <Button size="small" variant="text" onClick={() => navigate(`/listing/${listing.id}`)} sx={{ mt: 0.5, p: 0, textTransform: 'none' }}>
                        View Listing →
                      </Button>
                    </Box>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </Box>
        )}
      </Box>

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 400 },
            borderRadius: { sm: '20px 0 0 20px' },
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            p: 0,
            overflow: 'hidden',
          }
        }}
      >
        {/* Sticky Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h5" fontWeight={700}>Filters</Typography>
          <IconButton onClick={() => setFiltersOpen(false)}><Close /></IconButton>
        </Box>

        {/* Scrollable Content Area */}
        <Box sx={{ flex: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Rating */}
          <Box>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Minimum Rating</Typography>
            <Slider
              id="filter-rating"
              value={filters.minRating} onChange={(e, v) => setFilters({ ...filters, minRating: v })}
              min={1} max={5} step={0.5} valueLabelDisplay="auto"
              marks={[{ value: 1, label: '1' }, { value: 3, label: '3' }, { value: 5, label: '5' }]}
            />
          </Box>
          <Divider />

          {/* Gender */}
          <FormControl>
            <FormLabel sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Host Gender Preference</FormLabel>
            <RadioGroup row value={filters.gender} onChange={(e) => setFilters({ ...filters, gender: e.target.value })}>
              {['Any', 'Male', 'Female'].map(g => <FormControlLabel key={g} value={g} control={<Radio size="small" />} label={g} />)}
            </RadioGroup>
          </FormControl>
          <Divider />

          {/* University */}
          <FormControl fullWidth>
            <InputLabel>University</InputLabel>
            <Select
              id="filter-university"
              multiple value={filters.universities}
              onChange={(e) => setFilters({ ...filters, universities: e.target.value })}
              input={<OutlinedInput label="University" />}
              renderValue={(sel) => sel.map(s => s.split(' ').pop()).join(', ')}
            >
              {UNIVERSITIES.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
            </Select>
          </FormControl>
          <Divider />

          {/* Language */}
          <FormControl fullWidth>
            <InputLabel>Languages</InputLabel>
            <Select
              id="filter-language"
              multiple value={filters.languages}
              onChange={(e) => setFilters({ ...filters, languages: e.target.value })}
              input={<OutlinedInput label="Languages" />}
              renderValue={(sel) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map(v => <Chip key={v} label={v} size="small" />)}</Box>}
            >
              {ALL_LANGUAGES.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </Select>
          </FormControl>
          <Divider />

          {/* Min Stay */}
          <Box sx={{ pb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Min Stay (days)</Typography>
            <Slider
              id="filter-minStay"
              value={filters.minStay} onChange={(e, v) => setFilters({ ...filters, minStay: v })}
              min={1} max={30} valueLabelDisplay="auto"
            />
          </Box>

          {/* Date Range */}
          {dateError && <Typography variant="caption" fontWeight={600} style={{color: "red"}}>Error: Check-in date must be before or on the same day as the check-out day.</Typography>}
          <Box>
            <TextField type="date" label="Check-in" value={filters.checkIn} onChange={e => {setFilters({...filters, checkIn: e.target.value});} } InputLabelProps={{ shrink: true }} sx={{ flex: 1, minWidth: 150 }} />
          </Box>
          <Box>
            <TextField type="date" label="Check-out" value={filters.checkOut} onChange={e => {setFilters({...filters, checkOut: e.target.value});} } InputLabelProps={{ shrink: true }} sx={{ flex: 1, minWidth: 150 }} />
          </Box>
        </Box>

        {/* Sticky Footer */}
        <Box sx={{ display: 'flex', gap: 2, p: 3, borderTop: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
          <Button
            fullWidth variant="outlined"
            onClick={() => setFilters({ default:true, minRating: 1, gender: 'Any', ageRange: [18, 40], universities: [], languages: [], minStay: 1 })}
          >
            Clear All
          </Button>
          {/* TODO: MAKE FILTER CALL */}
          <Button fullWidth disabled={dateError} variant="contained" onClick={() => {
              setFiltersOpen(false);
              applyFilter();
            }}>
            Show results
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
