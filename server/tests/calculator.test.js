const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { calculateEstimate } = require('../src/services/calculator');

// Mock Config v3 matching seed data
const mockConfigV3 = {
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
      label: 'Roof Pitch',
      type: 'select',
      required: true,
      active: true,
      order: 3,
      options: [
        { value: 'low', label: 'Low', multiplier: 1.0 },
        { value: 'medium', label: 'Medium', multiplier: 1.12 },
        { value: 'steep', label: 'Steep', multiplier: 1.30 }
      ]
    },
    {
      key: 'layers',
      label: 'Layers',
      type: 'select',
      required: true,
      active: true,
      order: 4,
      options: [
        { value: '0', label: 'None', tear_off_per_sqft: 0 },
        { value: '1', label: 'One layer', tear_off_per_sqft: 1.15 },
        { value: '2', label: 'Two or more layers', tear_off_per_sqft: 2.05 }
      ]
    },
    {
      key: 'stories',
      label: 'Stories',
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
  }
};

describe('Calculator Pricing Engine Tests', () => {
  test('Calculates estimate correctly for 2500 sq ft architectural shingle, medium pitch, 1 layer, 2 stories', () => {
    const answers = {
      roof_area: 2500,
      material: 'asphalt_arch',
      pitch: 'medium',
      layers: '1',
      stories: '2'
    };

    const result = calculateEstimate(mockConfigV3, answers);
    assert.equal(result.estimate_low, 20639);
    assert.equal(result.estimate_high, 26268);
    assert.equal(result.breakdown.roof_area, 2500);
    assert.equal(result.breakdown.material_rate, 5.90);
    assert.equal(result.breakdown.base_material_cost, 16225);
    assert.equal(result.breakdown.tear_off_cost, 2875);
    assert.equal(result.breakdown.pitch_multiplier, 1.12);
    assert.equal(result.breakdown.stories_multiplier, 1.08);
  });

  test('Calculates estimate for simple 1000 sq ft 3-tab shingle, low pitch, 0 layers, 1 story', () => {
    const answers = {
      roof_area: 1000,
      material: 'asphalt_3tab',
      pitch: 'low',
      layers: '0',
      stories: '1'
    };

    // Base material = 1000 * 4.25 * 1.10 = 4675
    // Tear off = 0
    // Subtotal = 4675 * 1 * 1 = 4675
    // Mid = 4675 + 350 = 5025
    // Low = Math.round(5025 * 0.88) = 4422
    // High = Math.round(5025 * 1.12) = 5628
    const result = calculateEstimate(mockConfigV3, answers);
    assert.equal(result.estimate_low, 4422);
    assert.equal(result.estimate_high, 5628);
  });

  test('Reflects dynamic material rate changes (e.g. $7.00 for asphalt_arch)', () => {
    const customConfig = JSON.parse(JSON.stringify(mockConfigV3));
    const archOpt = customConfig.questions.find(q => q.key === 'material').options.find(o => o.value === 'asphalt_arch');
    archOpt.rate_per_sqft = 7.00;

    const answers = {
      roof_area: 2500,
      material: 'asphalt_arch',
      pitch: 'medium',
      layers: '1',
      stories: '2'
    };

    // Base material = 2500 * 7.00 * 1.10 = 19250
    // Tear off = 2500 * 1.15 = 2875
    // Subtotal = (19250 + 2875) * 1.12 * 1.08 = 22125 * 1.2096 = 26762.4
    // Mid = 26762.4 + 350 = 27112.4
    // Low = Math.round(27112.4 * 0.88) = 23859
    // High = Math.round(27112.4 * 1.12) = 30366
    const result = calculateEstimate(customConfig, answers);
    assert.equal(result.estimate_low, 23859);
    assert.equal(result.estimate_high, 30366);
  });

  test('Throws descriptive error on invalid material choice', () => {
    const answers = {
      roof_area: 2500,
      material: 'invalid_material_key',
      pitch: 'medium',
      layers: '1',
      stories: '2'
    };

    assert.throws(() => {
      calculateEstimate(mockConfigV3, answers);
    }, /Invalid material selected/);
  });

  test('Throws descriptive error on negative or missing roof area', () => {
    assert.throws(() => {
      calculateEstimate(mockConfigV3, { roof_area: -500, material: 'asphalt_3tab' });
    }, /Roof area must be a positive number/);
  });
});
