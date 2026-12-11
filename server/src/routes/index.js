const { Router } = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const orgRoutes = require('./org.routes');
const publicRoutes = require('./public.routes');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/org', orgRoutes);
router.use('/public', publicRoutes);

module.exports = router;
