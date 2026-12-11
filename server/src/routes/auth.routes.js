const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/security');
const { uploadSingle } = require('../middleware/upload');
const { signupSchema, loginSchema } = require('../validators/auth.validator');

const router = Router();

router.post(
  '/signup',
  authLimiter,
  uploadSingle('logo'),
  validate({ body: signupSchema }),
  asyncHandler(authController.signup)
);

router.post(
  '/login',
  authLimiter,
  validate({ body: loginSchema }),
  asyncHandler(authController.login)
);

router.post('/logout', authController.logout);

router.get('/me', requireAuth, authController.me);

module.exports = router;
