import { useState, useRef, useEffect } from 'react';
import { Box, TextField, Dialog, Typography, CircularProgress, LinearProgress } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import axios from 'axios';

const InputBox = ({ onAddLog, open, onClose, disabled }) => {
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const MAX_CHARS = 100;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        try {
            const res = await axios.post('http://localhost:8000/analyze', { query });
            const { items, nutrients } = res.data;
            onAddLog(items.join(', '), nutrients);
            setQuery('');
            onClose();
        } catch (error) {
            console.error("Error analyzing input:", error);
            alert("Failed to analyze input. Ensure server is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleQueryChange = (e) => {
        const val = e.target.value;
        if (val.length <= MAX_CHARS) {
            setQuery(val);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    borderRadius: 50, // Pill shape
                    width: '100%',
                    maxWidth: 610, // Sleeker width
                    backgroundColor: 'rgba(255, 255, 255, 0.65)',
                    backdropFilter: 'blur(30px) saturate(180%)',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                    border: '1px solid rgba(255,255,255,0.4)',
                    m: 2,
                    position: 'absolute',
                    top: '25%',
                    overflow: 'visible',
                    // Animated Gradient Border Effect
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: -2,
                        borderRadius: 50,
                        padding: '2px', // border width
                        background: 'linear-gradient(45deg, #FF0080, #FF8C00, #40E0D0, #7B68EE)',
                        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                        WebkitMaskComposite: 'xor',
                        maskComposite: 'exclude',
                        opacity: 0.6,
                        animation: 'spin 4s linear infinite',
                        filter: 'blur(8px)', // Glow effect
                        zIndex: -1
                    },
                    '@keyframes spin': {
                        '0%': { filter: 'hue-rotate(0deg) blur(8px)' },
                        '100%': { filter: 'hue-rotate(360deg) blur(8px)' }
                    }
                }
            }}
        >
            <Box component="form" onSubmit={handleSubmit} sx={{
                display: 'flex',
                alignItems: 'center',
                p: 3,
                height: 68, // Sleeker height
                position: 'relative',
                flexDirection: 'column',
                justifyContent: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                    <TextField
                        fullWidth
                        variant="standard"
                        placeholder="Type naturally, I am smart..."
                        value={query}
                        onChange={handleQueryChange}
                        disabled={loading || disabled}
                        InputProps={{
                            disableUnderline: true,
                            style: { fontSize: '1.25rem', fontWeight: 400, color: '#000' } // Matching app font size
                        }}
                        autoFocus
                    />

                    <Typography variant="caption" sx={{ ml: 2, color: 'text.disabled', whiteSpace: 'nowrap', fontSize: '0.7rem' }}>
                        {query.length > 0 ? 'Enter' : 'ESC'}
                    </Typography>
                </Box>
                {loading && (
                    <Box sx={{ width: '100%', mt: 2 }}>
                        <LinearProgress color="secondary" sx={{ height: 4, borderRadius: 2 }} />
                    </Box>
                )}
            </Box>
        </Dialog>
    );
};

export default InputBox;
