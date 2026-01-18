import { useRef, useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';

const DateSlider = ({ currentDate, onDateChange }) => {
    const scrollRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);

    // Range of dates
    const dates = [];
    const today = new Date();
    for (let i = -30; i <= 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        dates.push(d.toISOString().split('T')[0]);
    }

    const scrollToDate = (date) => {
        const index = dates.indexOf(date);
        if (index !== -1 && scrollRef.current) {
            const cardWidth = 84; // 70px width + 14px gap (approx)
            const containerWidth = scrollRef.current.offsetWidth;
            const scrollPos = (index * cardWidth) - (containerWidth / 2) + (cardWidth / 2);
            scrollRef.current.scrollTo({ left: scrollPos, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        scrollToDate(currentDate);
    }, [currentDate]);

    // Mouse Drag events
    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartX(e.pageX - scrollRef.current.offsetLeft);
        setScrollLeft(scrollRef.current.scrollLeft);
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - scrollRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        scrollRef.current.scrollLeft = scrollLeft - walk;
    };

    return (
        <Box
            sx={{
                width: '100%',
                position: 'relative',
                my: 4,
                // Fix clipping: add padding to container so overflow-x: auto works but Y overflow like shadows are visible if any?
                // Or ensure parent allows it. The main focus is fixing horizontal cut-off.
                // Padding ensures the first/last items aren't flush against edge if container is constrained.
            }}
        >
            <Box
                ref={scrollRef}
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
                sx={{
                    display: 'flex',
                    gap: 2,
                    overflowX: 'auto',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    pb: 5, // Increased bottom padding for shadows
                    px: 3, // Increased horizontal padding
                    pt: 5, // Added top padding to prevent top clipping
                    mx: -2, // Negative margin to allow full-width scroll but padded content? No, just padding.
                    // Actually, to let it scroll edge-to-edge but have padding for the first/last item:
                    // Use standard padding.
                    '::-webkit-scrollbar': { display: 'none' },
                    scrollSnapType: isDragging ? 'none' : 'x mandatory'
                }}
            >
                {dates.map(date => {
                    const isSelected = date === currentDate;
                    const dateObj = new Date(date);
                    const day = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
                    const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                    // Extract just the day number
                    const dayNum = dateObj.getDate();

                    return (
                        <Box
                            key={date}
                            onClick={() => !isDragging && onDateChange(date)}
                            sx={{
                                minWidth: 70,
                                height: 70, // Circular
                                borderRadius: '50%', // Circular
                                backgroundColor: isSelected ? 'primary.main' : 'background.paper',
                                color: isSelected ? '#fff' : 'text.secondary',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                scrollSnapAlign: 'center',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                                userSelect: 'none',
                                border: isSelected ? 'none' : '1px solid var(--border-color)',
                                cursor: 'pointer',
                                boxShadow: isSelected ? '0 4px 12px rgba(0,0,0,0.3)' : 'none',
                                ':hover': {
                                    backgroundColor: isSelected ? 'primary.main' : 'action.hover',
                                    transform: isSelected ? 'scale(1.15)' : 'scale(1.05)',
                                }
                            }}
                        >
                            <Typography variant="caption" sx={{ textTransform: 'uppercase', fontWeight: 'bold', fontSize: '0.65rem', opacity: 0.9 }}>
                                {weekday}
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', lineHeight: 1 }}>
                                {dayNum}
                            </Typography>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
};

export default DateSlider;
