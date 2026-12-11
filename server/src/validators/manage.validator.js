const { z } = require('zod');

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const parseToDate = (val) => {
  if (val instanceof Date) {
    return val;
  }
  const str = String(val || '').trim();
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) {
    return parsed;
  }
  if (DATE_ONLY_REGEX.test(str)) {
    parsed.setUTCHours(23, 59, 59, 999);
  }
  return parsed;
};

const participantFilterFields = {
  search: z.string().trim().max(100).optional(),
  ticket: z
    .string()
    .trim()
    .regex(OBJECT_ID_REGEX, 'Invalid ticket category ID')
    .optional(),
  from: z.coerce.date({ invalid_type_error: 'Invalid from date' }).optional(),
  to: z
    .preprocess(
      (val) => (val === undefined || val === '' ? undefined : parseToDate(val)),
      z.date({ invalid_type_error: 'Invalid to date' }).optional()
    ),
};

const validateDateOrder = (data, ctx) => {
  if (data.from && data.to && data.from.getTime() > data.to.getTime()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['to'],
      message: '"to" date must be greater than or equal to "from" date',
    });
  }
};

const listParticipantsQuerySchema = z
  .object({
    ...participantFilterFields,
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .superRefine(validateDateOrder);

const exportParticipantsQuerySchema = z
  .object(participantFilterFields)
  .superRefine(validateDateOrder);

const timelineQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).optional(),
});

module.exports = {
  listParticipantsQuerySchema,
  exportParticipantsQuerySchema,
  timelineQuerySchema,
};
