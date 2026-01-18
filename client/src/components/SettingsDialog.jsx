import { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, MenuItem, Box, Typography } from '@mui/material';
import { getProfile, saveProfile } from '../services/db';

const SettingsDialog = ({ open, onClose, onSave }) => {
    const [profile, setProfile] = useState({
        age: '',
        gender: 'male',
        weight: '',
        height: ''
    });

    useEffect(() => {
        if (open) {
            const p = getProfile();
            setProfile(prev => ({ ...prev, ...p }));
        }
    }, [open]);

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSave = () => {
        saveProfile(profile);
        onSave();
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} PaperProps={{ sx: { borderRadius: 3, maxWidth: 400 } }}>
            <DialogTitle>Your Profile</DialogTitle>
            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                    <TextField
                        select
                        label="Gender"
                        name="gender"
                        value={profile.gender}
                        onChange={handleChange}
                        fullWidth
                    >
                        <MenuItem value="male">Male</MenuItem>
                        <MenuItem value="female">Female</MenuItem>
                    </TextField>

                    <TextField
                        label="Age"
                        name="age"
                        type="number"
                        value={profile.age}
                        onChange={handleChange}
                        fullWidth
                    />

                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label="Weight (kg)"
                            name="weight"
                            type="number"
                            value={profile.weight}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label="Height (cm)"
                            name="height"
                            type="number"
                            value={profile.height}
                            onChange={handleChange}
                            fullWidth
                        />
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 20 }}>Save Profile</Button>
            </DialogActions>
        </Dialog>
    );
};

export default SettingsDialog;
