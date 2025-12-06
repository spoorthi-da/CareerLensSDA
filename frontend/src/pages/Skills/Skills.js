import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  TextField,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import api from '../../services/api';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredSkills, setFilteredSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    fetchSkills();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterSkills();
  }, [skills, search, category]);

  const fetchSkills = async () => {
    try {
      const response = await api.get('/api/skills');
      setSkills(response.data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/api/skills/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filterSkills = () => {
    let filtered = skills;

    if (search) {
      filtered = filtered.filter(skill =>
        skill.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category) {
      filtered = filtered.filter(skill => skill.category === category);
    }

    setFilteredSkills(filtered);
  };

  const getDemandColor = (demand) => {
    switch (demand) {
      case 'very-high':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
        Skills Directory
      </Typography>

      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          label="Search skills"
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 200 }}
        />
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={category}
            label="Category"
            onChange={(e) => setCategory(e.target.value)}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={3}>
        {filteredSkills.length > 0 ? (
          filteredSkills.map((skill) => (
            <Grid item xs={12} sm={6} md={4} key={skill._id}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {skill.name}
                    </Typography>
                    <Chip
                      label={skill.category}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {skill.description}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip
                      label={`Difficulty: ${skill.difficulty}`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={`Demand: ${skill.marketDemand}`}
                      size="small"
                      color={getDemandColor(skill.marketDemand)}
                    />
                  </Box>
                  {skill.averageSalary > 0 && (
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      Avg. Salary: ${skill.averageSalary.toLocaleString()}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Typography variant="body1" color="text.secondary" align="center">
              No skills found. Try adjusting your filters.
            </Typography>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default Skills;

