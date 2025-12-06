import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  LinearProgress,
  Button,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import ScoreIcon from '@mui/icons-material/Score';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import api from '../../services/api';

const ResumeAnalysis = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      const response = await api.get(`/api/resumes/${id}`);
      setResume(response.data);
    } catch (error) {
      setError('Failed to load resume analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  if (error || !resume) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error || 'Resume not found'}</Alert>
      </Container>
    );
  }

  const { analysis } = resume;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Resume Analysis
        </Typography>
        <Button variant="outlined" onClick={() => navigate('/resume/upload')}>
          Upload New Resume
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Overall Score */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <ScoreIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    Overall Score
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Based on AI analysis of your resume
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ mt: 3 }}>
                <LinearProgress
                  variant="determinate"
                  value={analysis.overallScore || 0}
                  sx={{ height: 20, borderRadius: 1 }}
                />
                <Typography variant="h3" sx={{ mt: 2, textAlign: 'center', fontWeight: 'bold' }}>
                  {analysis.overallScore || 0}/100
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Areas for Improvement */}
        {analysis.weaknesses && analysis.weaknesses.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <WarningIcon sx={{ color: 'warning.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Areas for Improvement
                </Typography>
              </Box>
              <Box component="ul" sx={{ pl: 2 }}>
                {analysis.weaknesses.map((weakness, index) => (
                  <li key={index}>
                    <Typography variant="body2">{weakness}</Typography>
                  </li>
                ))}
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Suggestions */}
        {analysis.suggestions && analysis.suggestions.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LightbulbIcon sx={{ color: 'secondary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Suggestions
                </Typography>
              </Box>
              <Box component="ul" sx={{ pl: 2 }}>
                {analysis.suggestions.map((suggestion, index) => (
                  <li key={index}>
                    <Typography variant="body2">{suggestion}</Typography>
                  </li>
                ))}
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Detected Skills */}
        {analysis.detectedSkills && analysis.detectedSkills.length > 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Detected Skills
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {analysis.detectedSkills.map((skill, index) => (
                  <Chip key={index} label={skill} color="primary" variant="outlined" />
                ))}
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Detailed Feedback */}
        {analysis.aiFeedback && (
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LightbulbIcon sx={{ color: 'primary.main', mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Detailed Feedback
                </Typography>
              </Box>
              <Typography 
                variant="body1" 
                sx={{ 
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.8,
                  color: 'text.primary'
                }}
              >
                {analysis.aiFeedback}
              </Typography>
            </Paper>
          </Grid>
        )}

        {/* Next Step - Roadmap */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: '#f9f9f9' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              Next Step: View Your Career Roadmap
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Get a personalized career progression path based on your resume analysis.
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate('/roadmap')}
              sx={{
                px: 4,
                py: 1.5,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                },
              }}
            >
              View Career Roadmap
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ResumeAnalysis;

