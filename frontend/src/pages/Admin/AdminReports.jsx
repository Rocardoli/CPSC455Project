import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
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
    OpenInNew as OpenInNewIcon,
    Refresh as RefreshIcon,
    Undo as UndoIcon,
} from '@mui/icons-material';

import {
    getAdminReports,
    hideReportedReview,
    updateReportStatus,
} from '../../api/reportApi';
import { useAuth } from '../../context/AuthContext';

function isAdminUser(user) {
    return user?.role === 'admin' || user?.isAdmin === true;
}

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
        return 'error';
    }

    if (status === 'dismissed') {
        return 'success';
    }

    return 'warning';
}

function getStatusLabel(status) {
    if (status === 'resolved') {
        return 'Deleted';
    }

    if (status === 'dismissed') {
        return 'Dismissed';
    }

    return 'Pending';
}

function getGroupedReports(reports) {
    return [
        {
            key: 'new',
            title: 'Pending',
            reports: reports.filter((report) => report.status === 'new')
        },
        {
            key: 'resolved',
            title: 'Deleted',
            reports: reports.filter((report) => report.status === 'resolved')
        },
        {
            key: 'dismissed',
            title: 'Dismissed',
            reports: reports.filter((report) => report.status === 'dismissed')
        }
    ].filter((group) => group.reports.length > 0);
}

function getListingPath(listing) {
    const listingId = listing?.frontendId || listing?._id || listing?.id;

    return listingId ? `/listing/${listingId}` : '';
}

export default function AdminReports() {
    const { isAuthenticated, currentUser } = useAuth();
    const [reports, setReports] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const canModerate = isAuthenticated && currentUser && isAdminUser(currentUser);

    async function loadReports() {
        if (!canModerate) {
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
    }, [statusFilter, canModerate]);

    if (!isAuthenticated || !currentUser) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdminUser(currentUser)) {
        return <Navigate to="/browse" replace />;
    }

    async function handleStatusUpdate(reportId, status) {
        try {
            setActionId(reportId);
            await updateReportStatus(reportId, status, currentUser.id);
            setMessage(status === 'dismissed'
                ? 'Report dismissed.'
                : 'Report reopened and moved back to pending.');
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
            'Delete this review from normal user views? It will be hidden from listings, profiles, and past stays.'
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionId(reportId);
            await hideReportedReview(reportId, currentUser.id);
            setMessage('Review deleted from normal user views.');
            setError('');
            await loadReports();
        } catch (hideError) {
            setError(hideError.message);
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
                        Review reported content and decide whether each review should be deleted or left visible.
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
                        >
                            <MenuItem value="">All</MenuItem>
                            <MenuItem value="new">Pending</MenuItem>
                            <MenuItem value="resolved">Deleted</MenuItem>
                            <MenuItem value="dismissed">Dismissed</MenuItem>
                        </Select>
                    </FormControl>

                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={loadReports}
                        disabled={loading}
                    >
                        Refresh
                    </Button>
                </Stack>
            </Stack>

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
                <Stack spacing={3}>
                    {getGroupedReports(reports).map(function(group) {
                        return (
                            <Box key={group.key}>
                                <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    justifyContent="space-between"
                                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                >
                                    <Box>
                                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                                            {group.title}
                                        </Typography>
                                    </Box>
                                    <Chip
                                        label={`${group.reports.length} report${group.reports.length !== 1 ? 's' : ''}`}
                                        color={getStatusColor(group.key)}
                                        variant="outlined"
                                    />
                                </Stack>

                                <Stack spacing={2}>
                                    {group.reports.map(function(report) {
                                        const review = report.review || {};
                                        const listing = report.listing || {};
                                        const listingPath = getListingPath(listing);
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
                                                                    label={getStatusLabel(report.status)}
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

                                                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                                            {report.status === 'new' && (
                                                                <Button
                                                                    variant="outlined"
                                                                    color="success"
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

                                                            {report.status === 'new' && (
                                                                <Button
                                                                    variant="contained"
                                                                    color="error"
                                                                    startIcon={<BlockIcon />}
                                                                    disabled={isBusy}
                                                                    onClick={() => handleHideReview(report._id)}
                                                                >
                                                                    Delete Review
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
                                                            </Stack>

                                                            {listingPath ? (
                                                                <Link
                                                                    to={listingPath}
                                                                    style={{ color: 'inherit', textDecoration: 'none' }}
                                                                    aria-label="View listing for this reported review"
                                                                >
                                                                    <Typography
                                                                        sx={{
                                                                            whiteSpace: 'pre-wrap',
                                                                            cursor: 'pointer',
                                                                            '&:hover': {
                                                                                textDecoration: 'underline'
                                                                            }
                                                                        }}
                                                                    >
                                                                        {review.text || 'No written review text.'}
                                                                    </Typography>
                                                                </Link>
                                                            ) : (
                                                                <Typography sx={{ whiteSpace: 'pre-wrap' }}>
                                                                    {review.text || 'No written review text.'}
                                                                </Typography>
                                                            )}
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
                                                                    {listingPath ? (
                                                                        <Link
                                                                            to={listingPath}
                                                                            style={{ color: 'inherit' }}
                                                                        >
                                                                            {listing.title || 'Unknown listing'}
                                                                        </Link>
                                                                    ) : (
                                                                        listing.title || 'Unknown listing'
                                                                    )}
                                                                </Typography>
                                                                <Typography color="text.secondary">
                                                                    {formatLocation(listing.location)}
                                                                </Typography>
                                                                {listingPath && (
                                                                    <Button
                                                                        component={Link}
                                                                        to={listingPath}
                                                                        size="small"
                                                                        variant="text"
                                                                        startIcon={<OpenInNewIcon />}
                                                                        sx={{ mt: 1, px: 0 }}
                                                                    >
                                                                        View listing
                                                                    </Button>
                                                                )}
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
                            </Box>
                        );
                    })}
                </Stack>
            )}
        </Box>
    );
}
