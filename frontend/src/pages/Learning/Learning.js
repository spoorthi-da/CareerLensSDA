import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import BookIcon from '@mui/icons-material/Book';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import ArticleIcon from '@mui/icons-material/Article';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import api from '../../services/api';

const Learning = () => {
  const [skillId, setSkillId] = useState('');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!skillId) {
      setError('Please enter a skill ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.get(`/api/learning/resources?skillId=${skillId}`);
      setResources(response.data.resources || []);
    } catch (error) {
      setError('Failed to fetch learning resources');
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  const getResourceIcon = (type) => {
    switch (type) {
      case 'course':
        return <SchoolIcon />;
      case 'video':
        return <VideoLibraryIcon />;
      case 'article':
        return <ArticleIcon />;
      case 'book':
        return <MenuBookIcon />;
      default:
        return <BookIcon />;
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        Learning Resources
      </Typography>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            fullWidth
            label="Enter Skill ID"
            value={skillId}
            onChange={(e) => setSkillId(e.target.value)}
            placeholder="Get skill ID from Skills page"
          />
          <Button
            variant="contained"
            onClick={handleSearch}
            disabled={loading}
            sx={{ minWidth: 150 }}
          >
            {loading ? 'Loading...' : 'Search'}
          </Button>
        </Box>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {resources.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
            Available Resources
          </Typography>
          <List>
            {resources.map((resource, index) => (
              <ListItem key={index} divider>
                <ListItemIcon>{getResourceIcon(resource.type)}</ListItemIcon>
                <ListItemText
                  primary={
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {resource.title}
                      </Typography>
                      {resource.url && (
                        <Button
                          size="small"
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Visit Resource
                        </Button>
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Type: {resource.type} | Duration: {resource.duration || 'N/A'}
                      </Typography>
                      {resource.difficulty && (
                        <Typography variant="caption" color="text.secondary">
                          Difficulty: {resource.difficulty}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {resources.length === 0 && !loading && skillId && (
        <Alert severity="info">
          No learning resources found for this skill. Resources will be added soon!
        </Alert>
      )}
    </Container>
  );
};

export default Learning;

