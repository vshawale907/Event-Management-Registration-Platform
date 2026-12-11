const { Router } = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { uploadFields } = require('../middleware/upload');
const dashboardController = require('../controllers/dashboard.controller');
const landingController = require('../controllers/landing.controller');
const eventRoutes = require('./event.routes');

const router = Router();

router.use(requireAuth, requireRole('org', 'admin'));

router.get('/dashboard', asyncHandler(dashboardController.getDashboard));
router.post(
  '/uploads',
  uploadFields([
    { name: 'file', maxCount: 1 },
    { name: 'image', maxCount: 1 },
  ]),
  landingController.uploadAsset
);
router.use('/events', eventRoutes);

module.exports = router;
