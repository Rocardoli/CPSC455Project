import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Rating,
    Select,
    Stack,
    Typography,
} from '@mui/material';
import {
    Block as BlockIcon,
    CheckCircle as CheckCircleIcon,
    Refresh as RefreshIcon,
    Undo as UndoIcon,
} from '@mui/icons-material';

import {
    getAdminReports,
    hideReportedReview,
    unhideReportedReview,
    updateReportStatus,
} from '../../api/reportApi';
import { useAdminMode } from '../../context/AdminModeContext';
import { useAuth } from '../../context/AuthContext';

function formatDate(value) {
    if (!value) {
        return 'Unknown date';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Unknown date';
    }

    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function formatLocation(location) {
    if (!location) {
        return 'Location not listed';
    }

    return [location.city, location.province, location.country]
        .filter(Boolean)
        .join(', ') || 'Location not listed';
}

function getUserLabel(user) {
    if (!user) {
        return 'Unknown user';
    }

    return user.name || user.email || 'Unknown user';
}

function getStatusColor(status) {
    if (status === 'resolved') {
        return 'success';
    }

    if (status === 'dismissed') {
        return 'default';
    }

    return 'warning';
}

export default function AdminReports() {
    const { isAdminMode } = useAdminMode();
    const { isAuthenticated, currentUser } = useAuth();
    const [reports, setReports] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    if (!isAuthenticated || !currentUser) {
        return <Navigate to="/login" replace />;
    }

    async function loadReports() {
        if (!isAdminMode) {
            setReports([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const loadedReports = await getAdminReports(statusFilter);
            setReports(loadedReports);
            setError('');
        } catch (loadError) {
            setError(loadError.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(function() {
        loadReports();
    }, [statusFilter, isAdminMode]);

    async function handleStatusUpdate(reportId, status) {
        try {
            setActionId(reportId);
            await updateReportStatus(reportId, status, 'admin-mode');
            setMessage(status === 'dismissed'
                ? 'Report dismissed.'
                : 'Report reopened.');
            setError('');
            await loadReports();
        } catch (updateError) {
            setError(updateError.message);
        } finally {
            setActionId('');
        }
    }

    async function handleHideReview(reportId) {
        const confirmed = window.confirm(
            'Hide this review from listings, profiles, and past stays?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionId(reportId);
            await hideReportedReview(reportId, 'admin-mode');
            setMessage('Review hidden and report resolved.');
            setError('');
            await loadReports();
        } catch (hideError) {
            setError(hideError.message);
        } finally {
            setActionId('');
        }
    }

    async function handleUnhideReview(reportId) {
        const confirmed = window.confirm(
            'Make this review visible again?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionId(reportId);
            await unhideReportedReview(reportId, 'admin-mode');
            setMessage('Review unhidden.');
            setError('');
            await loadReports();
        } catch (unhideError) {
            setError(unhideError.message);
        } finally {
            setActionId('');
        }
    }

    return (
        <Box className="container page-content" sx={{ maxWidth: 1150, py: 5 }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
                sx={{ mb: 3 }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                        Review Reports
                    </Typography>

                    <Typography color="text.secondary">
                        Review reported content and hide reviews that should not be shown.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1}>
                    <FormControl size="small" sx={{ minWidth: 150 }}>
                        <InputLabel id="report-status-filter">Status</InputLabel>
                        <Select
                            labelId="report-status-filter"
                            value={statusFilter}
                            label="Status"
                            onChange={(event) => setStatusFilter(event.target.value)}
                            disabled={!isAdminMode}
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="new">New</MenuItem>
                            <MenuItem value="resolved">Resolved</MenuItem>
                            <MenuItem value="dismissed">Dismissed</MenuItem>
                        </Select>
                    </FormControl>

                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={loadReports}
                        disabled={loading || !isAdminMode}
                    >
                        Refresh
                    </Button>
                </Stack>
            </Stack>

            {!isAdminMode && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                    Turn on Admin Mode in the top bar to view and moderate reports.
                </Alert>
            )}

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {message && (
                <Alert
                    severity="success"
                    sx={{ mb: 3 }}
                    onClose={() => setMessage('')}
                >
                    {message}
                </Alert>
            )}

            {loading ? (
                <Box sx={{ py: 8, textAlign: 'center' }}>
                    <CircularProgress />
                </Box>
            ) : reports.length === 0 ? (
                <Card>
                    <CardContent sx={{ py: 6, textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ mb: 1 }}>
                            No reports found
                        </Typography>
                        <Typography color="text.secondary">
                            Submitted review reports will appear here.
                        </Typography>
                    </CardContent>
                </Card>
            ) : (
                <Stack spacing={2}>
                    {reports.map(function(report) {
                        const review = report.review || {};
                        const listing = report.listing || {};
                        const isBusy = actionId === report._id;

                        return (
                            <Card key={report._id} variant="outlined">
                                <CardContent>
                                    <Stack
                                        direction={{ xs: 'column', md: 'row' }}
                                        spacing={2}
                                        justifyContent="space-between"
                                        alignItems={{ xs: 'flex-start', md: 'center' }}
                                    >
                                        <Box>
                                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                                <Chip
                                                    label={report.status}
                                                    color={getStatusColor(report.status)}
                                                    size="small"
                                                />
                                                <Typography variant="body2" color="text.secondary">
                                                    Reported {formatDate(report.createdAt)}
                                                </Typography>
                                            </Stack>

                                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                                {report.reason}
                                            </Typography>

                                            {report.details && (
                                                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                                    {report.details}
                                                </Typography>
                                            )}
                                        </Box>

                                        <Stack direction="row" spacing={1}>
                                            {report.status !== 'dismissed' && (
                                                <Button
                                                    variant="outlined"
                                                    startIcon={<CheckCircleIcon />}
                                                    disabled={isBusy}
                                                    onClick={() => handleStatusUpdate(report._id, 'dismissed')}
                                                >
                                                    Dismiss
                                                </Button>
                                            )}

                                            {report.status !== 'new' && (
                                                <Button
                                                    variant="outlined"
                                                    startIcon={<UndoIcon />}
                                                    disabled={isBusy}
                                                    onClick={() => handleStatusUpdate(report._id, 'new')}
                                                >
                                                    Reopen
                                                </Button>
                                            )}

                                            {review.status === 'hidden' ? (
                                                <Button
                                                    variant="contained"
                                                    color="secondary"
                                                    startIcon={<UndoIcon />}
                                                    disabled={isBusy}
                                                    onClick={() => handleUnhideReview(report._id)}
                                                >
                                                    Unhide Review
                                                </Button>
                                            ) : (
                                                <Button
                                                    variant="contained"
                                                    color="error"
                                                    startIcon={<BlockIcon />}
                                                    disabled={isBusy}
                                                    onClick={() => handleHideReview(report._id)}
                                                >
                                                    Hide Review
                                                </Button>
                                            )}
                                        </Stack>
                                    </Stack>

                                    <Divider sx={{ my: 2 }} />

                                    <Stack spacing={1.5}>
                                        <Box>
                                            <Typography variant="subtitle2" color="text.secondary">
                                                Reported review
                                            </Typography>

                                            <Stack direction="row" spacing={1} alignItems="center" sx={{ my: 0.5 }}>
                                                <Rating
                                                    value={Number(review.rating) || 0}
                                                    readOnly
                                                    size="small"
                                                    sx={{ '& .MuiRating-iconFilled': { color: '#FF5A00' } }}
                                                />
                                                <Typography variant="body2" color="text.secondary">
                                                    {review.rating || 'No'} / 5
                                                </Typography>
                                                {review.status === 'hidden' && (
                                                    <Chip label="Hidden" color="error" size="small" />
                                                )}
                                            </Stack>

                                            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                                                {review.text || 'No written review text.'}
                                            </Typography>
                                        </Box>

                                        <Box
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: {
                                                    xs: '1fr',
                                                    md: 'repeat(2, minmax(0, 1fr))',
                                                },
                                                gap: 2,
                                            }}
                                        >
                                            <Box>
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    Listing
                                                </Typography>
                                                <Typography fontWeight={700}>
                                                    {listing.title || 'Unknown listing'}
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    {formatLocation(listing.location)}
                                                </Typography>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    People
                                                </Typography>
                                                <Typography>
                                                    Reporter: {getUserLabel(report.reporter)}
                                                </Typography>
                                                <Typography>
                                                    Review by: {getUserLabel(report.reviewer)}
                                                </Typography>
                                                <Typography>
                                                    Review for: {getUserLabel(report.reviewee)}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        );
                    })}
                </Stack>
            )}
        </Box>
    );
}
