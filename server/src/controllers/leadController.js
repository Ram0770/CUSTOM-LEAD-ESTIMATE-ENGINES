const Lead = require('../models/Lead');

/**
 * Retrieve all leads for owner panel.
 * GET /api/admin/leads
 */
async function getLeads(req, res) {
  try {
    const leads = await Lead.find({}).sort({ captured_at: -1 }).lean();

    return res.json({
      success: true,
      count: leads.length,
      data: leads
    });
  } catch (err) {
    console.error('[LeadController Error]:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve leads.'
    });
  }
}

module.exports = {
  getLeads
};
