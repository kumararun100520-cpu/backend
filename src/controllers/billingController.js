const BillingData = require('../models/BillingData');
const Company = require('../models/Company');
const ingestionService = require('../services/ingestionService');

/**
 * @desc    Upload CSV billing data
 * @route   POST /api/billing/upload
 * @access  Private
 */
const uploadBillingData = async (req, res, next) => {
  try {
    const { companyId } = req.body;
    
    if (!companyId) {
      return res.status(400).json({ success: false, error: 'Please provide companyId' });
    }

    if(!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload a CSV file' });
    }

    // Ensure company exists and belongs to user
    const company = await Company.findOne({ _id: companyId, userId: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, error: 'Company not found or unauthorized' });
    }

    // Process file asynchronously or await depending on size. 
    // Awaiting here since it's a simulated environment.
    const result = await ingestionService.processCSV(req.file.buffer, companyId);

    res.status(200).json({
      success: true,
      message: `Successfully processed ${result.count} billing records`,
      count: result.count
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get billing data for a company (with pagination)
 * @route   GET /api/billing/:companyId
 * @access  Private
 */
const getBillingData = async (req, res, next) => {
  try {
    const { companyId } = req.params;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 100;
    const startIndex = (page - 1) * limit;

    // Check company ownership
    const company = await Company.findOne({ _id: companyId, userId: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, error: 'Company not found or unauthorized' });
    }

    const total = await BillingData.countDocuments({ companyId });
    const data = await BillingData.find({ companyId })
      .sort({ timestamp: -1 })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: data.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadBillingData,
  getBillingData
};
