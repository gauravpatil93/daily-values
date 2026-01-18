import { useState, useEffect, useContext } from 'react';
import { Box, Grid, Typography, IconButton, Drawer, List, ListItem, ListItemText, Divider, Tooltip, Collapse } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import UploadIcon from '@mui/icons-material/Upload';
import HistoryIcon from '@mui/icons-material/History';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import PersonIcon from '@mui/icons-material/Person';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';

import NutrientCard from './NutrientCard';
import InputBox from './InputBox';
import DateSlider from './DateSlider';
import SettingsDialog from './SettingsDialog';
import { ThemeContext } from '../App';
import { calculateTargets } from '../utils/nutrition';
import { getLogsByDate, addLog, deleteLog, exportDB, importDB, getProfile } from '../services/db';
import { MACRO_NUTRIENTS, MICRO_NUTRIENTS, ALL_NUTRIENTS } from '../constants/nutrients';

const Dashboard = () => {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [logs, setLogs] = useState([]);
    // const [age, setAgeNum] = useState(null); // Deprecated in favor of full profile
    const [totals, setTotals] = useState({});
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [infoDrawerOpen, setInfoDrawerOpen] = useState(false);
    const [inputOpen, setInputOpen] = useState(false);
    const [expandedLog, setExpandedLog] = useState(null);

    // Dynamic nutrients (goals)
    const [currentMacros, setCurrentMacros] = useState(MACRO_NUTRIENTS);
    const [currentMicros, setCurrentMicros] = useState(MICRO_NUTRIENTS);

    const { toggleTheme, mode } = useContext(ThemeContext);

    const [isProfileComplete, setIsProfileComplete] = useState(false);

    useEffect(() => {
        refreshData();
        checkProfile();
    }, [date]);

    const checkProfile = () => {
        const profile = getProfile();
        if (profile.weight && profile.height && profile.age && profile.gender) {
            const targets = calculateTargets(profile);
            setCurrentMacros(targets.macros);
            setCurrentMicros(targets.micros);
            setIsProfileComplete(true);
        } else {
            setIsProfileComplete(false);
            setSettingsOpen(true); // Force open if incomplete
        }
    };

    const refreshData = () => {
        const data = getLogsByDate(date);
        setLogs(data);
        calculateTotals(data);
    };

    const calculateTotals = (data) => {
        const newTotals = {};
        data.forEach(log => {
            log.nutrients.forEach(n => {
                newTotals[n.name] = (newTotals[n.name] || 0) + n.amount;
            });
        });
        setTotals(newTotals);
    };

    const handleAddLog = (itemName, nutrients) => {
        addLog(date, itemName, nutrients);
        refreshData();
        // setDrawerOpen(true); // Auto-open disabled per user request
    };

    const handleDeleteLog = (id) => {
        deleteLog(id);
        refreshData();
    };

    const handleImport = (e) => {
        const file = e.target.files[0];
        if (file) {
            importDB(file).then(() => {
                refreshData();
                checkProfile(); // Re-check after import
                alert("Data imported successfully!");
            });
        }
    };

    const handleSettingsSave = () => {
        checkProfile();
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, margin: '0 auto', pb: 10 }}>
            {/* Header */}
            <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'center', md: 'center' }, // Center both on mobile
                mb: 4
            }}>
                <Box sx={{ mb: { xs: 2, md: 0 } }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-1px', color: 'text.primary', textAlign: { xs: 'center', md: 'left' } }}>
                        Daily Values AI
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Tooltip title="Log Food">
                        <IconButton
                            onClick={() => isProfileComplete ? setInputOpen(true) : setSettingsOpen(true)}
                            sx={{
                                backgroundColor: 'primary.main',
                                color: '#fff',
                                '&:hover': { backgroundColor: 'primary.dark' },
                                boxShadow: 'var(--shadow-md)',
                                mr: 1 // Add some margin/separation as primary action
                            }}
                        >
                            <RestaurantMenuIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Toggle Theme">
                        <IconButton
                            onClick={toggleTheme}
                            sx={{
                                backgroundColor: mode === 'dark' ? '#fff' : '#333',
                                color: mode === 'dark' ? '#000' : '#fff',
                                '&:hover': {
                                    backgroundColor: mode === 'dark' ? '#f5f5f5' : '#000',
                                    transform: 'scale(1.05)'
                                },
                                transition: 'all 0.2s',
                                boxShadow: 1
                            }}
                        >
                            {mode === 'dark' ? <LightModeIcon fontSize="small" sx={{ color: '#000' }} /> : <DarkModeIcon fontSize="small" sx={{ color: '#fff' }} />}
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Calculation Info">
                        <IconButton onClick={() => setInfoDrawerOpen(true)} sx={{
                            backgroundColor: '#0288d1',
                            color: '#fff',
                            '&:hover': { backgroundColor: '#01579b' },
                            boxShadow: 1
                        }}>
                            <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="History">
                        <IconButton onClick={() => setDrawerOpen(true)} sx={{
                            backgroundColor: '#7b1fa2',
                            color: '#fff',
                            '&:hover': { backgroundColor: '#4a148c' },
                            boxShadow: 1
                        }}>
                            <HistoryIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Save Data">
                        <IconButton onClick={exportDB} sx={{
                            backgroundColor: '#00796b',
                            color: '#fff',
                            '&:hover': { backgroundColor: '#004d40' },
                            boxShadow: 1
                        }}>
                            <SaveIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Load Data">
                        <IconButton component="label" sx={{
                            backgroundColor: '#f57c00',
                            color: '#fff',
                            '&:hover': { backgroundColor: '#e65100' },
                            boxShadow: 1
                        }}>
                            <UploadIcon fontSize="small" />
                            <input type="file" hidden onChange={handleImport} accept=".db" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Profile">
                        <IconButton onClick={() => setSettingsOpen(true)} sx={{
                            backgroundColor: '#303f9f',
                            color: '#fff',
                            '&:hover': { backgroundColor: '#1a237e' },
                            boxShadow: 1
                        }}>
                            <PersonIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* Date Slider */}
            <DateSlider currentDate={date} onDateChange={setDate} />

            {/* Macros */}
            <Typography variant="h5" sx={{ mb: 3, mt: 4, fontWeight: 500, borderLeft: '4px solid', borderColor: 'primary.main', pl: 2 }}>Macro Nutrients</Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {currentMacros.map(nutrient => {
                    const currentVal = totals[nutrient.name] || 0;
                    return (
                        <Grid item xs={12} sm={6} md={3} key={nutrient.id}>
                            <NutrientCard
                                nutrient={nutrient}
                                currentValue={currentVal}
                            />
                        </Grid>
                    );
                })}
            </Grid>

            {/* Micros */}
            <Typography variant="h5" sx={{ mb: 3, mt: 4, fontWeight: 500, borderLeft: '4px solid', borderColor: 'secondary.main', pl: 2 }}>Micro Nutrients</Typography>
            <Grid container spacing={3} sx={{ mb: 6 }}>
                {currentMicros.map(nutrient => {
                    const currentVal = totals[nutrient.name] || 0;
                    return (
                        <Grid item xs={6} sm={4} md={2} key={nutrient.id}>
                            <NutrientCard
                                nutrient={nutrient}
                                currentValue={currentVal}
                            />
                        </Grid>
                    );
                })}
            </Grid>

            {/* Logs Drawer */}
            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{
                    sx: { width: 350, backgroundColor: 'background.paper', borderLeft: '1px solid var(--border-color)' }
                }}
            >
                <Box sx={{ p: 3 }}>
                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>Today's Logs</Typography>
                    <List>
                        {logs.length === 0 && <Typography variant="body2" color="text.secondary">No items logged.</Typography>}
                        {logs.map((log, i) => (
                            <Box key={log.id}>
                                <ListItem
                                    alignItems="flex-start"
                                    sx={{ px: 0, cursor: 'pointer' }}
                                    onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                                    secondaryAction={
                                        <IconButton edge="end" aria-label="delete" onClick={(e) => { e.stopPropagation(); handleDeleteLog(log.id); }}>
                                            <DeleteIcon color="error" />
                                        </IconButton>
                                    }
                                >
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                {expandedLog === log.id ? <ExpandLess sx={{ mr: 1, color: 'text.secondary' }} /> : <ExpandMore sx={{ mr: 1, color: 'text.secondary' }} />}
                                                <Typography variant="h6" sx={{ fontWeight: 500 }}>
                                                    {log.item_name}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                </ListItem>
                                <Collapse in={expandedLog === log.id} timeout="auto" unmountOnExit>
                                    <Box sx={{ pl: 4, pb: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {log.nutrients.map(n => (
                                            <Typography key={n.name} variant="body2" sx={{
                                                backgroundColor: 'action.hover',
                                                px: 1,
                                                py: 0.5,
                                                borderRadius: 1,
                                                fontSize: '0.75rem',
                                                color: 'text.secondary'
                                            }}>
                                                {n.name}: <b>{n.amount}{n.unit}</b>
                                            </Typography>
                                        ))}
                                    </Box>
                                </Collapse>
                                {i < logs.length - 1 && <Divider component="li" />}
                            </Box>
                        ))}
                    </List>
                </Box>
            </Drawer>

            {/* Info Drawer */}
            <Drawer
                anchor="right"
                open={infoDrawerOpen}
                onClose={() => setInfoDrawerOpen(false)}
                PaperProps={{
                    sx: { width: 350, backgroundColor: 'background.paper', borderLeft: '1px solid var(--border-color)' }
                }}
            >
                <Box sx={{ p: 3 }}>
                    <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>How it Works</Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2, color: 'primary.main' }}>Targets</Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        We use the <strong>Mifflin-St Jeor Equation</strong> to calculate your Basal Metabolic Rate (BMR) based on your age, gender, height, and weight.
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        We assume a default "Sedentary" activity level (1.2x multiplier) to determine your Total Daily Energy Expenditure (TDEE).
                    </Typography>

                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2, color: 'secondary.main' }}>Macros</Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        Macronutrients are calculated as a split of your total calories:
                    </Typography>
                    <List dense>
                        <ListItem><ListItemText primary="Carbohydrates: 50%" secondary="4 calories/gram" /></ListItem>
                        <ListItem><ListItemText primary="Protein: 20%" secondary="4 calories/gram" /></ListItem>
                        <ListItem><ListItemText primary="Fats: 30%" secondary="9 calories/gram" /></ListItem>
                    </List>

                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>Data</Typography>
                    <Typography variant="body2" color="text.secondary">
                        We use advanced AI (Llama 3) to analyze your food logs instantly and extract precise nutritional data.
                    </Typography>
                </Box>
            </Drawer>

            <InputBox
                onAddLog={handleAddLog}
                open={inputOpen}
                onClose={() => setInputOpen(false)}
                disabled={!isProfileComplete}
            />
            <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} onSave={handleSettingsSave} />

            {/* Footer */}
            <Box sx={{ mt: 8, textAlign: 'center', opacity: 0.5, pb: 4 }}>
                <Typography variant="body2">
                    Made with <FavoriteIcon sx={{ fontSize: 14, color: 'var(--error)', verticalAlign: 'middle' }} /> in Granby, Quebec 🇨🇦
                </Typography>
            </Box>
        </Box>
    );
};

export default Dashboard;
