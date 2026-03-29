const cron = require('node-cron');
const logger = require('../utils/logger');
const analysisService = require('../services/analysisService');
const Company = require('../models/Company');

const start = () => {
  // Run daily analysis at midnight
  cron.schedule('0 0 * * *', async () => {
    logger.info('Starting daily background analysis job...');
    try {
      // Fetch all companies
      const companies = await Company.find({}, '_id');

      logger.info(`Found ${companies.length} companies to analyze.`);

      for (const company of companies) {
        try {
          await analysisService.analyzeCompany(company._id);
        } catch (companyError) {
          logger.error(`Error analyzing company ${company._id}: ${companyError.message}`);
        }
      }

      logger.info('Daily background analysis job completed successfully.');
    } catch (error) {
      logger.error(`Error in daily background analysis job: ${error.message}`);
    }
  });
};

module.exports = { start };
