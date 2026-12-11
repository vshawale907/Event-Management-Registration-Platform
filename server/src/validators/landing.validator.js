const { z } = require('zod');
const LandingPage = require('../models/LandingPage');

const COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$/;

const optionalAssetUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/uploads/') ||
      /^https?:\/\/.+/i.test(val),
    {
      message: 'Image must be an /uploads/ path or a valid http(s) URL',
    }
  )
  .optional()
  .default('');

const optionalHttpUrlSchema = z
  .union([z.string().trim().url('Invalid URL format'), z.literal('')])
  .optional()
  .default('');

const aboutDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('About'),
  content: z
    .string({ required_error: 'About section content is required' })
    .trim()
    .min(1, 'About section content cannot be empty')
    .max(10000),
  image: optionalAssetUrlSchema,
});

const scheduleDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('Schedule'),
  items: z
    .array(
      z.object({
        time: z.string().trim().min(1, 'Schedule item time is required').max(100),
        title: z.string().trim().min(1, 'Schedule item title is required').max(200),
        description: z.string().trim().max(1000).optional().default(''),
        speaker: z.string().trim().max(150).optional().default(''),
      })
    )
    .default([]),
});

const speakersDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('Speakers'),
  items: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Speaker name is required').max(150),
        role: z.string().trim().max(150).optional().default(''),
        company: z.string().trim().max(150).optional().default(''),
        bio: z.string().trim().max(1500).optional().default(''),
        avatar: optionalAssetUrlSchema,
      })
    )
    .default([]),
});

const sponsorsDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('Sponsors'),
  items: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Sponsor name is required').max(150),
        tier: z.string().trim().max(80).optional().default(''),
        logo: optionalAssetUrlSchema,
        website: optionalHttpUrlSchema,
      })
    )
    .default([]),
});

const venueDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('Venue'),
  name: z.string().trim().max(200).optional().default(''),
  address: z.string().trim().max(500).optional().default(''),
  mapUrl: optionalHttpUrlSchema,
  instructions: z.string().trim().max(2000).optional().default(''),
});

const faqsDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('FAQs'),
  items: z
    .array(
      z.object({
        question: z.string().trim().min(1, 'FAQ question is required').max(500),
        answer: z.string().trim().min(1, 'FAQ answer is required').max(3000),
      })
    )
    .default([]),
});

const contactDataSchema = z.object({
  title: z.string().trim().max(150).optional().default('Contact'),
  email: z
    .union([z.string().trim().email('Invalid contact email').toLowerCase(), z.literal('')])
    .optional()
    .default(''),
  phone: z.string().trim().max(30).optional().default(''),
  website: optionalHttpUrlSchema,
  socialLinks: z.record(z.string().trim(), optionalHttpUrlSchema).optional().default({}),
});

const SECTION_DATA_SCHEMAS = {
  about: aboutDataSchema,
  schedule: scheduleDataSchema,
  speakers: speakersDataSchema,
  sponsors: sponsorsDataSchema,
  venue: venueDataSchema,
  faqs: faqsDataSchema,
  contact: contactDataSchema,
};

const themeSchema = z.object({
  primaryColor: z
    .string()
    .trim()
    .regex(COLOR_REGEX, 'primaryColor must be a valid hex color (e.g. #2563eb)')
    .optional(),
  fontFamily: z.string().trim().min(1).max(100).optional(),
  background: z
    .string()
    .trim()
    .regex(COLOR_REGEX, 'background must be a valid hex color (e.g. #ffffff)')
    .optional(),
});

const heroSchema = z.object({
  heading: z.string().trim().max(200).optional(),
  subheading: z.string().trim().max(500).optional(),
  bannerImage: z
    .string()
    .trim()
    .refine(
      (val) =>
        val === '' ||
        val.startsWith('/uploads/') ||
        /^https?:\/\/.+/i.test(val),
      {
        message: 'bannerImage must be an /uploads/ path or a valid http(s) URL',
      }
    )
    .optional(),
});

const sectionSchema = z
  .object({
    id: z
      .string({ required_error: 'Section id is required' })
      .trim()
      .min(1, 'Section id is required')
      .max(80),
    type: z.enum(LandingPage.SECTION_TYPES, {
      errorMap: () => ({
        message: `Section type must be one of: ${LandingPage.SECTION_TYPES.join(', ')}`,
      }),
    }),
    enabled: z.boolean().optional().default(true),
    order: z.coerce.number().int().min(0, 'Section order must be >= 0').optional(),
    data: z.record(z.any()).optional().default({}),
  })
  .superRefine((section, ctx) => {
    const dataSchema = SECTION_DATA_SCHEMAS[section.type];
    const parsed = dataSchema.safeParse(section.data || {});
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['data', ...issue.path],
          message: issue.message,
        });
      }
    }
  })
  .transform((section) => {
    const dataSchema = SECTION_DATA_SCHEMAS[section.type];
    return {
      ...section,
      data: dataSchema.parse(section.data || {}),
    };
  });

const updateLandingSchema = z
  .object({
    template: z.string().trim().min(1).max(60).optional(),
    theme: themeSchema.optional(),
    hero: heroSchema.optional(),
    highlights: z.array(z.string().trim().min(1).max(250)).max(20).optional(),
    sections: z.array(sectionSchema).max(30).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one landing page field must be provided for update',
  })
  .superRefine((data, ctx) => {
    if (!data.sections) {
      return;
    }

    const seenIds = new Set();
    const seenOrders = new Set();

    data.sections.forEach((section, idx) => {
      if (seenIds.has(section.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sections', idx, 'id'],
          message: `Duplicate section id "${section.id}"`,
        });
      } else {
        seenIds.add(section.id);
      }

      if (section.order !== undefined) {
        if (seenOrders.has(section.order)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['sections', idx, 'order'],
            message: `Duplicate section order: ${section.order}`,
          });
        } else {
          seenOrders.add(section.order);
        }
      }
    });
  })
  .transform((data) => {
    if (!data.sections) {
      return data;
    }

    const usedOrders = new Set(
      data.sections.map((s) => s.order).filter((o) => o !== undefined)
    );
    let nextOrder = 1;

    const normalizedSections = data.sections.map((section) => {
      if (section.order !== undefined) {
        return section;
      }
      while (usedOrders.has(nextOrder)) {
        nextOrder += 1;
      }
      usedOrders.add(nextOrder);
      return { ...section, order: nextOrder };
    });

    normalizedSections.sort((a, b) => a.order - b.order);
    return { ...data, sections: normalizedSections };
  });

module.exports = {
  SECTION_DATA_SCHEMAS,
  sectionSchema,
  updateLandingSchema,
};
