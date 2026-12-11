const { z } = require('zod');

const createTicketSchema = z.object({
  name: z
    .string({ required_error: 'Ticket category name is required' })
    .trim()
    .min(2, 'Ticket category name must be at least 2 characters')
    .max(100, 'Ticket category name cannot exceed 100 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description cannot exceed 500 characters')
    .optional()
    .default(''),
  quantity: z.coerce
    .number({
      required_error: 'Ticket quantity is required',
      invalid_type_error: 'Ticket quantity must be a number',
    })
    .int('Ticket quantity must be a whole number')
    .min(1, 'Ticket quantity must be at least 1'),
});

const updateTicketSchema = z
  .object({
    name: createTicketSchema.shape.name.optional(),
    description: z.string().trim().max(500).optional(),
    quantity: createTicketSchema.shape.quantity.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

module.exports = {
  createTicketSchema,
  updateTicketSchema,
};
