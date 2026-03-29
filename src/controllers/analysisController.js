const analysisService = require('../services/analysisService');
const Insight = require('../models/Insight');
const Company = require('../models/Company');

/**
 * @desc    Run analysis for a company
 * @route   POST /api/analysis/run/:companyId
 * @access  Private
 */
const runAnalysis = async (req, res, next) => {
  try {
    const { companyId } = req.params;

    // Verify company
    const company = await Company.findOne({ _id: companyId, userId: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, error: 'Company not found or unauthorized' });
    }

    const insights = await analysisService.analyzeCompany(companyId);

    res.status(200).json({
      success: true,
      message: 'Analysis completed successfully',
      data: insights
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get generated insights for a company
 * @route   GET /api/insights/:companyId
 * @access  Private
 */
const getInsights = async (req, res, next) => {
  try {
    const { companyId } = req.params;

    // Verify company
    const company = await Company.findOne({ _id: companyId, userId: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, error: 'Company not found or unauthorized' });
    }

    const insights = await Insight.find({ companyId })
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: insights.length,
      data: insights
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  runAnalysis,
  getInsights
};
