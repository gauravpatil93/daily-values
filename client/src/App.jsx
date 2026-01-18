import { useState, useEffect, useMemo, createContext } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { initDB } from './services/db';
import Dashboard from './components/Dashboard';

export const ThemeContext = createContext({ toggleTheme: () => { }, mode: 'dark' });

function App() {
  const [dbReady, setDbReady] = useState(false);
  const [mode, setMode] = useState('dark');

  useEffect(() => {
    initDB().then(() => setDbReady(true));
  }, []);

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: mode === 'dark' ? '#66bb6a' : '#2e7d32' },
      secondary: { main: '#ffa726' },
      background: {
        default: mode === 'dark' ? '#121212' : '#ffffff',
        paper: mode === 'dark' ? '#1e1e1e' : '#f1f8e9',
      },
      error: { main: mode === 'dark' ? '#ef5350' : '#c62828' },
      text: {
        primary: mode === 'dark' ? '#ffffff' : '#121212',
        secondary: mode === 'dark' ? '#b0b8c4' : '#5f6368',
      }
    },
    typography: {
      fontFamily: 'Roboto, sans-serif',
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            transition: 'background-color 0.3s, color 0.3s',
          },
        },
      },
    },
  }), [mode]);

  const toggleTheme = () => {
    setMode((prev) => {
      const newMode = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newMode);
      return newMode;
    });
  };

  if (!dbReady) return <div>Loading...</div>;

  return (
    <ThemeContext.Provider value={{ toggleTheme, mode }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Dashboard />
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}

export default App;
