const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');

// @route   GET /api/learning/resources
// @desc    Get learning resources for a skill
// @access  Public
router.get('/resources', async (req, res) => {
  try {
    const { skillId } = req.query;

    if (!skillId) {
      return res.status(400).json({ message: 'Skill ID is required' });
    }

    const skill = await Skill.findById(skillId);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    res.json({
      skill: skill.name,
      resources: skill.learningResources || []
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

