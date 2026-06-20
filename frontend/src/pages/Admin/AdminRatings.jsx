import { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import {
    Refresh as RefreshIcon,
    Save as SaveIcon,
} from '@mui/icons-material';

import {
    getAdminUsers,
    updateAdminUserRating,
} from '../../api/ratingApi';


const IRWIN_ID = 'e3a7a5a05d439037d3768880';


function formatRating(rating) {
    if (typeof rating !== 'number') {
        return '—';
    }

    return rating.toFixed(2);
}


export default function AdminRatings() {
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [role, setRole] = useState('host');
    const [newRating, setNewRating] = useState('');

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState('');
    const [updateResult, setUpdateResult] = useState(null);

    const selectedUser = useMemo(function() {
        return users.find(function(user) {
            return user._id === selectedUserId;
        }) || null;
    }, [users, selectedUserId]);

    const usersById = useMemo(function() {
        const result = {};

        users.forEach(function(user) {
            result[user._id] = user;
        });

        return result;
    }, [users]);


    async function loadUsers() {
        try {
            setLoading(true);

            const loadedUsers = await getAdminUsers();

            setUsers(loadedUsers);

            setSelectedUserId(function(currentUserId) {
                const currentUserStillExists = loadedUsers.some(function(user) {
                    return user._id === currentUserId;
                });

                if (currentUserStillExists) {
                    return currentUserId;
                }

                const irwin = loadedUsers.find(function(user) {
                    return user._id === IRWIN_ID;
                });

                return irwin ? irwin._id : loadedUsers[0]?._id || '';
            });

            setError('');
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }


    useEffect(function() {
        loadUsers();
    }, []);


    useEffect(function() {
        if (!selectedUser) {
            setNewRating('');
            return;
        }

        const currentBaseRating = role === 'host'
            ? selectedUser.baseHostRating
            : selectedUser.baseGuestRating;

        setNewRating(String(currentBaseRating));
    }, [selectedUserId, role, users]);


    async function handleSubmit(event) {
        event.preventDefault();

        const parsedRating = Number(newRating);

        if (!selectedUser) {
            setError('Please select a user.');
            return;
        }

        if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
            setError('Rating must be between 1 and 5.');
            return;
        }

        try {
            setUpdating(true);

            const result = await updateAdminUserRating(
                selectedUser._id,
                role,
                parsedRating
            );

            setUpdateResult(result);
            setError('');

            await loadUsers();
        } catch (error) {
            setError(error.message);
        } finally {
            setUpdating(false);
        }
    }


    const currentBaseRating = selectedUser
        ? role === 'host'
            ? selectedUser.baseHostRating
            : selectedUser.baseGuestRating
        : null;

    const currentFinalRating = selectedUser
        ? role === 'host'
            ? selectedUser.hostRating
            : selectedUser.guestRating
        : null;

    const currentReviewCount = selectedUser
        ? role === 'host'
            ? selectedUser.hostRatingCount
            : selectedUser.guestRatingCount
        : null;


    if (loading) {
        return (
            <Box className="container page-content" sx={{ py: 8, textAlign: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box className="container page-content" sx={{ maxWidth: 1100, py: 5 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Rating Management
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 4 }}>
                Update a user’s direct rating and view the referral rating changes.
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
                <form onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                        <Typography variant="h6">
                            Update Direct Rating
                        </Typography>

                        <FormControl fullWidth>
                            <InputLabel id="admin-user-label">User</InputLabel>
                            <Select
                                labelId="admin-user-label"
                                value={selectedUserId}
                                label="User"
                                onChange={function(event) {
                                    setSelectedUserId(event.target.value);
                                    setUpdateResult(null);
                                }}
                            >
                                {users.map(function(user) {
                                    return (
                                        <MenuItem key={user._id} value={user._id}>
                                            {user.name}
                                        </MenuItem>
                                    );
                                })}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth>
                            <InputLabel id="admin-role-label">Rating Type</InputLabel>
                            <Select
                                labelId="admin-role-label"
                                value={role}
                                label="Rating Type"
                                onChange={function(event) {
                                    setRole(event.target.value);
                                    setUpdateResult(null);
                                }}
                            >
                                <MenuItem value="host">Host Rating</MenuItem>
                                <MenuItem value="guest">Guest Rating</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            label="New Direct Rating"
                            type="number"
                            value={newRating}
                            onChange={function(event) {
                                setNewRating(event.target.value);
                            }}
                            inputProps={{
                                min: 1,
                                max: 5,
                                step: 0.1,
                            }}
                            fullWidth
                        />

                        {selectedUser && (
                            <Paper variant="outlined" sx={{ p: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Current direct rating: {formatRating(currentBaseRating)}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Current displayed rating: {formatRating(currentFinalRating)}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Direct reviews: {currentReviewCount}
                                </Typography>
                            </Paper>
                        )}

                        <Button
                            type="submit"
                            variant="contained"
                            startIcon={<SaveIcon />}
                            disabled={updating}
                            sx={{ alignSelf: 'flex-start' }}
                        >
                            {updating ? 'Updating...' : 'Update Rating'}
                        </Button>
                    </Stack>
                </form>
            </Paper>

            {updateResult && (
                <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                        Referral Chain Updated
                    </Typography>

                    <Typography color="text.secondary" sx={{ mb: 3 }}>
                        {updateResult.message}. The updated role was {updateResult.role}.
                    </Typography>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>User</TableCell>
                                    <TableCell>Rating Before</TableCell>
                                    <TableCell>Rating After</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {updateResult.affectedUsers.map(function(user) {
                                    const beforeRating = role === 'host'
                                        ? user.beforeHostRating
                                        : user.beforeGuestRating;

                                    const afterRating = role === 'host'
                                        ? user.hostRating
                                        : user.guestRating;

                                    return (
                                        <TableRow key={user.userId}>
                                            <TableCell>{user.name}</TableCell>
                                            <TableCell>{formatRating(beforeRating)}</TableCell>
                                            <TableCell>{formatRating(afterRating)}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">
                    User Rating Overview
                </Typography>

                <Button
                    startIcon={<RefreshIcon />}
                    onClick={loadUsers}
                >
                    Refresh
                </Button>
            </Box>

            <TableContainer component={Paper} elevation={2}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Referred By</TableCell>
                            <TableCell>Guest Base / Final</TableCell>
                            <TableCell>Host Base / Final</TableCell>
                            <TableCell />
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {users.map(function(user) {
                            const referrer = user.referredBy
                                ? usersById[user.referredBy]
                                : null;

                            return (
                                <TableRow
                                    key={user._id}
                                    selected={user._id === selectedUserId}
                                >
                                    <TableCell>{user.name}</TableCell>

                                    <TableCell>
                                        {referrer ? referrer.name : '—'}
                                    </TableCell>

                                    <TableCell>
                                        {formatRating(user.baseGuestRating)} / {formatRating(user.guestRating)}
                                    </TableCell>

                                    <TableCell>
                                        {formatRating(user.baseHostRating)} / {formatRating(user.hostRating)}
                                    </TableCell>

                                    <TableCell align="right">
                                        <Button
                                            size="small"
                                            onClick={function() {
                                                setSelectedUserId(user._id);
                                                setUpdateResult(null);
                                            }}
                                        >
                                            Manage
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}