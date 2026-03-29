const express = require('express');
const { createCompany, getCompanies } = require('../controllers/companyController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// All company routes are protected
router.use(protect);

router.route('/')
  .post(createCompany)
  .get(getCompanies);

module.exports = router;
