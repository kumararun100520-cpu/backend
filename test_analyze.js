require('dotenv').config();
const mongoose = require('mongoose');
const analysisService = require('./src/services/analysisService');
const Company = require('./src/models/Company');

async function test() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');
  
  // Find any company
  const company = await Company.findOne();
  if (!company) {
    console.log('No company found');
    process.exit(1);
  }
  
  console.log(`Analyzing for company: ${company._id}`);
  const insights = await analysisService.analyzeCompany(company._id.toString());
  
  console.log(`Generated Insights: ${insights.length}`);
  console.log(insights.map(i => i.type));
  
  process.exit(0);
}

test();
