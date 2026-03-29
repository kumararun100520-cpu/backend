const express = require('express');
const { runAnalysis, getInsights } = require('../controllers/analysisController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Protected routes
router.use(protect);

router.post('/run/:companyId', runAnalysis);

// Note: In the user requirements, the endpoint for listing insights was /api/insights/:companyId
// We will mount this under /api/analysis to keep it cohesive, so:
// GET /api/analysis/insights/:companyId
router.get('/insights/:companyId', getInsights);

module.exports = router;
