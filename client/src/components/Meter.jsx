import { Box, Typography } from '@mui/material';

// Custom SVG Gauge Component
const Gauge = ({ value, max, unit, label, color }) => {
    const radius = 60; // Increased size
    const stroke = 12; // Thicker stroke
    const normalizedValue = Math.min(value, max);
    const percentage = (value / max) * 100; // Text allowed > 100
    const visualPercentage = (normalizedValue / max) * 100; // Visual capped at 100

    // Arc length = PI * radius
    const arcLength = Math.PI * radius;
    const strokeDashoffset = arcLength - (visualPercentage / 100) * arcLength;

    return (
        <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <svg height="140" width="140" viewBox="0 0 140 80">
                {/* Background Arc */}
                <path
                    d="M 10 70 A 60 60 0 0 1 130 70"
                    stroke="#333"
                    strokeWidth={stroke}
                    fill="none"
                    strokeLinecap="round"
                />
                {/* Foreground Arc */}
                <path
                    d="M 10 70 A 60 60 0 0 1 130 70"
                    stroke={color}
                    strokeWidth={stroke}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={arcLength}
                    strokeDashoffset={strokeDashoffset}
                    style={{ transition: 'stroke-dashoffset 1.0s cubic-bezier(0.4, 0, 0.2, 1)' }}
                />
                <text x="70" y="65" textAnchor="middle" fill="var(--text-color)" fontSize="24" fontWeight="bold">
                    {Math.round(percentage)}%
                </text>
            </svg>
            {/* Label and Value moved out for clearer card layout, or keep here? 
          The requirement says "nutrients can be individual cards... meters could be a bit bigger".
          I'll keep the meter pure graphics + percentage, and let the card handle the label and details.
      */}
        </Box>
    );
};

export default Gauge;
