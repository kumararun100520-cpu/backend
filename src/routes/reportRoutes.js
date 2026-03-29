const express = require('express');
const { getReport } = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Protected routes
router.use(protect);

router.get('/:companyId', getReport);

module.exports = router;
