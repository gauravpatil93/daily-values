import { Paper, Typography, Box, Tooltip, IconButton } from '@mui/material';
import Meter from './Meter';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useEffect, useState, useRef } from 'react';
import { getFormulaInfo } from '../utils/nutrition';

const NutrientCard = ({ nutrient, currentValue }) => {
    const [animateClass, setAnimateClass] = useState('');
    const prevValueRef = useRef(currentValue);

    // Warning logic: If value exceeds daily value by 10% or just 100%? Spec says "exceeds 100%".
    const isOverLimit = currentValue > nutrient.dailyValue;
    // Determine color: Red if over limit, else nutrient color
    const displayColor = isOverLimit ? 'var(--error)' : nutrient.color;

    useEffect(() => {
        if (currentValue !== prevValueRef.current) {
            setAnimateClass('pulse');
            // If goes over limit, maybe different anim?

            const timer = setTimeout(() => setAnimateClass(''), 1500);
            prevValueRef.current = currentValue;
            return () => clearTimeout(timer);
        }
    }, [currentValue]);

    return (
        <Paper
            className={`${animateClass} ${isOverLimit ? 'warning-pulse' : ''}`}
            elevation={3}
            sx={{
                p: 2,
                borderRadius: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                border: isOverLimit ? '1px solid var(--error)' : '1px solid var(--border-color)',
                backgroundColor: 'background.paper',
                minHeight: 250, // Increased
                width: '100%', // Ensure it fills grid, user asked for 5% wider but grid controls width. We rely on Grid sizing.
                overflow: 'visible', // For tooltip
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 'var(--shadow-lg)'
                }
            }}
        >
            {/* Removed local info icon per user request */}

            <Typography variant="h6" sx={{ fontWeight: 500, mb: 1, color: 'text.secondary' }}>
                {nutrient.name}
            </Typography>

            <Meter
                value={currentValue}
                max={nutrient.dailyValue}
                unit={nutrient.unit}
                label={nutrient.name}
                color={displayColor} // Dynamic color
            />

            <Box sx={{ mt: 1, textAlign: 'center' }}>
                <Typography variant="h5" sx={{ color: displayColor, fontWeight: 'bold' }}>
                    {currentValue} <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>{nutrient.unit}</Typography>
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    / {nutrient.dailyValue} {nutrient.unit}
                </Typography>
            </Box>
        </Paper>
    );
};

export default NutrientCard;
