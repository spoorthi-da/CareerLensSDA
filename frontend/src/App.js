import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import ResumeUpload from './pages/Resume/ResumeUpload';
import ResumeAnalysis from './pages/Resume/ResumeAnalysis';
import Skills from './pages/Skills/Skills';
import Roadmap from './pages/Roadmap/Roadmap';
import Interview from './pages/Interview/Interview';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#9c27b0',
      light: '#ba68c8',
      dark: '#7b1fa2',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/dashboard"
                element={<PrivateRoute><Dashboard /></PrivateRoute>}
              />
              <Route
                path="/resume/upload"
                element={<PrivateRoute><ResumeUpload /></PrivateRoute>}
              />
              <Route
                path="/resume/:id"
                element={<PrivateRoute><ResumeAnalysis /></PrivateRoute>}
              />
              <Route
                path="/skills"
                element={<PrivateRoute><Skills /></PrivateRoute>}
              />
              <Route
                path="/roadmap"
                element={<PrivateRoute><Roadmap /></PrivateRoute>}
              />
              <Route
                path="/interview"
                element={<PrivateRoute><Interview /></PrivateRoute>}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

