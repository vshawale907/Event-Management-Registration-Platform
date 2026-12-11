const { z } = require('zod');
const RegistrationForm = require('../models/RegistrationForm');

const FIELD_KEY_REGEX = /^[a-z][a-z0-9_]*$/;
const REQUIRED_OPTIONS_TYPES = new Set(['dropdown', 'radio']);
const ALLOWED_OPTIONS_TYPES = new Set(['dropdown', 'radio', 'checkbox']);
const TEXT_LENGTH_TYPES = new Set(['text', 'textarea', 'email', 'phone']);
const NUMERIC_RANGE_TYPES = new Set(['number']);

const fieldValidationSchema = z
  .object({
    minLength: z.coerce.number().int().min(0).optional(),
    maxLength: z.coerce.number().int().min(1).optional(),
    min: z.coerce.number().optional(),
    max: z.coerce.number().optional(),
  })
  .strict();

const formFieldSchema = z
  .object({
    key: z
      .string({ required_error: 'Field key is required' })
      .trim()
      .min(1, 'Field key is required')
      .max(50, 'Field key cannot exceed 50 characters')
      .regex(
        FIELD_KEY_REGEX,
        'Field key must start with a lowercase letter and contain only lowercase letters, numbers, and underscores'
      ),
    label: z
      .string({ required_error: 'Field label is required' })
      .trim()
      .min(1, 'Field label is required')
      .max(100, 'Field label cannot exceed 100 characters'),
    type: z.enum(RegistrationForm.FIELD_TYPES, {
      errorMap: () => ({
        message: `Field type must be one of: ${RegistrationForm.FIELD_TYPES.join(', ')}`,
      }),
    }),
    required: z.boolean().optional().default(false),
    options: z
      .array(z.string().trim().min(1, 'Option values cannot be empty'))
      .max(50, 'A field cannot have more than 50 options')
      .optional()
      .default([]),
    placeholder: z
      .string()
      .trim()
      .max(200, 'Placeholder cannot exceed 200 characters')
      .optional()
      .default(''),
    validation: fieldValidationSchema.optional().default({}),
    order: z.coerce.number().int().min(0, 'Order must be a non-negative integer').optional(),
  })
  .superRefine((field, ctx) => {
    const { type, options, validation } = field;

    if (REQUIRED_OPTIONS_TYPES.has(type) && options.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: `At least one option is required for ${type} fields`,
      });
    }

    if (!ALLOWED_OPTIONS_TYPES.has(type) && options.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: `Options are not supported for ${type} fields`,
      });
    }

    if (options.length > 1) {
      const seenOptions = new Set();
      for (const opt of options) {
        const normalized = opt.toLowerCase();
        if (seenOptions.has(normalized)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['options'],
            message: `Duplicate option "${opt}" in field "${field.key}"`,
          });
          break;
        }
        seenOptions.add(normalized);
      }
    }

    if (validation) {
      const hasLengthRules =
        validation.minLength !== undefined || validation.maxLength !== undefined;
      const hasNumericRules =
        validation.min !== undefined || validation.max !== undefined;

      if (hasLengthRules && !TEXT_LENGTH_TYPES.has(type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['validation'],
          message: `minLength/maxLength rules are not supported for ${type} fields`,
        });
      }

      if (hasNumericRules && !NUMERIC_RANGE_TYPES.has(type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['validation'],
          message: `min/max rules are only supported for number fields`,
        });
      }

      if (
        validation.minLength !== undefined &&
        validation.maxLength !== undefined &&
        validation.maxLength < validation.minLength
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['validation', 'maxLength'],
          message: 'maxLength must be greater than or equal to minLength',
        });
      }

      if (
        validation.min !== undefined &&
        validation.max !== undefined &&
        validation.max < validation.min
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['validation', 'max'],
          message: 'max must be greater than or equal to min',
        });
      }
    }
  });

const updateFormSchema = z
  .object({
    fields: z
      .array(formFieldSchema, { required_error: 'Form fields array is required' })
      .min(1, 'Form must contain at least one field')
      .max(50, 'Form cannot exceed 50 fields'),
  })
  .superRefine((data, ctx) => {
    const seenKeys = new Set();
    const seenOrders = new Set();

    data.fields.forEach((field, idx) => {
      if (seenKeys.has(field.key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fields', idx, 'key'],
          message: `Duplicate field key "${field.key}"`,
        });
      } else {
        seenKeys.add(field.key);
      }

      if (field.order !== undefined) {
        if (seenOrders.has(field.order)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['fields', idx, 'order'],
            message: `Duplicate field order: ${field.order}`,
          });
        } else {
          seenOrders.add(field.order);
        }
      }
    });
  })
  .transform((data) => {
    const usedOrders = new Set(
      data.fields.map((f) => f.order).filter((o) => o !== undefined)
    );
    let nextOrder = 1;

    const normalized = data.fields.map((field) => {
      if (field.order !== undefined) {
        return field;
      }
      while (usedOrders.has(nextOrder)) {
        nextOrder += 1;
      }
      usedOrders.add(nextOrder);
      return { ...field, order: nextOrder };
    });

    normalized.sort((a, b) => a.order - b.order);
    return { fields: normalized };
  });

module.exports = {
  formFieldSchema,
  updateFormSchema,
};
