const { Router } = require('express');
const adminController = require('../controllers/admin.controller');
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth, requireRole } = require('../middleware/auth');
const { authLimiter } = require('../middleware/security');
const { loginSchema } = require('../validators/auth.validator');
const {
  listOrgsQuerySchema,
  setOrgActiveSchema,
  listAdminEventsQuerySchema,
  setEventTakedownSchema,
} = require('../validators/admin.validator');

const router = Router();

router.post(
  '/auth/login',
  authLimiter,
  validate({ body: loginSchema }),
  asyncHandler(adminController.login)
);

router.use(requireAuth, requireRole('admin'));

router.get('/stats', asyncHandler(adminController.getPlatformStats));

router.get(
  '/orgs',
  validate({ query: listOrgsQuerySchema }),
  asyncHandler(adminController.listOrgs)
);

router.patch(
  '/orgs/:id/active',
  validate({ body: setOrgActiveSchema }),
  asyncHandler(adminController.toggleOrgActive)
);

router.get(
  '/events',
  validate({ query: listAdminEventsQuerySchema }),
  asyncHandler(adminController.listEvents)
);

router.patch(
  '/events/:id/takedown',
  validate({ body: setEventTakedownSchema }),
  asyncHandler(adminController.toggleEventTakedown)
);

module.exports = router;
