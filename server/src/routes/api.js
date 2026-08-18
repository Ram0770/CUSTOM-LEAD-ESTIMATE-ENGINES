const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const configController = require('../controllers/configController');
const estimateController = require('../controllers/estimateController');
const leadController = require('../controllers/leadController');
const authMiddleware = require('../middleware/authMiddleware');

// Public Endpoints
router.get('/config', configController.getPublicConfig);
router.post('/estimate', estimateController.createEstimate);
router.post('/auth/login', authController.login);
router.post('/auth/logout', authController.logout);

// Protected Owner Admin Endpoints
router.get('/admin/config', authMiddleware, configController.getAdminConfig);
router.put('/admin/config', authMiddleware, configController.updateConfig);
router.get('/admin/leads', authMiddleware, leadController.getLeads);

module.exports = router;
