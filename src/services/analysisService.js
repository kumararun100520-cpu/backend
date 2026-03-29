// We use standard JS Dates to avoid installing more packages
const mongoose = require('mongoose');
const BillingData = require('../models/BillingData');
const Insight = require('../models/Insight');
const logger = require('../utils/logger');

// Define parameters
const IDLE_USAGE_THRESHOLD = 10;
const IDLE_COST_THRESHOLD = 50; 
const SPIKE_PERCENTAGE = 1.3; // 30% increase
const UNUSED_DAYS_THRESHOLD = 7;

const analyzeCompany = async (companyId) => {
  logger.info(`Starting cost analysis for company: ${companyId}`);
  if (typeof companyId === 'string') {
    companyId = new mongoose.Types.ObjectId(companyId);
  }
  
  // Clean up old insights for today so we don't duplicate on multiple runs
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  await Insight.deleteMany({ companyId, date: { $gte: todayStart } });

  const insightsGenerated = [];

  // Helper function to save and notify
  const createInsight = async (data) => {
    const insight = await Insight.create({ companyId, ...data });
    insightsGenerated.push(insight);
    logger.sendAlert(insight);
  };

  // Get date references
  const today = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);

  // 1. Idle Resources (usage < 10% and cost > $50) looking at recent data (e.g., last 30 days)
  const idleResources = await BillingData.aggregate([
    { $match: { companyId, usage: { $lt: IDLE_USAGE_THRESHOLD }, cost: { $gt: IDLE_COST_THRESHOLD } } },
    { $group: { _id: "$serviceName", averageCost: { $avg: "$cost" }, averageUsage: { $avg: "$usage" } } }
  ]);

  for (const resource of idleResources) {
    await createInsight({
      type: 'idle_resource',
      serviceName: resource._id,
      description: `Service ${resource._id} is running idle with usage at ${resource.averageUsage.toFixed(2)}% while costing $${resource.averageCost.toFixed(2)}.`,
      potentialSavings: parseFloat(resource.averageCost.toFixed(2))
    });
  }

  // 2. Cost Spikes (today's cost > 30% higher than last 7-day average)
  const last7DaysData = await BillingData.aggregate([
    { $match: { companyId, timestamp: { $gte: sevenDaysAgo } } },
    { $group: { _id: "$serviceName", totalCost: { $sum: "$cost" }, count: { $sum: 1 } } }
  ]);

  // To compare properly we need "today's cost" separately or latest available day.
  // For simplicity, we find the latest daily cost for each service and compare to 7 day avg.
  for (const service of last7DaysData) {
    const avgCost = service.totalCost / 7; // simplified 7 day average
    
    // Find latest cost record for this service
    const latestRecord = await BillingData.findOne({ companyId, serviceName: service._id }).sort({ timestamp: -1 });
    
    if (latestRecord && latestRecord.cost > (avgCost * SPIKE_PERCENTAGE)) {
      const spikeAmt = latestRecord.cost - avgCost;
      await createInsight({
        type: 'cost_spike',
        serviceName: service._id,
        description: `Sudden cost spike in ${service._id}. Current cost is $${latestRecord.cost.toFixed(2)} compared to 7-day average of $${avgCost.toFixed(2)}.`,
        potentialSavings: parseFloat(spikeAmt.toFixed(2))
      });
    }
  }

  // 3. Unused Services (No usage activity for 7 days, but finding services that only have usage 0 for past 7 days)
  // Get services that cost money but have 0 usage in the last 7 days
  const unusedServices = await BillingData.aggregate([
    { $match: { companyId, timestamp: { $gte: sevenDaysAgo } } },
    { $group: { _id: "$serviceName", totalUsage: { $sum: "$usage" }, totalCost: { $sum: "$cost" } } },
    { $match: { totalUsage: 0, totalCost: { $gt: 0 } } }
  ]);

  for (const unused of unusedServices) {
    await createInsight({
      type: 'unused_service',
      serviceName: unused._id,
      description: `Service ${unused._id} has had 0% usage for the last 7 days but accumulated $${unused.totalCost.toFixed(2)} in costs. Consider shutting it down.`,
      potentialSavings: parseFloat(unused.totalCost.toFixed(2))
    });
  }

  // 4. High Cost Services (Top 5 highest spending services over all time or last 30 days)
  const topServices = await BillingData.aggregate([
    { $match: { companyId } },
    { $group: { _id: "$serviceName", totalCost: { $sum: "$cost" } } },
    { $sort: { totalCost: -1 } },
    { $limit: 5 }
  ]);

  for (const [index, topService] of topServices.entries()) {
    await createInsight({
      type: 'high_cost',
      serviceName: topService._id,
      description: `Service ${topService._id} is the #${index + 1} highest spending service with a total cost of $${topService.totalCost.toFixed(2)}.`,
      potentialSavings: 0 // Cannot easily estimate savings simply from high cost
    });
  }

  logger.info(`Cost analysis completed for company: ${companyId}. Generated ${insightsGenerated.length} insights.`);
  return insightsGenerated;
};

module.exports = {
  analyzeCompany
};
