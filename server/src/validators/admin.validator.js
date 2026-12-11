const { z } = require('zod');

const optionalBooleanQuery = z
  .enum(['true', 'false'])
  .optional()
  .transform((val) => (val === undefined ? undefined : val === 'true'));

const listOrgsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  isActive: optionalBooleanQuery,
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const setOrgActiveSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive boolean is required' }),
});

const listAdminEventsQuerySchema = z.object({
  status: z.enum(['draft', 'published', 'closed', 'cancelled']).optional(),
  isTakenDown: optionalBooleanQuery,
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const setEventTakedownSchema = z.object({
  isTakenDown: z.boolean({ required_error: 'isTakenDown boolean is required' }),
});

module.exports = {
  listOrgsQuerySchema,
  setOrgActiveSchema,
  listAdminEventsQuerySchema,
  setEventTakedownSchema,
};
