// A simple custom logger to simulate production logging and email alerts
const logger = {
  info: (message) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`);
  },
  warn: (message) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`);
  },
  error: (message) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`);
  },
  
  // Notification system simulation requested by user
  sendAlert: (insight) => {
    console.log(`\n============================`);
    console.log(`[ALERT NOTIFICATION SENT]`);
    console.log(`Type: ${insight.type}`);
    console.log(`Message: ${insight.description}`);
    console.log(`Estimated Savings: $${insight.potentialSavings || 0}`);
    console.log(`Company ID: ${insight.companyId}`);
    console.log(`============================\n`);
  }
};

module.exports = logger;
