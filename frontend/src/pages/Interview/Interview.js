import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Alert,
  Card,
  CardContent,
  LinearProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import PersonIcon from '@mui/icons-material/Person';
import api from '../../services/api';

const Interview = () => {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [interview, setInterview] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loadingResume, setLoadingResume] = useState(true);

  // Fetch latest resume and extract job title
  useEffect(() => {
    const fetchResumeAndSetJobTitle = async () => {
      try {
        setLoadingResume(true);
        const response = await api.get('/api/resumes');
        let extractedTitle = null;
        
        if (response.data && response.data.length > 0) {
          const latestResume = response.data[0];
          
          if (latestResume.analysis?.suggestedJobTitles && latestResume.analysis.suggestedJobTitles.length > 0) {
            extractedTitle = latestResume.analysis.suggestedJobTitles[0];
          } else {
            const resumeDetailResponse = await api.get(`/api/resumes/${latestResume._id}`);
            const resumeText = resumeDetailResponse.data?.extractedText || '';
            
            const jobTitlePatterns = [
              /(?:position|role|title|job):\s*([^\n]+)/i,
              /(?:current|present|recent)\s+(?:position|role|title|job):\s*([^\n]+)/i,
              /(?:worked as|served as|acting as)\s+([^\n,]+)/i
            ];

            for (const pattern of jobTitlePatterns) {
              const match = resumeText.match(pattern);
              if (match) {
                let title = match[1] || match[0];
                title = title.trim()
                  .split(/[:;]/)[0]
                  .split(/[,\n]/)[0]
                  .replace(/\s+(at|with|utilizing|using|support).*$/i, '')
                  .trim();
                
                if (title.length > 50) {
                  title = title.substring(0, 47) + '...';
                }
                
                if (title.length > 2 && title.length <= 50) {
                  extractedTitle = title;
                  break;
                }
              }
            }

            if (!extractedTitle) {
              const commonTitles = [
                'Data Analyst', 'Data Scientist', 'Business Analyst', 'Software Developer',
                'Software Engineer', 'Web Developer', 'Frontend Developer', 'Backend Developer',
                'Full Stack Developer', 'Product Manager', 'Project Manager', 'Data Engineer'
              ];

              for (const title of commonTitles) {
                if (resumeText.toLowerCase().includes(title.toLowerCase())) {
                  extractedTitle = title;
                  break;
                }
              }
            }
          }
        }
        
        setJobTitle(extractedTitle || 'Software Developer');
      } catch (error) {
        console.log('No resume found or error fetching resume:', error);
        setJobTitle('Software Developer');
      } finally {
        setLoadingResume(false);
      }
    };

    fetchResumeAndSetJobTitle();
  }, []);

  const handleStartInterview = async () => {
    setLoading(true);
    setError('');
    setInterview(null);
    setCurrentQuestionIndex(0);
    setAnswer('');
    setFeedback(null);

    try {
      const response = await api.post('/api/interviews/start', {
        jobTitle,
        company: company || 'General',
        numQuestions,
        difficulty,
      });
      setInterview(response.data.interview);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to start interview');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setError('Please provide an answer');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const response = await api.post(`/api/interviews/${interview._id}/answer`, {
        questionIndex: currentQuestionIndex,
        answer,
      });

      setFeedback(response.data.evaluation);
      setInterview(response.data.interview);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < interview.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAnswer(interview.questions[currentQuestionIndex + 1].answer || '');
      setFeedback(null);
    }
  };

  const handleCompleteInterview = async () => {
    setLoading(true);
    try {
      const response = await api.post(`/api/interviews/${interview._id}/complete`);
      setInterview(response.data.interview);
      alert(`Interview completed! Your score: ${response.data.interview.overallScore}%`);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to complete interview');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = interview?.questions[currentQuestionIndex];
  const getDifficultyColor = (level) => {
    switch (level) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        Mock Interview
      </Typography>

      {!interview && (
        <Paper sx={{ p: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
            Start a new interview session
          </Typography>
          {loadingResume && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Loading job title from your resume...
              </Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
            <TextField
              fullWidth
              label="Job Title"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Job title will be auto-filled from your resume"
              required
              disabled={loadingResume}
            />
            <TextField
              fullWidth
              label="Company (Optional)"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Number of Questions</InputLabel>
                  <Select
                    value={numQuestions}
                    label="Number of Questions"
                    onChange={(e) => setNumQuestions(e.target.value)}
                  >
                    <MenuItem value={3}>3 Questions</MenuItem>
                    <MenuItem value={5}>5 Questions</MenuItem>
                    <MenuItem value={7}>7 Questions</MenuItem>
                    <MenuItem value={10}>10 Questions</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Difficulty Level</InputLabel>
                  <Select
                    value={difficulty}
                    label="Difficulty Level"
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <MenuItem value="easy">Easy</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="hard">Hard</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {difficulty && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Selected:
                </Typography>
                <Chip 
                  label={`${numQuestions} Questions`} 
                  size="small" 
                  color="primary" 
                  variant="outlined"
                />
                <Chip 
                  label={difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} 
                  size="small" 
                  color={getDifficultyColor(difficulty)}
                />
              </Box>
            )}
          </Box>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Button
            variant="contained"
            size="large"
            fullWidth
            startIcon={<PlayArrowIcon />}
            onClick={handleStartInterview}
            disabled={loading || !jobTitle}
          >
            {loading ? 'Starting...' : 'Start Interview'}
          </Button>
        </Paper>
      )}

      {interview && (
        <Box>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {interview.jobTitle} at {interview.company}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="body2" color="text.secondary">
                    Question {currentQuestionIndex + 1} of {interview.questions.length}
                  </Typography>
                  {interview.difficulty && (
                    <Chip 
                      label={interview.difficulty.charAt(0).toUpperCase() + interview.difficulty.slice(1)} 
                      size="small" 
                      color={getDifficultyColor(interview.difficulty)}
                    />
                  )}
                </Box>
              </Box>
            </Box>
            <LinearProgress
              variant="determinate"
              value={((currentQuestionIndex + 1) / interview.questions.length) * 100}
              sx={{ mt: 2 }}
            />
          </Paper>

          {currentQuestion && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {currentQuestion.question}
                </Typography>

                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  label="Your Answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={!!currentQuestion.answer}
                  sx={{ mt: 2 }}
                />

                {!currentQuestion.answer && (
                  <Button
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2 }}
                    startIcon={<SendIcon />}
                    onClick={handleSubmitAnswer}
                    disabled={submitting || !answer.trim()}
                  >
                    {submitting ? 'Submitting...' : 'Submit Answer'}
                  </Button>
                )}

                {/* Show feedback after submission */}
                {feedback && currentQuestion.answer && (
                  <Box sx={{ mt: 3 }}>
                    <Alert 
                      severity="info" 
                      sx={{ mb: 2 }}
                      icon={<CheckCircleIcon />}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Score: {feedback.score}/100
                      </Typography>
                      <Typography variant="body2">{feedback.feedback}</Typography>
                    </Alert>

                    {/* User's Answer */}
                    <Paper sx={{ p: 2, mb: 2, bgcolor: '#f5f5f5' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <PersonIcon color="primary" fontSize="small" />
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          Your Answer:
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ pl: 3 }}>
                        {currentQuestion.answer}
                      </Typography>
                    </Paper>

                    {/* AI's Ideal Answer */}
                    {feedback.idealAnswer && (
                      <Paper sx={{ p: 2, bgcolor: '#e3f2fd', border: '1px solid #90caf9' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <LightbulbIcon color="primary" fontSize="small" />
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                            Ideal Answer (AI Suggestion):
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ pl: 3 }}>
                          {feedback.idealAnswer}
                        </Typography>
                      </Paper>
                    )}

                    {/* Strengths and Improvements */}
                    {feedback.strengths && feedback.strengths.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Strengths:
                        </Typography>
                        <List dense>
                          {feedback.strengths.map((strength, index) => (
                            <ListItem key={index} disablePadding>
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <CheckCircleIcon fontSize="small" color="success" />
                              </ListItemIcon>
                              <ListItemText primary={strength} primaryTypographyProps={{ variant: 'body2' }} />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}

                    {feedback.improvements && feedback.improvements.length > 0 && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Areas for Improvement:
                        </Typography>
                        <List dense>
                          {feedback.improvements.map((improvement, index) => (
                            <ListItem key={index} disablePadding>
                              <ListItemIcon sx={{ minWidth: 28 }}>
                                <LightbulbIcon fontSize="small" color="warning" />
                              </ListItemIcon>
                              <ListItemText primary={improvement} primaryTypographyProps={{ variant: 'body2' }} />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
            <Button
              variant="outlined"
              disabled={currentQuestionIndex === 0}
              onClick={() => {
                setCurrentQuestionIndex(currentQuestionIndex - 1);
                setAnswer(interview.questions[currentQuestionIndex - 1].answer || '');
                setFeedback(null);
              }}
            >
              Previous
            </Button>

            {currentQuestionIndex < interview.questions.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleNextQuestion}
                disabled={!currentQuestion?.answer}
              >
                Next Question
              </Button>
            ) : (
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={handleCompleteInterview}
                disabled={loading || !currentQuestion?.answer}
              >
                {loading ? 'Completing...' : 'Complete Interview'}
              </Button>
            )}
          </Box>

          {interview.status === 'completed' && (
            <Paper sx={{ p: 3, mt: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                Interview Completed!
              </Typography>
              <Typography variant="h4" color="primary" gutterBottom>
                Score: {interview.overallScore}%
              </Typography>
              {interview.feedback && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                    Strengths:
                  </Typography>
                  <ul>
                    {interview.feedback.strengths?.map((strength, index) => (
                      <li key={index}>{strength}</li>
                    ))}
                  </ul>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mt: 2 }}>
                    Areas for Improvement:
                  </Typography>
                  <ul>
                    {interview.feedback.improvements?.map((improvement, index) => (
                      <li key={index}>{improvement}</li>
                    ))}
                  </ul>
                </Box>
              )}
              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                  Great job completing the interview! Keep practicing to improve your skills.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/dashboard')}
                  sx={{ mr: 2 }}
                >
                  Back to Dashboard
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate('/roadmap')}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    },
                  }}
                >
                  View Career Roadmap
                </Button>
              </Box>
            </Paper>
          )}
        </Box>
      )}
    </Container>
  );
};

export default Interview;
