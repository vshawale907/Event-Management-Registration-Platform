const { Router } = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const eventRoutes = require('./event.routes');

const router = Router();

router.use(requireAuth, requireRole('org', 'admin'));
router.use('/events', eventRoutes);

module.exports = router;
