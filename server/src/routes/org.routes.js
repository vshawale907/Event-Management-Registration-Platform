const { Router } = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const dashboardController = require('../controllers/dashboard.controller');
const eventRoutes = require('./event.routes');

const router = Router();

router.use(requireAuth, requireRole('org', 'admin'));

router.get('/dashboard', asyncHandler(dashboardController.getDashboard));
router.use('/events', eventRoutes);

module.exports = router;
