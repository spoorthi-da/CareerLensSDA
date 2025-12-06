import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Card,
  CardContent,
  Grid,
  Chip,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  LinearProgress,
  Alert,
  Button,
  Tabs,
  Tab,
} from '@mui/material';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import WorkIcon from '@mui/icons-material/Work';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SchoolIcon from '@mui/icons-material/School';
import StarIcon from '@mui/icons-material/Star';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import RefreshIcon from '@mui/icons-material/Refresh';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import TimelineIcon from '@mui/icons-material/Timeline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import api from '../../services/api';

// Static career paths for exploration
const careerPaths = [
  {
    id: 'software',
    title: 'Software Development',
    icon: '💻',
    color: '#667eea',
    levels: [
      {
        title: 'Junior Developer',
        level: 'Entry Level',
        experience: '0-2 years',
        salary: '$50,000 - $70,000',
        skills: ['HTML/CSS', 'JavaScript', 'Git', 'Basic Data Structures'],
        description: 'Start your journey by mastering fundamental programming concepts and building small projects.',
        nextSteps: ['Learn a framework (React/Angular/Vue)', 'Contribute to open source', 'Build portfolio projects'],
      },
      {
        title: 'Mid-Level Developer',
        level: 'Intermediate',
        experience: '2-5 years',
        salary: '$70,000 - $100,000',
        skills: ['React/Angular', 'Node.js', 'Databases', 'REST APIs', 'Testing'],
        description: 'Take ownership of features, mentor juniors, and deepen your technical expertise.',
        nextSteps: ['Lead small projects', 'Learn system design', 'Specialize in a domain'],
      },
      {
        title: 'Senior Developer',
        level: 'Senior',
        experience: '5-8 years',
        salary: '$100,000 - $150,000',
        skills: ['System Design', 'Architecture', 'Leadership', 'Performance Optimization'],
        description: 'Design complex systems, lead teams, and make critical technical decisions.',
        nextSteps: ['Choose management or technical track', 'Mentor others', 'Drive innovation'],
      },
      {
        title: 'Tech Lead / Staff Engineer',
        level: 'Leadership',
        experience: '8+ years',
        salary: '$150,000 - $200,000+',
        skills: ['Technical Strategy', 'Cross-team Collaboration', 'Mentorship', 'Business Acumen'],
        description: 'Set technical direction for teams, influence company-wide decisions.',
        nextSteps: ['VP of Engineering', 'Principal Engineer', 'CTO'],
      },
    ],
  },
  {
    id: 'data',
    title: 'Data Science & Analytics',
    icon: '📊',
    color: '#764ba2',
    levels: [
      {
        title: 'Data Analyst',
        level: 'Entry Level',
        experience: '0-2 years',
        salary: '$45,000 - $65,000',
        skills: ['Excel', 'SQL', 'Python Basics', 'Data Visualization'],
        description: 'Analyze data to find insights and create reports for business decisions.',
        nextSteps: ['Learn Python/R', 'Study statistics', 'Build dashboards'],
      },
      {
        title: 'Data Scientist',
        level: 'Intermediate',
        experience: '2-5 years',
        salary: '$80,000 - $120,000',
        skills: ['Machine Learning', 'Statistics', 'Python/R', 'Deep Learning Basics'],
        description: 'Build predictive models and extract insights from complex datasets.',
        nextSteps: ['Specialize in ML/AI', 'Learn MLOps', 'Lead data projects'],
      },
      {
        title: 'Senior Data Scientist',
        level: 'Senior',
        experience: '5-8 years',
        salary: '$120,000 - $160,000',
        skills: ['Advanced ML', 'A/B Testing', 'Research', 'Team Leadership'],
        description: 'Lead data science initiatives and mentor junior team members.',
        nextSteps: ['ML Engineering Manager', 'Principal Data Scientist', 'Research Lead'],
      },
      {
        title: 'Head of Data Science',
        level: 'Leadership',
        experience: '8+ years',
        salary: '$180,000 - $250,000+',
        skills: ['Strategy', 'Executive Communication', 'Team Building', 'Innovation'],
        description: 'Define data strategy and build world-class data teams.',
        nextSteps: ['Chief Data Officer', 'VP of AI', 'Start AI Company'],
      },
    ],
  },
  {
    id: 'design',
    title: 'UX/UI Design',
    icon: '🎨',
    color: '#f093fb',
    levels: [
      {
        title: 'Junior Designer',
        level: 'Entry Level',
        experience: '0-2 years',
        salary: '$40,000 - $55,000',
        skills: ['Figma/Sketch', 'UI Basics', 'Typography', 'Color Theory'],
        description: 'Create visual designs and learn user-centered design principles.',
        nextSteps: ['Build portfolio', 'Learn prototyping', 'Study UX research'],
      },
      {
        title: 'UX/UI Designer',
        level: 'Intermediate',
        experience: '2-5 years',
        salary: '$65,000 - $95,000',
        skills: ['User Research', 'Prototyping', 'Design Systems', 'Usability Testing'],
        description: 'Own design projects from research to implementation.',
        nextSteps: ['Specialize in UX or UI', 'Learn motion design', 'Lead design sprints'],
      },
      {
        title: 'Senior Designer',
        level: 'Senior',
        experience: '5-8 years',
        salary: '$100,000 - $140,000',
        skills: ['Design Strategy', 'Team Leadership', 'Cross-functional Collaboration'],
        description: 'Shape product direction and mentor design team members.',
        nextSteps: ['Design Manager', 'Principal Designer', 'Design Director'],
      },
      {
        title: 'Design Director / VP',
        level: 'Leadership',
        experience: '8+ years',
        salary: '$150,000 - $220,000+',
        skills: ['Design Vision', 'Executive Presence', 'Brand Strategy', 'Innovation'],
        description: 'Lead design organization and define company design culture.',
        nextSteps: ['Chief Design Officer', 'Start Design Agency', 'Design Consultant'],
      },
    ],
  },
  {
    id: 'product',
    title: 'Product Management',
    icon: '🚀',
    color: '#4facfe',
    levels: [
      {
        title: 'Associate PM',
        level: 'Entry Level',
        experience: '0-2 years',
        salary: '$60,000 - $80,000',
        skills: ['Product Basics', 'User Stories', 'Agile/Scrum', 'Analytics'],
        description: 'Support product initiatives and learn the fundamentals of product management.',
        nextSteps: ['Own a small feature', 'Learn technical basics', 'Conduct user interviews'],
      },
      {
        title: 'Product Manager',
        level: 'Intermediate',
        experience: '2-5 years',
        salary: '$90,000 - $130,000',
        skills: ['Roadmap Planning', 'Stakeholder Management', 'Data Analysis', 'Strategy'],
        description: 'Own product areas and drive feature development from ideation to launch.',
        nextSteps: ['Lead larger product areas', 'Develop business acumen', 'Build leadership skills'],
      },
      {
        title: 'Senior PM / Group PM',
        level: 'Senior',
        experience: '5-8 years',
        salary: '$140,000 - $180,000',
        skills: ['Product Strategy', 'Team Leadership', 'P&L Ownership', 'Executive Communication'],
        description: 'Define product strategy and lead multiple product teams.',
        nextSteps: ['Director of Product', 'Head of Product', 'VP Product'],
      },
      {
        title: 'VP of Product / CPO',
        level: 'Leadership',
        experience: '8+ years',
        salary: '$200,000 - $350,000+',
        skills: ['Vision Setting', 'Organizational Leadership', 'Market Strategy', 'Innovation'],
        description: 'Set company product vision and lead entire product organization.',
        nextSteps: ['CEO', 'Founder', 'Board Member'],
      },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps & Cloud',
    icon: '☁️',
    color: '#00d2ff',
    levels: [
      {
        title: 'Junior DevOps Engineer',
        level: 'Entry Level',
        experience: '0-2 years',
        salary: '$55,000 - $75,000',
        skills: ['Linux', 'Git', 'Basic Scripting', 'CI/CD Basics'],
        description: 'Learn infrastructure basics and support deployment pipelines.',
        nextSteps: ['Learn Docker', 'Get cloud certifications', 'Master automation'],
      },
      {
        title: 'DevOps Engineer',
        level: 'Intermediate',
        experience: '2-5 years',
        salary: '$85,000 - $120,000',
        skills: ['Docker', 'Kubernetes', 'AWS/GCP/Azure', 'Terraform', 'Monitoring'],
        description: 'Build and maintain cloud infrastructure and deployment pipelines.',
        nextSteps: ['Specialize in cloud platform', 'Learn security', 'Lead projects'],
      },
      {
        title: 'Senior DevOps / SRE',
        level: 'Senior',
        experience: '5-8 years',
        salary: '$130,000 - $170,000',
        skills: ['Architecture', 'Security', 'Cost Optimization', 'Team Leadership'],
        description: 'Design scalable infrastructure and ensure system reliability.',
        nextSteps: ['Platform Engineering Lead', 'Principal SRE', 'Head of Infrastructure'],
      },
      {
        title: 'Head of Platform / VP',
        level: 'Leadership',
        experience: '8+ years',
        salary: '$180,000 - $250,000+',
        skills: ['Technical Strategy', 'Budget Management', 'Vendor Relations', 'Innovation'],
        description: 'Define platform strategy and lead infrastructure organization.',
        nextSteps: ['CTO', 'VP Engineering', 'Start DevOps Consulting'],
      },
    ],
  },
];

const getLevelIcon = (index) => {
  const icons = [<WorkIcon />, <TrendingUpIcon />, <StarIcon />, <EmojiEventsIcon />];
  return icons[index] || <WorkIcon />;
};

const getLevelColor = (index) => {
  const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0'];
  return colors[index] || '#4CAF50';
};

const CareerPathCard = ({ path, isExpanded, onToggle }) => {
  return (
    <Paper
      sx={{
        mb: 3,
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: 6,
        },
      }}
    >
      <Box
        onClick={onToggle}
        sx={{
          p: 3,
          cursor: 'pointer',
          background: `linear-gradient(135deg, ${path.color} 0%, ${path.color}dd 100%)`,
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h3" sx={{ fontSize: '2.5rem' }}>
            {path.icon}
          </Typography>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              {path.title}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {path.levels.length} career levels • Click to explore
            </Typography>
          </Box>
        </Box>
        {isExpanded ? <KeyboardArrowUpIcon sx={{ fontSize: 32 }} /> : <KeyboardArrowDownIcon sx={{ fontSize: 32 }} />}
      </Box>

      <Collapse in={isExpanded}>
        <Box sx={{ p: 3 }}>
          {path.levels.map((level, index) => (
            <Box key={index}>
              <Card
                sx={{
                  mb: index < path.levels.length - 1 ? 2 : 0,
                  border: `2px solid ${getLevelColor(index)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateX(8px)',
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: getLevelColor(index),
                        width: 56,
                        height: 56,
                      }}
                    >
                      {getLevelIcon(index)}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          {level.title}
                        </Typography>
                        <Chip
                          label={level.level}
                          size="small"
                          sx={{
                            bgcolor: getLevelColor(index),
                            color: 'white',
                            fontWeight: 'bold',
                          }}
                        />
                      </Box>
                      
                      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AccessTimeIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {level.experience}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AttachMoneyIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {level.salary}
                          </Typography>
                        </Box>
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {level.description}
                      </Typography>

                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Key Skills:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {level.skills.map((skill, skillIndex) => (
                            <Chip
                              key={skillIndex}
                              label={skill}
                              size="small"
                              variant="outlined"
                              color="primary"
                            />
                          ))}
                        </Box>
                      </Box>

                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Next Steps:
                        </Typography>
                        <List dense disablePadding>
                          {level.nextSteps.map((step, stepIndex) => (
                            <ListItem key={stepIndex} disablePadding sx={{ py: 0.25 }}>
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <CheckCircleIcon fontSize="small" color="success" />
                              </ListItemIcon>
                              <ListItemText
                                primary={step}
                                primaryTypographyProps={{ variant: 'body2' }}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              {index < path.levels.length - 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
                  <ArrowDownwardIcon sx={{ color: getLevelColor(index + 1), fontSize: 32 }} />
                </Box>
              )}
            </Box>
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
};

// Personalized Roadmap Component
const PersonalizedRoadmap = ({ roadmap, onRefresh, loading }) => {
  if (loading) {
    return (
      <Box sx={{ py: 4 }}>
        <LinearProgress />
        <Typography variant="h6" sx={{ mt: 2, textAlign: 'center' }}>
          Generating your personalized career roadmap...
        </Typography>
      </Box>
    );
  }

  if (!roadmap) {
    return (
      <Alert severity="info" sx={{ mb: 4 }}>
        Upload a resume to get a personalized career roadmap based on your skills and experience.
      </Alert>
    );
  }

  return (
    <Box>
      {/* Overview Card */}
      <Paper sx={{ p: 3, mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <TimelineIcon sx={{ mr: 1, fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                {roadmap.jobTitle}
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ mb: 2, opacity: 0.95 }}>
              {roadmap.overview}
            </Typography>
            <Chip
              label={`Timeline: ${roadmap.timeline}`}
              sx={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white' }}
            />
          </Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={onRefresh}
            sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)' }}
          >
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* Key Skills */}
      {roadmap.keySkills && roadmap.keySkills.length > 0 && (
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
            Key Skills Required
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {roadmap.keySkills.map((skill, index) => (
              <Chip
                key={index}
                label={skill}
                color="primary"
                variant="outlined"
                icon={<CheckCircleIcon />}
              />
            ))}
          </Box>
        </Paper>
      )}

      {/* Roadmap Steps */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
          Your Career Path
        </Typography>
        {roadmap.steps && roadmap.steps.map((step, index) => (
          <Box key={index}>
            <Card
              sx={{
                mb: index < roadmap.steps.length - 1 ? 2 : 0,
                border: `2px solid ${getLevelColor(index % 4)}`,
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                  <Avatar sx={{ bgcolor: getLevelColor(index % 4), width: 48, height: 48 }}>
                    {getLevelIcon(index % 4)}
                  </Avatar>
                  <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {step.phase}: {step.title}
                      </Typography>
                      <Chip label={step.duration} size="small" color="secondary" variant="outlined" />
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {step.description}
                    </Typography>

                    {step.skills && step.skills.length > 0 && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Skills to Learn:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {step.skills.map((skill, skillIndex) => (
                            <Chip key={skillIndex} label={skill} size="small" color="primary" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    )}

                    {step.resources && step.resources.length > 0 && (
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Resources:
                        </Typography>
                        <List dense disablePadding>
                          {step.resources.map((resource, resourceIndex) => (
                            <ListItem key={resourceIndex} disablePadding sx={{ py: 0.25 }}>
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <SchoolIcon fontSize="small" color="primary" />
                              </ListItemIcon>
                              <ListItemText primary={resource} primaryTypographyProps={{ variant: 'body2' }} />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
            {index < roadmap.steps.length - 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
                <ArrowDownwardIcon sx={{ color: getLevelColor((index + 1) % 4), fontSize: 28 }} />
              </Box>
            )}
          </Box>
        ))}
      </Paper>

      {/* Certifications */}
      {roadmap.certifications && roadmap.certifications.length > 0 && (
        <Paper sx={{ p: 3, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <WorkspacePremiumIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Recommended Certifications
            </Typography>
          </Box>
          <List dense>
            {roadmap.certifications.map((cert, index) => (
              <ListItem key={index}>
                <ListItemIcon>
                  <WorkspacePremiumIcon color="primary" />
                </ListItemIcon>
                <ListItemText primary={cert} />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {/* Next Step Button */}
      <Paper sx={{ p: 3, mt: 4, textAlign: 'center', bgcolor: '#f9f9f9' }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Ready to Practice?
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Now that you have your career roadmap, practice your interview skills with our AI-powered mock interviews.
        </Typography>
        <Button
          variant="contained"
          size="large"
          endIcon={<ArrowForwardIcon />}
          onClick={() => window.location.href = '/interview'}
          sx={{
            px: 4,
            py: 1.5,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
            },
          }}
        >
          Start Mock Interview
        </Button>
      </Paper>
    </Box>
  );
};

const Roadmap = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const pathParam = searchParams.get('path');
  const [expandedPaths, setExpandedPaths] = useState(pathParam ? [pathParam] : ['software']);
  const [tabValue, setTabValue] = useState(pathParam ? 1 : 0); // Switch to explore tab if path param exists
  const [personalizedRoadmap, setPersonalizedRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (pathParam) {
      // If path parameter exists, switch to explore tab and expand that path
      setTabValue(1);
      setExpandedPaths([pathParam]);
    } else {
      fetchPersonalizedRoadmap();
    }
  }, [pathParam]);

  const fetchPersonalizedRoadmap = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/api/roadmap');
      setPersonalizedRoadmap(response.data.roadmap);
      setTabValue(0); // Switch to personalized tab if roadmap found
    } catch (err) {
      // Don't show error for 404 (no resume uploaded)
      if (err.response?.status !== 404) {
        setError(err.response?.data?.message || 'Failed to load personalized roadmap');
      }
      setPersonalizedRoadmap(null);
    } finally {
      setLoading(false);
    }
  };

  const togglePath = (pathId) => {
    setExpandedPaths((prev) =>
      prev.includes(pathId)
        ? prev.filter((id) => id !== pathId)
        : [...prev, pathId]
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontWeight: 'bold',
            mb: 2,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Career Roadmap
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto' }}>
          {personalizedRoadmap 
            ? 'Your personalized career path based on your resume'
            : 'Explore career paths and understand how you can grow professionally'
          }
        </Typography>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 4 }}>
        <Tabs 
          value={tabValue} 
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="fullWidth"
          sx={{
            '& .MuiTab-root': {
              fontWeight: 600,
              py: 2,
            },
          }}
        >
          <Tab label="My Personalized Roadmap" />
          <Tab label="Explore All Career Paths" />
        </Tabs>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      {tabValue === 0 ? (
        <PersonalizedRoadmap 
          roadmap={personalizedRoadmap} 
          onRefresh={fetchPersonalizedRoadmap}
          loading={loading}
        />
      ) : (
        <>
          {/* Quick Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={4}>
              <Paper
                sx={{
                  p: 3,
                  textAlign: 'center',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                }}
              >
                <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                  {careerPaths.length}
                </Typography>
                <Typography variant="body1">Career Paths</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper
                sx={{
                  p: 3,
                  textAlign: 'center',
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  color: 'white',
                }}
              >
                <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                  {careerPaths.reduce((acc, path) => acc + path.levels.length, 0)}
                </Typography>
                <Typography variant="body1">Career Levels</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Paper
                sx={{
                  p: 3,
                  textAlign: 'center',
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  color: 'white',
                }}
              >
                <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                  ∞
                </Typography>
                <Typography variant="body1">Opportunities</Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Career Paths */}
          {careerPaths.map((path) => (
            <CareerPathCard
              key={path.id}
              path={path}
              isExpanded={expandedPaths.includes(path.id)}
              onToggle={() => togglePath(path.id)}
            />
          ))}
        </>
      )}

      {/* Footer Note */}
      <Paper sx={{ p: 3, mt: 4, textAlign: 'center', bgcolor: '#f9f9f9' }}>
        <Typography variant="body2" color="text.secondary">
          💡 <strong>Pro Tip:</strong> Upload your resume to get a personalized career roadmap 
          tailored to your skills and experience. Your career path is unique!
        </Typography>
      </Paper>
    </Container>
  );
};

export default Roadmap;
