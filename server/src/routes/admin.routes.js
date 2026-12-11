const { Router } = require('express');
const adminController = require('../controllers/admin.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/security');
const { loginSchema } = require('../validators/auth.validator');

const router = Router();

router.post(
  '/auth/login',
  authLimiter,
  validate({ body: loginSchema }),
  asyncHandler(adminController.login)
);

module.exports = router;
