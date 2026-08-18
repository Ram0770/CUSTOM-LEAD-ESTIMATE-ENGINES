const Config = require('../models/Config');
const Lead = require('../models/Lead');
const { calculateEstimate } = require('../services/calculator');
const { validateLeadSubmission } = require('../services/validator');
const { initialConfigV3 } = require('../seed');

/**
 * Handle estimate calculation and lead generation.
 * POST /api/estimate
 */
async function createEstimate(req, res) {
  try {
    // 1. Fetch current active configuration from DB
    let activeConfig = await Config.findOne({ is_active: true }).sort({ config_version: -1 });
    if (!activeConfig) {
      activeConfig = await Config.create(initialConfigV3);
    }

    // 2. Validate input and answers against active configuration
    const validation = validateLeadSubmission(req.body, activeConfig);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid submission data.',
        errors: validation.errors
      });
    }

    const { name, phone, email, answers } = req.body;

    // 3. Perform server-side calculation
    const result = calculateEstimate(activeConfig, answers);

    // 4. Save Lead record with active config version
    const newLead = await Lead.create({
      config_version: activeConfig.config_version,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      answers,
      estimate_low: result.estimate_low,
      estimate_high: result.estimate_high
    });

    console.log(`[EstimateController] New Lead created: ${newLead._id} (Config v${activeConfig.config_version}) - Range: $${result.estimate_low} - $${result.estimate_high}`);

    // 5. Return estimate result
    return res.status(201).json({
      success: true,
      data: {
        lead_id: newLead._id,
        config_version: activeConfig.config_version,
        estimate_low: result.estimate_low,
        estimate_high: result.estimate_high,
        currency: activeConfig.business ? activeConfig.business.currency : 'USD',
        business_name: activeConfig.business ? activeConfig.business.name : 'Northline Roofing & Exteriors',
        breakdown: result.breakdown
      }
    });
  } catch (err) {
    console.error('[EstimateController Error]:', err);
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to calculate estimate.'
    });
  }
}

module.exports = {
  createEstimate
};
