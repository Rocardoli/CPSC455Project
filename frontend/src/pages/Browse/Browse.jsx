import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from "axios";
import {
  Box, Typography, TextField, Button, Chip, Drawer, Slider, Radio,
  RadioGroup, FormControlLabel, FormControl, FormLabel, Select, MenuItem,
  InputLabel, OutlinedInput, Badge, IconButton, useTheme, useMediaQuery,
  InputAdornment, Divider, ToggleButton, ToggleButtonGroup, FormGroup, Checkbox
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
import { Weight, UNIVERSITIES, ALL_LANGUAGES, MIN_AGE, MAX_AGE, AMENITIES_LIST, TAGS_LIST } from '../../options';

// Fix leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const deafaultFilters = {
  minRating: 1,
  minRatingWeight: Weight.REQUIRED,
  gender: 'Any',
  genderWeight: Weight.REQUIRED,
  ageRange: [MIN_AGE, MAX_AGE],
  ageRangeWeight: Weight.REQUIRED,
  universities: [],
  universityWeight: Weight.REQUIRED,
  languages: [],
  languageWeight: Weight.REQUIRED,
  minStay: 1,
  minStayWeight: Weight.REQUIRED,
  checkIn: "",
  checkInWeight: Weight.REQUIRED,
  checkOut: "",
  checkOutWeight: Weight.REQUIRED,
  amenities: [],
  amenitiesWeight: Weight.REQUIRED,
}

function getSavedBrowseState() {
  const savedState = sessionStorage.getItem('couchme-browse-state');

  if (!savedState) {
    return null;
  }

  try {
    return JSON.parse(savedState);
  } catch (error) {
    sessionStorage.removeItem('couchme-browse-state');
    return null;
  }
}

export default function Browse() {
  const { currentUser, switchUser, allUsers } = useAuth();

  const savedBrowseState = getSavedBrowseState();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const sortParam = searchParams.get('sort');

  const sortBy = [
    'default',
    'rating',
    'reviews',
    'newest'
  ].includes(sortParam)
      ? sortParam
      : 'default';

  const [searchLocation, setSearchLocation] = useState(
      savedBrowseState?.searchLocation || ''
  );

  const [activeCategory, setActiveCategory] = useState(
      savedBrowseState?.activeCategory || 'All'
  );

  const [showMap, setShowMap] = useState(!isMobile);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // const [sortBy, setSortBy] = useState('default');

  const [listings, setListings] = useState([]);
  
  const [dateError, setDateError] = useState(false);

  const [filters, setFilters] = useState(() => {
    if (savedBrowseState?.filters) {
      return {
        ...deafaultFilters,
        ...savedBrowseState.filters,
        default: false,
        userPreferences: false,
      };
    }

    return {
      ...deafaultFilters,
      default: true,
      userPreferences: false,
    };
  });

  const [activeFilterCount, setActiveFilterCount] = useState(0);

  function applyFilter(defaultListings, userPreferences) {
    const nextFilters = { ...filters, default: defaultListings, userPreferences: userPreferences };
    setFilters(nextFilters);
    axios.get("http://localhost:8080/api/filter/filter-listings", {
        params: {...nextFilters, id: currentUser?.id || ''},
    }).then((result) => {
      setListings(result.data.result);
      setActiveFilterCount([
        filters.minRating > 1,
        filters.gender !== 'Any',
        filters.universities.length > 0,
        filters.languages.length > 0,
        filters.minStay > 1,
        filters.checkIn != "",
        filters.checkOut != "",
        filters.ageRange[0] != MIN_AGE || filters.ageRange[1] != MAX_AGE,
        filters.amenities.length > 0,
      ].filter(Boolean).length);
    }).catch((error) => {
      console.error("Unable to load listings", error);
      setListings([]);
    });
  }

  useEffect(() => {
    if (savedBrowseState?.filters) {
      applyFilter(
          Boolean(savedBrowseState.filters.default),
          Boolean(savedBrowseState.filters.userPreferences)
      );
    } else {
      applyFilter(true, false);
    }
  }, []);

  useEffect(() => {
    const browseState = {
      searchLocation,
      activeCategory,
      filters
    };

    sessionStorage.setItem(
        'couchme-browse-state',
        JSON.stringify(browseState)
    );
  }, [searchLocation, activeCategory, filters]);

  function setFiltersToDefault() {
    setFilters({
      ...deafaultFilters,
      default: true,
      userPreferences: false,
    });

    setSearchLocation('');
    setActiveCategory('All');

    sessionStorage.removeItem('couchme-browse-state');
  }

  function handleSortChange(event) {
    const nextSort = event.target.value;
    const nextParams = new URLSearchParams(searchParams);

    if (nextSort === 'default') {
      nextParams.delete('sort');
    } else {
      nextParams.set('sort', nextSort);
    }

    setSearchParams(nextParams, {
      replace: true
    });
  }

  const filteredListings = useMemo(() => {

    let result = [...listings];

    if (searchLocation.trim()) {
      const q = searchLocation.toLowerCase();
      result = result.filter(l =>
        l.location.city.toLowerCase().includes(q) ||
        l.location.province.toLowerCase().includes(q)
      );
    }

    if (activeCategory !== 'All') {
      result = result.filter(l => l.tags.some(t => t.toLowerCase() === activeCategory.toLowerCase()));
    }

    switch (sortBy) {
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'reviews': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      case 'newest': result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
      default: break;
    }

    return result;
  }, [searchLocation, activeCategory, listings, sortBy]); 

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
            {TAGS_LIST.map((cat) => (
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
              onChange={handleSortChange}
            // startAdornment={<SortIcon sx={{ mr: 0.5, color: 'text.secondary', fontSize: 18 }} />}
            sx={{ borderRadius: 'var(--radius-full)', fontSize: '0.875rem' }}
          >
            <MenuItem value="default">Default</MenuItem>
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
                  <Box key={listing._id} className="animate-fade-in-up" sx={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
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
                <Marker key={listing._id} position={[listing.location.lat, listing.location.lng]}>
                  <Popup>
                    <Box sx={{ minWidth: 180 }}>
                      <Typography variant="subtitle2" fontWeight={600}>{listing.title}</Typography>
                      <Typography variant="caption" color="text.secondary">{listing.location.city}, {listing.location.province}</Typography>
                      <br />
                      <Typography variant="caption">★ {listing.rating} ({listing.reviewCount} reviews)</Typography>
                      <br />
                      <Button size="small" variant="text" onClick={() => navigate(`/listing/${listing._id}`)} sx={{ mt: 0.5, p: 0, textTransform: 'none' }}>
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
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Minimum Host Rating</Typography>
            <Slider
              id="filter-rating"
              value={filters.minRating} onChange={(e, v) => setFilters({ ...filters, minRating: v })}
              min={1} max={5} step={0.5} valueLabelDisplay="auto"
              marks={[{ value: 1, label: '1' }, { value: 3, label: '3' }, { value: 5, label: '5' }]}
            />

            <ToggleButtonGroup size="small" exclusive value={filters.minRatingWeight} onChange={(e, v) => v && setFilters({...filters, minRatingWeight: v})}>
              <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
              <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <Divider />

          {/* Gender */}
          <FormControl>
            <FormLabel sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Host Gender Preference</FormLabel>
            <RadioGroup row value={filters.gender} onChange={(e) => setFilters({ ...filters, gender: e.target.value })}>
              {['Any', 'Male', 'Female'].map(g => <FormControlLabel key={g} value={g} control={<Radio size="small" />} label={g} />)}
            </RadioGroup>
          </FormControl>

          <ToggleButtonGroup size="small" exclusive value={filters.genderWeight} onChange={(e, v) => v && setFilters({...filters, genderWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>
          <Divider />

          {/* University */}
          <FormControl fullWidth>
            <InputLabel>University</InputLabel>
            <Select
              id="filter-university"
              multiple value={filters.universities}
              onChange={(e) => {
                setFilters({ ...filters, universities: e.target.value });
              }}
              input={<OutlinedInput label="University" />}
              renderValue={(sel) => sel.map(s => s.split(' ').pop()).join(', ')}
            >
              {UNIVERSITIES.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
            </Select>
          </FormControl>

          <ToggleButtonGroup size="small" exclusive value={filters.universityWeight} onChange={(e, v) => v && setFilters({...filters, universityWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>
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

          <ToggleButtonGroup size="small" exclusive value={filters.languageWeight} onChange={(e, v) => v && setFilters({...filters, languageWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>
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

          <ToggleButtonGroup size="small" exclusive value={filters.minStayWeight} onChange={(e, v) => v && setFilters({...filters, minStayWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>

          <Divider/>

          {/* Age Range */}
          <Box sx={{ pb: 2 }}>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Age Range</Typography>
            <Slider
              id="guest-age-range"
              value={filters.ageRange}
              onChange={(_, val) => setFilters({ ...filters, ageRange: val })}
              min={MIN_AGE}
              max={MAX_AGE}
              valueLabelDisplay="auto"
              sx={{ color: 'primary.main' }}
            />
            <div className="slider-labels">
              <span>{MIN_AGE}</span>
              <span>{filters.ageRange[0]} – {filters.ageRange[1]}</span>
              <span>{MAX_AGE}</span>
            </div>
          </Box>

          <ToggleButtonGroup size="small" exclusive value={filters.ageRangeWeight} onChange={(e, v) => v && setFilters({...filters, ageRangeWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>

          <Divider/>

          {/* Date Range */}
          {dateError && <Typography variant="caption" fontWeight={600} style={{color: "red"}}>Error: Check-in date must be before or on the same day as the check-out day.</Typography>}
          <Box>
            <label>Check-in</label>
            <br/>
            <TextField type="date" value={filters.checkIn} onChange={e => {setFilters({...filters, checkIn: e.target.value});} } InputLabelProps={{ shrink: true }} sx={{ flex: 1, minWidth: 150 }} />
          </Box>

          <ToggleButtonGroup size="small" exclusive value={filters.checkInWeight} onChange={(e, v) => v && setFilters({...filters, checkInWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>

          <Box>
            <label>Check-out</label>
            <br/>
            <TextField type="date" value={filters.checkOut} onChange={e => {setFilters({...filters, checkOut: e.target.value});} } InputLabelProps={{ shrink: true }} sx={{ flex: 1, minWidth: 150 }} />
          </Box>

          <ToggleButtonGroup size="small" exclusive value={filters.checkOutWeight} onChange={(e, v) => v && setFilters({...filters, checkOutWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>
          <Divider />

          {/* Amenities */}
          <Box>
            <Typography variant="subtitle2" fontWeight={600} gutterBottom>Amenities</Typography>
            <FormGroup size="small">
              {AMENITIES_LIST.map(a => (
                <FormControlLabel key={a} label={a} control={
                  <Checkbox checked={filters.amenities.includes(a)} onChange={() => setFilters({...filters, 'amenities': filters.amenities.includes(a) ? filters.amenities.filter(x => x !== a) : [...filters.amenities, a]})} />
                }  />
              ))}
            </FormGroup>
          </Box>

          <ToggleButtonGroup size="small" exclusive value={filters.amenitiesWeight} onChange={(e, v) => v && setFilters({...filters, amenitiesWeight: v})}>
            <ToggleButton value={Weight.REQUIRED}><Typography variant="caption">Required</Typography></ToggleButton>
            <ToggleButton value={Weight.PREFERRED}><Typography variant="caption">Preferred</Typography></ToggleButton>
          </ToggleButtonGroup>
        </Box>

        {/* Sticky Footer */}
        <Box sx={{ display: 'flex', gap: 2, p: 3, borderTop: '1px solid', borderColor: 'divider', backgroundColor: 'background.paper' }}>
          <Button
            fullWidth variant="outlined"
            onClick={() => setFiltersToDefault()}
          >
            Clear All
          </Button>
          <Button
              fullWidth
              variant="contained"
              onClick={() => {
                setFiltersOpen(false);
                applyFilter(false, true);
              }}
          >
            Use User Preferences
          </Button>
          <Button fullWidth disabled={dateError} variant="contained" onClick={() => {
              setFiltersOpen(false);
              applyFilter(false, false);
            }}>
            Show results
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
