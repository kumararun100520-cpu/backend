const BillingData = require('../models/BillingData');
const Insight = require('../models/Insight');
const Company = require('../models/Company');

/**
 * @desc    Get complete cost report for a company
 * @route   GET /api/reports/:companyId
 * @access  Private
 */
const getReport = async (req, res, next) => {
  try {
    const { companyId } = req.params;

    // Verify company
    const company = await Company.findOne({ _id: companyId, userId: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, error: 'Company not found or unauthorized' });
    }

    // 1. Total Spend
    const totalSpendResult = await BillingData.aggregate([
      { $match: { companyId: company._id } },
      { $group: { _id: null, total: { $sum: "$cost" } } }
    ]);
    const totalSpend = totalSpendResult.length > 0 ? totalSpendResult[0].total : 0;

    // 2. Breakdown by service
    const serviceBreakdown = await BillingData.aggregate([
      { $match: { companyId: company._id } },
      { $group: { _id: "$serviceName", totalCost: { $sum: "$cost" } } },
      { $sort: { totalCost: -1 } }
    ]);

    // 3. List of Insights
    const insights = await Insight.find({ companyId: company._id }).sort({ date: -1 });

    // 4. Estimated Waste (sum of all potentialSavings from latest insights or all active ones)
    // For simplicity, we just sum up potentialSavings from ALL insights, or maybe just the last 30 days.
    // Let's sum from insights
    let estimatedWaste = 0;
    insights.forEach(insight => {
        estimatedWaste += insight.potentialSavings || 0;
    });

    res.status(200).json({
      success: true,
      data: {
        totalSpend: parseFloat(totalSpend.toFixed(2)),
        estimatedWaste: parseFloat(estimatedWaste.toFixed(2)),
        serviceBreakdown: serviceBreakdown.map(s => ({ service: s._id, cost: parseFloat(s.totalCost.toFixed(2)) })),
        insights
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReport
};
