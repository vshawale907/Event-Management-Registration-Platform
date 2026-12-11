const { Router } = require('express');
const publicController = require('../controllers/public.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = Router();

router.get('/events/:slug', asyncHandler(publicController.getEventBySlug));

module.exports = router;
