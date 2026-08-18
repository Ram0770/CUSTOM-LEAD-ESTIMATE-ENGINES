require('dotenv').config();
const mongoose = require('mongoose');
const Config = require('./models/Config');
const Lead = require('./models/Lead');
const connectDB = require('./config/db');

const initialConfigV3 = {
  config_version: 3,
  business: {
    name: 'Northline Roofing & Exteriors',
    region: 'Hyderabad, Telangana',
    currency: 'USD'
  },
  questions: [
    {
      key: 'roof_area',
      label: 'Roughly how big is your roof?',
      type: 'number',
      unit: 'sq ft',
      required: true,
      min: 300,
      max: 12000,
      active: true,
      order: 1
    },
    {
      key: 'material',
      label: 'Roofing Material',
      type: 'select',
      required: true,
      active: true,
      order: 2,
      options: [
        { value: 'asphalt_3tab', label: 'Asphalt shingle - 3-tab', rate_per_sqft: 4.25 },
        { value: 'asphalt_arch', label: 'Asphalt shingle - architectural', rate_per_sqft: 5.90 },
        { value: 'metal_standing', label: 'Standing seam metal', rate_per_sqft: 12.40 },
        { value: 'cedar_shake', label: 'Cedar shake', rate_per_sqft: 11.10 }
      ]
    },
    {
      key: 'pitch',
      label: 'Roof Pitch / Slope',
      type: 'select',
      required: true,
      active: true,
      order: 3,
      options: [
        { value: 'low', label: 'Low - you could walk on it', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: 1.12 },
        { value: 'steep', label: 'Steep - not walkable', multiplier: 1.30 }
      ]
    },
    {
      key: 'layers',
      label: 'Existing Layers to Tear Off',
      type: 'select',
      required: true,
      active: true,
      order: 4,
      options: [
        { value: '0', label: 'None - new build', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 }
      ]
    },
    {
      key: 'stories',
      label: 'Building Height / Stories',
      type: 'select',
      required: true,
      active: true,
      order: 5,
      options: [
        { value: '1', label: 'Single storey', multiplier: 1.0 },
        { value: '2', label: 'Two storeys', multiplier: 1.08 },
        { value: '3', label: 'Three or more', multiplier: 1.18 }
      ]
    }
  ],
  modifiers: {
    waste_factor: 0.10,
    permit_flat_fee: 350,
    range_spread_pct: 12
  },
  is_active: true
};

const historicalLeads = [
  {
    config_version: 1,
    captured_at: new Date('2024-03-15T14:30:00Z'),
    name: 'Sarah Jenkins',
    phone: '+1-614-555-0192',
    email: 'sarah.jenkins@example.com',
    answers: {
      roof_area: 1800,
      material: 'asphalt_arch',
      pitch: 'low',
      chimney_count: 2,
      gutter_replace: 'yes'
    },
    estimate_low: 12400,
    estimate_high: 15800
  },
  {
    config_version: 3,
    captured_at: new Date('2026-08-10T09:15:00Z'),
    name: 'Michael Miller',
    phone: '+1-614-555-8841',
    email: 'mmiller@columbus-home.org',
    answers: {
      roof_area: 2500,
      material: 'asphalt_arch',
      pitch: 'medium',
      layers: '1',
      stories: '2'
    },
    estimate_low: 20639,
    estimate_high: 26268
  }
];

async function seedData() {
  await connectDB();

  console.log('[Seed] Clearing existing active configurations and leads...');
  await Config.deleteMany({});
  await Lead.deleteMany({});

  console.log('[Seed] Inserting initial Config Version 3...');
  const createdConfig = await Config.create(initialConfigV3);
  console.log(`[Seed] Config v3 inserted with ID: ${createdConfig._id}`);

  console.log('[Seed] Inserting historical leads...');
  const createdLeads = await Lead.insertMany(historicalLeads);
  console.log(`[Seed] ${createdLeads.length} historical leads inserted.`);

  console.log('[Seed] Database seeding completed successfully.');
  process.exit(0);
}

if (require.main === module) {
  seedData().catch(err => {
    console.error('[Seed Error]:', err);
    process.exit(1);
  });
}

module.exports = { initialConfigV3, seedData };
