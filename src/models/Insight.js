const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['idle_resource', 'cost_spike', 'unused_service', 'high_cost'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  potentialSavings: {
    type: Number,
    default: 0
  },
  serviceName: {
    type: String
  },
  date: {
    type: Date,
    default: Date.now,
    index: true
  }
}, { timestamps: true });

const Insight = mongoose.model('Insight', insightSchema);
module.exports = Insight;
