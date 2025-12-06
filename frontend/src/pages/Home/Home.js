import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Paper,
  Chip,
  Avatar,
  Stack,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AssessmentIcon from '@mui/icons-material/Assessment';
import MapIcon from '@mui/icons-material/Map';
import PsychologyIcon from '@mui/icons-material/Psychology';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useAuth } from '../../contexts/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [activeStep, setActiveStep] = useState(0);

  // Animate through process steps
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const features = [
    {
      icon: <UploadFileIcon sx={{ fontSize: 48 }} />,
      title: 'AI Resume Analysis',
      description: 'Get instant AI-powered feedback on your resume with actionable improvement suggestions.',
      color: '#667eea',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      icon: <AssessmentIcon sx={{ fontSize: 48 }} />,
      title: 'Skill Gap Detection',
      description: 'Identify missing skills and get personalized recommendations to stay competitive.',
      color: '#f093fb',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    {
      icon: <MapIcon sx={{ fontSize: 48 }} />,
      title: 'Career Roadmap',
      description: 'Visualize your career path from entry-level to leadership with clear milestones.',
      color: '#4facfe',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    {
      icon: <PsychologyIcon sx={{ fontSize: 48 }} />,
      title: 'Mock Interviews',
      description: 'Practice with AI-generated questions tailored to your target role and experience.',
      color: '#43e97b',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
  ];

  const processSteps = [
    { icon: '📤', title: 'Upload Resume', desc: 'Share your current resume' },
    { icon: '🤖', title: 'AI Analysis', desc: 'Get instant insights' },
    { icon: '🎯', title: 'Get Roadmap', desc: 'See your career path' },
    { icon: '🚀', title: 'Land Your Dream Job', desc: 'Achieve your goals' },
  ];

  const stats = [
    { number: '10K+', label: 'Resumes Analyzed', icon: <AssessmentIcon /> },
    { number: '95%', label: 'Success Rate', icon: <EmojiEventsIcon /> },
    { number: '50+', label: 'Career Paths', icon: <MapIcon /> },
    { number: '24/7', label: 'AI Support', icon: <AutoAwesomeIcon /> },
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      role: 'Software Developer',
      avatar: 'S',
      quote: 'CareerLens helped me identify skill gaps I never knew I had. Landed my dream job in 3 months!',
      color: '#667eea',
    },
    {
      name: 'James K.',
      role: 'Data Analyst',
      avatar: 'J',
      quote: 'The career roadmap feature gave me clarity on my next steps. Highly recommended!',
      color: '#f093fb',
    },
    {
      name: 'Emily R.',
      role: 'Product Manager',
      avatar: 'E',
      quote: 'Mock interviews prepared me perfectly. I aced my interview at a top tech company!',
      color: '#4facfe',
    },
  ];

  return (
    <Box sx={{ overflow: 'hidden' }}>
      {/* Hero Section */}
      <Box
        sx={{
          minHeight: '90vh',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 80%, rgba(102, 126, 234, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(118, 75, 162, 0.3) 0%, transparent 50%), radial-gradient(circle at 40% 40%, rgba(240, 147, 251, 0.2) 0%, transparent 40%)',
            zIndex: 0,
          },
        }}
      >
        {/* Animated Floating Elements */}
        <Box
          sx={{
            position: 'absolute',
            top: '10%',
            left: '5%',
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            opacity: 0.2,
            animation: 'float 6s ease-in-out infinite',
            '@keyframes float': {
              '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
              '50%': { transform: 'translateY(-30px) rotate(180deg)' },
            },
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '60%',
            right: '10%',
            width: 150,
            height: 150,
            borderRadius: '30%',
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            opacity: 0.15,
            animation: 'float2 8s ease-in-out infinite',
            '@keyframes float2': {
              '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
              '50%': { transform: 'translateY(-40px) rotate(-180deg)' },
            },
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '30%',
            right: '20%',
            width: 80,
            height: 80,
            borderRadius: '20%',
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            opacity: 0.2,
            animation: 'float3 7s ease-in-out infinite',
            '@keyframes float3': {
              '0%, 100%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-20px)' },
            },
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={7}>
              <Box sx={{ color: 'white' }}>
                <Chip
                  icon={<AutoAwesomeIcon sx={{ color: '#ffd700 !important' }} />}
                  label="AI-Powered Career Guidance"
                  sx={{
                    mb: 3,
                    bgcolor: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    border: '1px solid rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    fontSize: '0.9rem',
                    py: 2.5,
                    px: 1,
                  }}
                />
                
                <Typography
                  variant="h1"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '2.5rem', md: '3.5rem', lg: '4rem' },
                    lineHeight: 1.1,
                    mb: 3,
                    background: 'linear-gradient(135deg, #fff 0%, #e0e0e0 50%, #fff 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Launch Your Career
                  <br />
                  <Box
                    component="span"
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #f093fb 50%, #4facfe 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    With AI Precision
                  </Box>
                </Typography>

                <Typography
                  variant="h6"
                  sx={{
                    mb: 4,
                    opacity: 0.85,
                    fontWeight: 400,
                    maxWidth: 550,
                    lineHeight: 1.7,
                  }}
                >
                  Transform your resume into a career launchpad. Get AI-powered analysis, 
                  personalized roadmaps, and interview preparation to land your dream job.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  {!isAuthenticated ? (
                    <>
                      <Button
                        variant="contained"
                        size="large"
                        onClick={() => navigate('/register')}
                        endIcon={<RocketLaunchIcon />}
                        sx={{
                          py: 1.8,
                          px: 4,
                          fontSize: '1.1rem',
                          fontWeight: 600,
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          boxShadow: '0 10px 40px rgba(102, 126, 234, 0.4)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            boxShadow: '0 15px 50px rgba(102, 126, 234, 0.5)',
                            transform: 'translateY(-2px)',
                          },
                          transition: 'all 0.3s ease',
                        }}
                      >
                        Get Started Free
                      </Button>
                      <Button
                        variant="outlined"
                        size="large"
                        onClick={() => navigate('/login')}
                        startIcon={<PlayArrowIcon />}
                        sx={{
                          py: 1.8,
                          px: 4,
                          fontSize: '1.1rem',
                          fontWeight: 600,
                          color: 'white',
                          borderColor: 'rgba(255,255,255,0.4)',
                          backdropFilter: 'blur(10px)',
                          '&:hover': {
                            borderColor: 'white',
                            bgcolor: 'rgba(255,255,255,0.1)',
                          },
                        }}
                      >
                        Login
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="contained"
                      size="large"
                      onClick={() => navigate('/dashboard')}
                      endIcon={<ArrowForwardIcon />}
                      sx={{
                        py: 1.8,
                        px: 4,
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 10px 40px rgba(102, 126, 234, 0.4)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                          transform: 'translateY(-2px)',
                        },
                      }}
                    >
                      Go to Dashboard
                    </Button>
                  )}
                </Stack>
              </Box>
            </Grid>

            <Grid item xs={12} md={5}>
              {/* Process Steps Animation */}
              <Paper
                sx={{
                  p: 4,
                  background: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 4,
                }}
              >
                <Typography variant="h6" sx={{ color: 'white', mb: 3, fontWeight: 600 }}>
                  How It Works
                </Typography>
                {processSteps.map((step, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 2,
                      mb: 1,
                      borderRadius: 2,
                      transition: 'all 0.5s ease',
                      transform: activeStep === index ? 'scale(1.05)' : 'scale(1)',
                      bgcolor: activeStep === index ? 'rgba(102, 126, 234, 0.3)' : 'transparent',
                      border: activeStep === index ? '1px solid rgba(102, 126, 234, 0.5)' : '1px solid transparent',
                    }}
                  >
                    <Typography variant="h4">{step.icon}</Typography>
                    <Box>
                      <Typography sx={{ color: 'white', fontWeight: 600 }}>
                        {step.title}
                      </Typography>
                      <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>
                        {step.desc}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <Box sx={{ bgcolor: '#f8f9fa', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {stats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      mb: 2,
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {stat.number}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontWeight: 500 }}>
                    {stat.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: 10, bgcolor: 'white' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Chip
              label="POWERFUL FEATURES"
              sx={{
                mb: 2,
                bgcolor: 'rgba(102, 126, 234, 0.1)',
                color: '#667eea',
                fontWeight: 600,
              }}
            />
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                mb: 2,
              }}
            >
              Everything You Need to
              <Box
                component="span"
                sx={{
                  display: 'block',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Supercharge Your Career
              </Box>
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
              Our AI-powered platform provides comprehensive tools to analyze, improve, and accelerate your career growth.
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    overflow: 'visible',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    border: '1px solid #eee',
                    boxShadow: 'none',
                    '&:hover': {
                      transform: 'translateY(-12px)',
                      boxShadow: '0 20px 60px rgba(0,0,0,0.12)',
                      '& .feature-icon': {
                        transform: 'scale(1.1) rotate(-5deg)',
                      },
                    },
                  }}
                >
                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Box
                      className="feature-icon"
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '20px',
                        background: feature.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        mx: 'auto',
                        mb: 3,
                        transition: 'transform 0.4s ease',
                        boxShadow: `0 10px 30px ${feature.color}40`,
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Career Paths Preview */}
      <Box
        sx={{
          py: 10,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background Pattern */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.1,
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
        
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, color: 'white', mb: 2 }}>
              Explore Career Paths
            </Typography>
            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.8)', maxWidth: 600, mx: 'auto' }}>
              See clear progression from entry-level to leadership positions across various tech roles.
            </Typography>
          </Box>

          <Grid container spacing={3} justifyContent="center">
            {[
              { icon: '💻', title: 'Software Development', levels: 'Junior → Senior → Tech Lead', pathId: 'software' },
              { icon: '📊', title: 'Data Science', levels: 'Analyst → Scientist → Director', pathId: 'data' },
              { icon: '🎨', title: 'UX/UI Design', levels: 'Junior → Senior → Design Lead', pathId: 'design' },
              { icon: '🚀', title: 'Product Management', levels: 'APM → PM → VP Product', pathId: 'product' },
            ].map((path, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    '&:hover': {
                      background: 'rgba(255,255,255,0.2)',
                      transform: 'translateY(-5px)',
                    },
                  }}
                  onClick={() => navigate(`/roadmap?path=${path.pathId}`)}
                >
                  <Typography variant="h2" sx={{ mb: 1 }}>{path.icon}</Typography>
                  <Typography variant="h6" sx={{ color: 'white', fontWeight: 600, mb: 1 }}>
                    {path.title}
                  </Typography>
                  <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem' }}>
                    {path.levels}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 5 }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/roadmap')}
              endIcon={<ArrowForwardIcon />}
              sx={{
                py: 1.5,
                px: 4,
                bgcolor: 'white',
                color: '#667eea',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.9)',
                },
              }}
            >
              Explore All Career Paths
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Testimonials */}
      <Box sx={{ py: 10, bgcolor: '#f8f9fa' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
              Success Stories
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Join thousands who've transformed their careers with CareerLens
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {testimonials.map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    p: 3,
                    border: 'none',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.06)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: '0 15px 50px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                      <Avatar
                        sx={{
                          width: 56,
                          height: 56,
                          bgcolor: testimonial.color,
                          fontWeight: 600,
                          fontSize: '1.25rem',
                        }}
                      >
                        {testimonial.avatar}
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {testimonial.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {testimonial.role}
                        </Typography>
                      </Box>
                    </Box>
                    <Typography
                      variant="body1"
                      sx={{
                        fontStyle: 'italic',
                        color: 'text.secondary',
                        lineHeight: 1.8,
                        '&::before': { content: '"\\201C"', fontSize: '2rem', color: testimonial.color },
                      }}
                    >
                      {testimonial.quote}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          py: 10,
          background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: 'white',
              mb: 3,
            }}
          >
            Ready to Transform Your Career?
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: 'rgba(255,255,255,0.7)',
              mb: 4,
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            Join thousands of professionals who've accelerated their career growth with our AI-powered platform.
          </Typography>
          {!isAuthenticated ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/register')}
                endIcon={<RocketLaunchIcon />}
                sx={{
                  py: 1.8,
                  px: 5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  boxShadow: '0 10px 40px rgba(102, 126, 234, 0.4)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                  },
                }}
              >
                Start Free Today
              </Button>
            </Stack>
          ) : (
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/resume/upload')}
              endIcon={<UploadFileIcon />}
              sx={{
                py: 1.8,
                px: 5,
                fontSize: '1.1rem',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              Upload Your Resume
            </Button>
          )}
        </Container>
      </Box>

    </Box>
  );
};

export default Home;
