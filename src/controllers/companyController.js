const Company = require('../models/Company');

/**
 * @desc    Create a new company
 * @route   POST /api/company
 * @access  Private
 */
const createCompany = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Please provide a company name' });
    }

    // Check if company with same name already exists for this user
    const existingCompany = await Company.findOne({ name, userId: req.user._id });
    if (existingCompany) {
      return res.status(400).json({ success: false, error: 'Company with this name already exists' });
    }

    const company = await Company.create({
      name,
      userId: req.user._id
    });

    res.status(201).json({
      success: true,
      data: company
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all companies for logged in user
 * @route   GET /api/company
 * @access  Private
 */
const getCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({ userId: req.user._id });

    res.status(200).json({
      success: true,
      count: companies.length,
      data: companies
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCompany,
  getCompanies
};
