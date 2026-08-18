const Config = require('../models/Config');
const { initialConfigV3 } = require('../seed');

/**
 * Get active configuration for the public estimator.
 * GET /api/config
 */
async function getPublicConfig(req, res) {
  try {
    let activeConfig = await Config.findOne({ is_active: true }).sort({ config_version: -1 }).lean();

    // If database is empty, seed on-the-fly
    if (!activeConfig) {
      console.log('[ConfigController] No active config found. Creating default seed config v3...');
      activeConfig = await Config.create(initialConfigV3);
      activeConfig = activeConfig.toObject();
    }

    // Filter active questions & sort by order
    const publicQuestions = (activeConfig.questions || [])
      .filter(q => q.active !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map(q => ({
        key: q.key,
        label: q.label,
        type: q.type,
        unit: q.unit,
        required: q.required,
        min: q.min,
        max: q.max,
        order: q.order,
        options: (q.options || []).map(opt => ({
          value: opt.value,
          label: opt.label
        }))
      }));

    return res.json({
      success: true,
      data: {
        config_version: activeConfig.config_version,
        business: activeConfig.business,
        questions: publicQuestions
      }
    });
  } catch (err) {
    console.error('[ConfigController getPublicConfig Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve estimator configuration.'
    });
  }
}

/**
 * Get full active configuration for Owner Admin Panel.
 * GET /api/admin/config
 */
async function getAdminConfig(req, res) {
  try {
    let activeConfig = await Config.findOne({ is_active: true }).sort({ config_version: -1 });

    if (!activeConfig) {
      activeConfig = await Config.create(initialConfigV3);
    }

    return res.json({
      success: true,
      data: activeConfig
    });
  } catch (err) {
    console.error('[ConfigController getAdminConfig Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve owner configuration.'
    });
  }
}

/**
 * Update configuration from Owner Admin Panel.
 * PUT /api/admin/config
 * Increments config_version and sets as current active config.
 */
async function updateConfig(req, res) {
  try {
    const payload = req.body;

    if (!payload || !Array.isArray(payload.questions)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid configuration payload. Questions array is required.'
      });
    }

    // Find current latest version
    const latestConfig = await Config.findOne({}).sort({ config_version: -1 });
    const currentVersion = latestConfig ? latestConfig.config_version : 0;
    const nextVersion = currentVersion + 1;

    // Deactivate previous configs
    await Config.updateMany({}, { is_active: false });

    // Construct new Config document
    const newConfigData = {
      config_version: nextVersion,
      business: payload.business || (latestConfig ? latestConfig.business : { name: 'Northline Roofing & Exteriors', region: 'Hyderabad, Telangana', currency: 'USD' }),
      questions: payload.questions,
      modifiers: payload.modifiers || (latestConfig ? latestConfig.modifiers : { waste_factor: 0.10, permit_flat_fee: 350, range_spread_pct: 12 }),
      is_active: true
    };

    const updatedConfig = await Config.create(newConfigData);

    console.log(`[ConfigController] Configuration updated to Version ${nextVersion}`);

    return res.json({
      success: true,
      message: `Configuration saved successfully as Version ${nextVersion}.`,
      data: updatedConfig
    });
  } catch (err) {
    console.error('[ConfigController updateConfig Error]:', err);
    return res.status(500).json({
      success: false,
      message: `Failed to save configuration updates: ${err.message}`
    });
  }
}

module.exports = {
  getPublicConfig,
  getAdminConfig,
  updateConfig
};
