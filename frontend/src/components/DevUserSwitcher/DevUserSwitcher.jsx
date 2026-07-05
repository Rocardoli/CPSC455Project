import {
    Box,
    MenuItem,
    Select,
    Typography,
} from '@mui/material';

import { useAuth } from '../../context/AuthContext';
import './DevUserSwitcher.css';


export default function DevUserSwitcher() {
    const {
        currentUser,
        switchUser,
        allUsers,
    } = useAuth();


    function handleChange(event) {
        switchUser(event.target.value);
    }


    return (
        <Box className="dev-user-switcher">
            <Typography className="dev-user-label">
                Dev User
            </Typography>

            <Select
                size="small"
                value={currentUser?.id || ''}
                onChange={handleChange}
                className="dev-user-select"
            >
                {allUsers.map(function(user) {
                    return (
                        <MenuItem key={user.id} value={user.id}>
                            {user.firstName} {user.lastName}
                        </MenuItem>
                    );
                })}
            </Select>
        </Box>
    );
}