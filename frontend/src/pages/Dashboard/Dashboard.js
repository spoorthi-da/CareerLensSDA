import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  LinearProgress,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import MapIcon from '@mui/icons-material/Map';
import PsychologyIcon from '@mui/icons-material/Psychology';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import api from '../../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    resumes: 0,
    interviews: 0,
    avgScore: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [resumesRes, interviewsRes] = await Promise.all([
        api.get('/api/resumes'),
        api.get('/api/interviews'),
      ]);

      // Handle both array response and object with resumes property
      const resumes = Array.isArray(resumesRes.data) 
        ? resumesRes.data 
        : resumesRes.data?.resumes || [];
      const interviews = Array.isArray(interviewsRes.data)
        ? interviewsRes.data
        : interviewsRes.data?.interviews || [];

      const completedInterviews = interviews.filter(i => i.status === 'completed');
      const avgScore =
        completedInterviews.length > 0
          ? Math.round(
              completedInterviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) /
                completedInterviews.length
            )
          : 0;

      setStats({
        resumes: resumes.length,
        interviews: completedInterviews.length,
        avgScore,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Upload Resume',
      description: 'Get AI-powered feedback on your resume',
      icon: <UploadFileIcon sx={{ fontSize: 40 }} />,
      path: '/resume/upload',
      color: '#1976d2',
    },
    {
      title: 'Career Roadmap',
      description: 'View your personalized career progression path',
      icon: <MapIcon sx={{ fontSize: 40 }} />,
      path: '/roadmap',
      color: '#9c27b0',
    },
    {
      title: 'Mock Interview',
      description: 'Practice with AI interview questions',
      icon: <PsychologyIcon sx={{ fontSize: 40 }} />,
      path: '/interview',
      color: '#ed6c02',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        Dashboard
      </Typography>

      {loading ? (
        <LinearProgress />
      ) : (
        <>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Resumes Analyzed
                  </Typography>
                  <Typography variant="h3" component="div">
                    {stats.resumes}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Interviews Completed
                  </Typography>
                  <Typography variant="h3" component="div">
                    {stats.interviews}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card>
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Average Interview Score
                  </Typography>
                  <Typography variant="h3" component="div">
                    {stats.avgScore}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
            Quick Actions
          </Typography>
          <Grid container spacing={3}>
            {quickActions.map((action, index) => (
              <Grid item xs={12} sm={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: 6,
                    },
                  }}
                  onClick={() => navigate(action.path)}
                >
                  <CardContent>
                    <Box sx={{ color: action.color, mb: 2 }}>{action.icon}</Box>
                    <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
                      {action.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {action.description}
                    </Typography>
                    <Button
                      endIcon={<ArrowForwardIcon />}
                      sx={{ color: action.color }}
                    >
                      Get Started
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Container>
  );
};

export default Dashboard;

