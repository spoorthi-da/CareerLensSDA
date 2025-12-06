const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const resumeController = require('../controllers/resumeController');

// All routes require authentication
router.use(auth);

// @route   POST /api/resumes/upload
router.post('/upload', upload.single('resume'), resumeController.uploadResume);

// @route   GET /api/resumes
router.get('/', resumeController.getResumes);

// @route   GET /api/resumes/:id
router.get('/:id', resumeController.getResume);

// @route   POST /api/resumes/:id/reanalyze
router.post('/:id/reanalyze', resumeController.reanalyzeResume);

module.exports = router;

