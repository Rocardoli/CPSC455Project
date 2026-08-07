import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Stepper, Step, StepLabel, TextField, Button,
  Chip, Slider, Radio, RadioGroup, FormControlLabel, FormControl,
  FormLabel, Checkbox, FormGroup, Card, CardContent, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, Avatar,
  Select, MenuItem, InputLabel, OutlinedInput, ToggleButtonGroup, ToggleButton,
  Divider, Fade,
} from '@mui/material';
import {
  ArrowBack, ArrowForward, Add, Delete, CheckCircle, Image,
  LocationOn, CalendarMonth, Label, Tune, Preview, Publish,
} from '@mui/icons-material';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../../context/AuthContext';
import { createListing } from '../../api/listingApi';
import { getDatabaseUserId } from '../../api/ratingIdMap';
import './CreateListing.css';
import { ALL_LANGUAGES, AMENITIES_LIST, TAGS_LIST } from '../../options';

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// NOTE: Removed Preferences Page, may be worth adding back later
// const STEPS = ['Basics', 'Photos', 'Location', 'Availability', 'Amenities', 'Preferences', 'Review'];
const STEPS = ['Basics', 'Photos', 'Location', 'Availability', 'Amenities', 'Review'];

function DraggableMarker({ position, onMove }) {
  useMapEvents({
    click(e) {
      onMove([e.latlng.lat, e.latlng.lng]);
    },
  });
  return position ? <Marker position={position} /> : null;
}

export default function CreateListing() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [successDialog, setSuccessDialog] = useState(false);
  const [createdListingId, setCreatedListingId] = useState('');
  const [publishError, setPublishError] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const [form, setForm] = useState({
    title: '', description: '', rules: [''],
    images: [''],
    city: '', province: '', country: 'Canada',
    lat: 43.65, lng: -79.38, privacyRadius: 500,
    dateRanges: [{ start: '', end: '' }],
    amenities: [], tags: [],
    genderPref: 'Any', ageRange: [18, 40], minRating: 1, languages: [],
    importance: { gender: 'flexible', age: 'flexible', rating: 'preferred', language: 'preferred' },
  });

  const updateForm = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const now = new Date();

  const todayString = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-');

  const validateListing = () => {
    const newErrors = [];

    if (!form.title.trim()) {
      newErrors.push('Listing title is required.');
    }

    const validImages = form.images.filter(image => image.trim());

    if (validImages.length === 0) {
      newErrors.push('At least one image is required.');
    }

    if (!form.city.trim()) {
      newErrors.push('City is required.');
    }

    if (!form.province.trim()) {
      newErrors.push('Province is required.');
    }

    if (!form.country.trim()) {
      newErrors.push('Country is required.');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let hasCompleteDateRange = false;

    form.dateRanges.forEach((range, index) => {
      if (!range.start && !range.end) {
        return;
      }

      if (!range.start || !range.end) {
        newErrors.push(
            `Date range ${index + 1} requires both a check-in and check-out date.`
        );
        return;
      }

      hasCompleteDateRange = true;

      const startDate = new Date(`${range.start}T00:00:00`);
      const endDate = new Date(`${range.end}T00:00:00`);

      if (startDate < today) {
        newErrors.push(
            `Date range ${index + 1} cannot begin in the past.`
        );
      }

      if (endDate <= startDate) {
        newErrors.push(
            `Date range ${index + 1} must end after its check-in date.`
        );
      }
    });

    if (!hasCompleteDateRange) {
      newErrors.push('At least one complete date range is required.');
    }

    return newErrors;
  };


  const buildListingPayload = () => {
    const hostId = getDatabaseUserId(currentUser?.id) || currentUser?.id;

    return {
      hostId,
      title: form.title,
      description: form.description,
      rules: form.rules,
      images: form.images,
      location: {
        city: form.city,
        province: form.province,
        country: form.country,
        lat: form.lat,
        lng: form.lng,
        privacyRadius: form.privacyRadius,
      },
      availability: form.dateRanges,
      amenities: form.amenities,
      tags: form.tags,
      maxGuests: 1,
      preferences: {
        host: {
          genderPreference: form.genderPref,
          ageRange: form.ageRange,
          minRating: form.minRating,
          languages: form.languages.length > 0 ? form.languages : ALL_LANGUAGES,
          importance: form.importance,
        },
      },
    };
  };

  const publishListing = async () => {
    setPublishError('');
    setIsPublishing(true);

    try {
      const result = await createListing(buildListingPayload());
      const listingId = result.listing?.frontendId || result.listing?._id;

      setCreatedListingId(listingId || '');
      setSuccessDialog(true);
    } catch (error) {
      setPublishError(
        error.response?.data?.message ||
        'Listing could not be published. Please check the required fields and try again.'
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handleNext = () => {
    if (activeStep === STEPS.length - 1) {
      const newErrors = validateListing();

      setValidationErrors(newErrors);

      if (newErrors.length > 0) {
        return;
      }

      publishListing();
    } else {
      setPublishError('');
      setValidationErrors([]);
      setActiveStep(prev => prev + 1);
    }
  };
  const handleBack = () => setActiveStep(prev => prev - 1);

  const renderStep = () => {
    switch (activeStep) {
      case 0: // Basics
        return (
          <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h5" fontWeight={700}>Tell us about your space</Typography>
            <TextField id="cl-title" label="Listing Title" value={form.title} onChange={e => updateForm('title', e.target.value)} placeholder="e.g. Cozy Room Near Campus" fullWidth />
            <TextField id="cl-description" label="Description" value={form.description} onChange={e => updateForm('description', e.target.value)} multiline rows={5} placeholder="Describe your space, the vibe, and what makes it special..." fullWidth />
            <Box>
              <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>House Rules</Typography>
              {form.rules.map((rule, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <TextField size="small" fullWidth value={rule} onChange={e => { const r = [...form.rules]; r[i] = e.target.value; updateForm('rules', r); }} placeholder={`Rule ${i + 1}`} />
                  {form.rules.length > 1 && (
                    <IconButton size="small" onClick={() => updateForm('rules', form.rules.filter((_, j) => j !== i))} color="error"><Delete /></IconButton>
                  )}
                </Box>
              ))}
              <Button size="small" startIcon={<Add />} onClick={() => updateForm('rules', [...form.rules, ''])}>Add Rule</Button>
            </Box>
          </Box></Fade>
        );

      case 1: // Photos
        return (
          <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h5" fontWeight={700}>Add photos of your space</Typography>
            <Typography variant="body2" color="text.secondary">Paste image URLs to show guests what your space looks like.</Typography>
            {form.images.map((url, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <TextField size="small" fullWidth value={url} onChange={e => { const imgs = [...form.images]; imgs[i] = e.target.value; updateForm('images', imgs); }} placeholder="https://images.unsplash.com/..." />
                {form.images.length > 1 && (
                  <IconButton size="small" onClick={() => updateForm('images', form.images.filter((_, j) => j !== i))} color="error"><Delete /></IconButton>
                )}
              </Box>
            ))}
            <Button size="small" startIcon={<Add />} onClick={() => updateForm('images', [...form.images, ''])}>Add Image</Button>
            {form.images.filter(u => u.trim()).length > 0 && (
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 2, mt: 2 }}>
                {form.images.filter(u => u.trim()).map((url, i) => (
                  <Box key={i} sx={{ borderRadius: 2, overflow: 'hidden', height: 150, border: '1px solid', borderColor: 'divider' }}>
                    <img src={url} alt={`Preview ${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.display = 'none'} />
                  </Box>
                ))}
              </Box>
            )}
          </Box></Fade>
        );

      case 2: // Location
        return (
          <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h5" fontWeight={700}>Set your location</Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <TextField id="cl-city" label="City" value={form.city} onChange={e => updateForm('city', e.target.value)} sx={{ flex: 1, minWidth: 150 }} />
              <TextField id="cl-province" label="Province" value={form.province} onChange={e => updateForm('province', e.target.value)} sx={{ flex: 1, minWidth: 150 }} />
              <TextField id="cl-country" label="Country" value={form.country} onChange={e => updateForm('country', e.target.value)} sx={{ flex: 1, minWidth: 150 }} />
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>Click the map to set your location pin</Typography>
              <Box sx={{ height: 350, borderRadius: 3, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                <MapContainer center={[form.lat, form.lng]} zoom={12} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                  <DraggableMarker position={[form.lat, form.lng]} onMove={([lat, lng]) => updateForm('lat', lat) || updateForm('lng', lng)} />
                  <Circle center={[form.lat, form.lng]} radius={form.privacyRadius} pathOptions={{ color: '#FF5A00', fillColor: '#FF5A00', fillOpacity: 0.15 }} />
                </MapContainer>
              </Box>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>Privacy Radius: {form.privacyRadius}m</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>Guests will only see your approximate location within this radius</Typography>
              <Slider id="cl-privacy" value={form.privacyRadius} onChange={(e, v) => updateForm('privacyRadius', v)} min={200} max={2000} step={100} valueLabelDisplay="auto" marks={[{ value: 200, label: '200m' }, { value: 1000, label: '1km' }, { value: 2000, label: '2km' }]} />
            </Box>
          </Box></Fade>
        );

      case 3: // Availability
        return (
          <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h5" fontWeight={700}>Set your availability</Typography>
            <Typography variant="body2" color="text.secondary">When is your space available for guests?</Typography>
            {form.dateRanges.map((range, i) => (
              <Box key={i} sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <Box sx={{ flex: 1, minWidth: 150 }}>
                  <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      sx={{ mb: 0.75 }}
                  >
                    Check-in
                  </Typography>

                  <TextField
                      type="date"
                      value={range.start}
                      onChange={e => {
                        const r = [...form.dateRanges];
                        r[i] = {
                          ...r[i],
                          start: e.target.value
                        };
                        updateForm('dateRanges', r);
                      }}
                      inputProps={{
                        min: todayString
                      }}
                      fullWidth
                  />
                </Box>

                <Box sx={{ flex: 1, minWidth: 150 }}>
                  <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      sx={{ mb: 0.75 }}
                  >
                    Check-out
                  </Typography>

                  <TextField
                      type="date"
                      value={range.end}
                      onChange={e => {
                        const r = [...form.dateRanges];
                        r[i] = {
                          ...r[i],
                          end: e.target.value
                        };
                        updateForm('dateRanges', r);
                      }}
                      inputProps={{
                        min: range.start || todayString
                      }}
                      fullWidth
                  />
                </Box>

                {form.dateRanges.length > 1 && (
                  <IconButton size="small" onClick={() => updateForm('dateRanges', form.dateRanges.filter((_, j) => j !== i))} color="error"><Delete /></IconButton>
                )}
              </Box>
            ))}
            <Button size="small" startIcon={<Add />} onClick={() => updateForm('dateRanges', [...form.dateRanges, { start: '', end: '' }])}>Add Date Range</Button>
            {form.dateRanges.filter(r => r.start && r.end).length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {form.dateRanges.filter(r => r.start && r.end).map((r, i) => (
                  <Chip key={i} label={`${r.start} → ${r.end}`} icon={<CalendarMonth />} variant="outlined" onDelete={() => updateForm('dateRanges', form.dateRanges.filter((_, j) => j !== i))} />
                ))}
              </Box>
            )}
          </Box></Fade>
        );

      case 4: // Amenities & Tags
        return (
          <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h5" fontWeight={700}>Amenities & Tags</Typography>
            <Box>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>Amenities</Typography>
              <FormGroup row>
                {AMENITIES_LIST.map(a => (
                  <FormControlLabel key={a} label={a} control={
                    <Checkbox checked={form.amenities.includes(a)} onChange={() => updateForm('amenities', form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities, a])} />
                  } sx={{ width: { xs: '100%', sm: '48%', md: '32%' } }} />
                ))}
              </FormGroup>
            </Box>
            <Divider />
            <Box>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>Tags</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {TAGS_LIST.map(t => (
                  <Chip key={t} label={t} clickable variant={form.tags.includes(t) ? 'filled' : 'outlined'} color={form.tags.includes(t) ? 'primary' : 'default'} onClick={() => updateForm('tags', form.tags.includes(t) ? form.tags.filter(x => x !== t) : [...form.tags, t])} />
                ))}
              </Box>
            </Box>
          </Box></Fade>
        );

      // NOTE: Removed Preferences Page, may be worth adding back later
      // case 5: // Guest Preferences
      //   return (
      //     <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      //       <Typography variant="h5" fontWeight={700}>Guest Preferences</Typography>
      //       <Alert severity="info">Required filters will hide your listing from non-matching guests. Preferred filters will lower their match score.</Alert>

      //       {[
      //         { key: 'gender', label: 'Gender Preference', content: (
      //           <RadioGroup row value={form.genderPref} onChange={e => updateForm('genderPref', e.target.value)}>
      //             {['Any', 'Male', 'Female'].map(g => <FormControlLabel key={g} value={g} control={<Radio />} label={g} />)}
      //           </RadioGroup>
      //         )},
      //         { key: 'age', label: 'Age Range', content: (
      //           <Slider value={form.ageRange} onChange={(e, v) => updateForm('ageRange', v)} min={18} max={40} valueLabelDisplay="auto" marks={[{ value: 18, label: '18' }, { value: 30, label: '30' }, { value: 40, label: '40' }]} />
      //         )},
      //         { key: 'rating', label: 'Minimum Guest Rating', content: (
      //           <Slider value={form.minRating} onChange={(e, v) => updateForm('minRating', v)} min={1} max={5} step={0.5} valueLabelDisplay="auto" marks={[{ value: 1, label: '1' }, { value: 3, label: '3' }, { value: 5, label: '5' }]} />
      //         )},
      //         { key: 'language', label: 'Required Languages', content: (
      //           <FormControl fullWidth>
      //             <InputLabel>Languages</InputLabel>
      //             <Select multiple value={form.languages} onChange={e => updateForm('languages', e.target.value)} input={<OutlinedInput label="Languages" />} renderValue={sel => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{sel.map(v => <Chip key={v} label={v} size="small" />)}</Box>}>
      //               {LANGUAGES.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
      //             </Select>
      //           </FormControl>
      //         )},
      //       ].map(({ key, label, content }) => (
      //         <Box key={key}>
      //           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
      //             <Typography variant="subtitle2" fontWeight={600}>{label}</Typography>
      //             <ToggleButtonGroup size="small" exclusive value={form.importance[key]} onChange={(e, v) => v && updateForm('importance', { ...form.importance, [key]: v })}>
      //               <ToggleButton value="required"><Typography variant="caption">Required</Typography></ToggleButton>
      //               <ToggleButton value="preferred"><Typography variant="caption">Preferred</Typography></ToggleButton>
      //               <ToggleButton value="flexible"><Typography variant="caption">Flexible</Typography></ToggleButton>
      //             </ToggleButtonGroup>
      //           </Box>
      //           {content}
      //           <Divider sx={{ mt: 2 }} />
      //         </Box>
      //       ))}
      //     </Box></Fade>
      //   );

      case 5: // Review
        return (

          <Fade in timeout={400}><Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h5" fontWeight={700}>Review Your Listing</Typography>

            {validationErrors.length > 0 && (
                <Alert severity="error">
                  <Typography variant="subtitle2" fontWeight={700}>
                    Please fix the following issues:
                  </Typography>

                  <Box component="ul" sx={{ mt: 1, mb: 0, pl: 3 }}>
                    {validationErrors.map((error, index) => (
                        <li key={index}>
                          <Typography variant="body2">
                            {error}
                          </Typography>
                        </li>
                    ))}
                  </Box>
                </Alert>
            )}

            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent>
                {form.images.filter(u => u.trim())[0] && (
                  <Box sx={{ height: 200, borderRadius: 2, overflow: 'hidden', mb: 2 }}>
                    <img src={form.images.filter(u => u.trim())[0]} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </Box>
                )}
                <Typography variant="h6" fontWeight={700}>{form.title || 'Untitled Listing'}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{form.city}{form.province ? `, ${form.province}` : ''}{form.country ? `, ${form.country}` : ''}</Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>{form.description || 'No description'}</Typography>
                {form.rules.filter(r => r.trim()).length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight={600}>Rules:</Typography>
                    {form.rules.filter(r => r.trim()).map((r, i) => <Typography key={i} variant="body2">• {r}</Typography>)}
                  </Box>
                )}
                {form.amenities.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>Amenities:</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{form.amenities.map(a => <Chip key={a} label={a} size="small" variant="outlined" />)}</Box>
                  </Box>
                )}
                {form.tags.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>Tags:</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>{form.tags.map(t => <Chip key={t} label={t} size="small" color="primary" variant="outlined" />)}</Box>
                  </Box>
                )}
              </CardContent>
            </Card>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar src={currentUser?.profilePicture} sx={{ width: 40, height: 40 }} />
              <Box>
                <Typography variant="body2" fontWeight={600}>Hosted by {currentUser?.firstName} {currentUser?.lastName}</Typography>
                <Typography variant="caption" color="text.secondary">{currentUser?.university}</Typography>
              </Box>
            </Box>
          </Box></Fade>
        );

      default: return null;
    }
  };

  return (
    <Box className="page-content container" sx={{ maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h3" fontWeight={800} gutterBottom className="animate-fade-in-up">
        Create a Listing
      </Typography>

      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {STEPS.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
      </Stepper>

      <Card sx={{ p: { xs: 2, md: 4 }, borderRadius: 4, minHeight: 400 }}>
        {publishError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {publishError}
          </Alert>
        )}
        {renderStep()}
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
        <Button onClick={handleBack} disabled={activeStep === 0} startIcon={<ArrowBack />} sx={{ visibility: activeStep === 0 ? 'hidden' : 'visible' }}>Back</Button>
        <Button id="cl-next-btn" variant="contained" onClick={handleNext} disabled={isPublishing} endIcon={activeStep < STEPS.length - 1 ? <ArrowForward /> : <Publish />} size="large">
          {activeStep === STEPS.length - 1 ? (isPublishing ? 'Publishing...' : 'Publish Listing') : 'Next'}
        </Button>
      </Box>

      <Dialog open={successDialog} onClose={() => {}} maxWidth="sm" fullWidth>
        <DialogContent sx={{ textAlign: 'center', py: 5 }}>
          <CheckCircle sx={{ fontSize: 72, color: 'success.main', mb: 2 }} />
          <Typography variant="h4" fontWeight={700} gutterBottom>Listing Published!</Typography>
          <Typography color="text.secondary">Your listing is now live. Guests can start requesting to book.</Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 3, gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/browse')}>Browse Listings</Button>
          {createdListingId && (
            <Button variant="outlined" onClick={() => navigate(`/listing/${createdListingId}`)}>View Listing</Button>
          )}
          <Button variant="contained" onClick={() => navigate(`/profile/${currentUser?.id}`)}>View My Profile</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
