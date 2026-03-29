require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');
const cronJobs = require('./jobs/cronJobs');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
  .then(() => {
    logger.info('Connected to MongoDB');
    
    // Start background jobs
    cronJobs.start();
    logger.info('Background jobs started');

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    logger.error('Error connecting to MongoDB:', error.message);
    process.exit(1);
  });
