const { z } = require('zod');
const { collectScheduleIssues } = require('../utils/eventSchedule');

const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const optionalDateSchema = z.preprocess(
  (val) => (val === '' ? null : val),
  z.union([z.null(), z.coerce.date({ invalid_type_error: 'Invalid date format' })]).optional()
);

const optionalEmailSchema = z
  .union([z.string().trim().email('Invalid email address').toLowerCase(), z.literal('')])
  .optional()
  .default('');

const optionalPhoneSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || /^[+\d\s()-]{7,20}$/.test(val), {
    message: 'Invalid phone number format',
  })
  .optional()
  .default('');

const optionalUrlSchema = z
  .union([z.string().trim().url('Invalid URL format'), z.literal('')])
  .optional()
  .default('');

const organizerInputSchema = z
  .object({
    name: z.string().trim().max(150).optional().default(''),
    email: optionalEmailSchema,
    phone: optionalPhoneSchema,
  })
  .optional();

const contactInputSchema = z
  .object({
    email: optionalEmailSchema,
    phone: optionalPhoneSchema,
  })
  .optional();

const baseEventFields = {
  name: z
    .string({ required_error: 'Event name is required' })
    .trim()
    .min(2, 'Event name must be at least 2 characters')
    .max(200, 'Event name cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .max(10000, 'Description cannot exceed 10000 characters')
    .optional()
    .default(''),
  category: z
    .string({ required_error: 'Event category is required' })
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(100, 'Category cannot exceed 100 characters'),
  date: z.coerce.date({
    required_error: 'Event date is required',
    invalid_type_error: 'Invalid event date',
  }),
  startTime: z
    .string({ required_error: 'Start time is required' })
    .trim()
    .regex(TIME_24H_REGEX, 'Start time must be in HH:MM (24-hour) format'),
  endTime: z
    .string({ required_error: 'End time is required' })
    .trim()
    .regex(TIME_24H_REGEX, 'End time must be in HH:MM (24-hour) format'),
  venue: z
    .string({ required_error: 'Venue is required' })
    .trim()
    .min(2, 'Venue must be at least 2 characters')
    .max(300, 'Venue cannot exceed 300 characters'),
  mode: z.enum(['online', 'offline']).optional().default('offline'),
  organizer: organizerInputSchema,
  contact: contactInputSchema,
  videoUrl: optionalUrlSchema,
  registrationStart: optionalDateSchema.default(null),
  registrationEnd: optionalDateSchema.default(null),
  maxRegistrations: z
    .union([
      z.null(),
      z.coerce.number().int().min(1, 'Max registrations must be at least 1'),
    ])
    .optional()
    .default(null),
};

const applyScheduleIssues = (data, ctx) => {
  const issues = collectScheduleIssues(data);
  for (const issue of issues) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [issue.field],
      message: issue.message,
    });
  }
};

const createEventSchema = z.object(baseEventFields).superRefine(applyScheduleIssues);

const updateEventSchema = z
  .object({
    name: baseEventFields.name.optional(),
    description: z.string().trim().max(10000).optional(),
    category: baseEventFields.category.optional(),
    date: baseEventFields.date.optional(),
    startTime: baseEventFields.startTime.optional(),
    endTime: baseEventFields.endTime.optional(),
    venue: baseEventFields.venue.optional(),
    mode: z.enum(['online', 'offline']).optional(),
    organizer: z
      .object({
        name: z.string().trim().max(150).optional(),
        email: z
          .union([z.string().trim().email('Invalid email address').toLowerCase(), z.literal('')])
          .optional(),
        phone: z
          .string()
          .trim()
          .refine((val) => val === '' || /^[+\d\s()-]{7,20}$/.test(val), {
            message: 'Invalid phone number format',
          })
          .optional(),
      })
      .optional(),
    contact: z
      .object({
        email: z
          .union([z.string().trim().email('Invalid email address').toLowerCase(), z.literal('')])
          .optional(),
        phone: z
          .string()
          .trim()
          .refine((val) => val === '' || /^[+\d\s()-]{7,20}$/.test(val), {
            message: 'Invalid phone number format',
          })
          .optional(),
      })
      .optional(),
    videoUrl: z
      .union([z.string().trim().url('Invalid URL format'), z.literal('')])
      .optional(),
    registrationStart: optionalDateSchema,
    registrationEnd: optionalDateSchema,
    maxRegistrations: z
      .union([
        z.null(),
        z.coerce.number().int().min(1, 'Max registrations must be at least 1'),
      ])
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })
  .superRefine(applyScheduleIssues);

const listEventsQuerySchema = z.object({
  status: z.enum(['draft', 'published', 'closed', 'cancelled']).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

const eventStatusActionSchema = z.object({
  action: z.enum(['publish', 'unpublish', 'close', 'cancel'], {
    errorMap: () => ({
      message: 'Action must be one of: publish, unpublish, close, cancel',
    }),
  }),
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  listEventsQuerySchema,
  eventStatusActionSchema,
};
