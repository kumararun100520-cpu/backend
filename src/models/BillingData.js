const mongoose = require('mongoose');

const billingDataSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true
  },
  serviceName: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  cost: {
    type: Number,
    required: true,
    min: 0
  },
  usage: {
    type: Number,
    required: true,
    min: 0
  },
  region: {
    type: String,
    trim: true
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  }
}, { timestamps: true });

// Compound index to help querying by company and time efficiently
billingDataSchema.index({ companyId: 1, timestamp: -1 });

const BillingData = mongoose.model('BillingData', billingDataSchema);
module.exports = BillingData;
