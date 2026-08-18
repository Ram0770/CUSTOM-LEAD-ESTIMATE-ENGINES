const mongoose = require('mongoose');

const OptionSchema = new mongoose.Schema({
  value: { type: String, required: true },
  label: { type: String, required: true },
  rate_per_sqft: { type: Number, default: null },
  multiplier: { type: Number, default: null },
  tear_off_per_sqft: { type: Number, default: null }
}, { _id: false });

const QuestionSchema = new mongoose.Schema({
  key: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: ['number', 'select'], required: true },
  unit: { type: String, default: null },
  required: { type: Boolean, default: true },
  min: { type: Number, default: null },
  max: { type: Number, default: null },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  options: [OptionSchema]
}, { _id: false });

const BusinessSchema = new mongoose.Schema({
  name: { type: String, required: true, default: 'Northline Roofing & Exteriors' },
  region: { type: String, required: true, default: 'Hyderabad, Telangana' },
  currency: { type: String, required: true, default: 'USD' }
}, { _id: false });

const ModifiersSchema = new mongoose.Schema({
  waste_factor: { type: Number, required: true, default: 0.10 },
  permit_flat_fee: { type: Number, required: true, default: 350 },
  range_spread_pct: { type: Number, required: true, default: 12 }
}, { _id: false });

const ConfigSchema = new mongoose.Schema({
  config_version: { type: Number, required: true },
  business: { type: BusinessSchema, required: true },
  questions: [QuestionSchema],
  modifiers: { type: ModifiersSchema, required: true },
  is_active: { type: Boolean, default: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Config', ConfigSchema);
