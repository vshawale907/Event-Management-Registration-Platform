const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const RegistrationForm = require('../models/RegistrationForm');
const LandingPage = require('../models/LandingPage');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');
const { assertEventScheduleConsistency } = require('../utils/eventSchedule');
const { toPublicUploadPath, removeUploadedFile } = require('../middleware/upload');
const { getTotalAllocatedQuantity } = require('./ticket.service');
const { seedDefaultForm } = require('./form.service');
const { generateUniqueEventSlug } = require('../utils/slug');

const MAX_GALLERY_IMAGES = 10;

const createEvent = async (orgId, payload) => {
  assertEventScheduleConsistency(payload);

  const event = await Event.create({
    ...payload,
    org: orgId,
    status: 'draft',
  });

  await seedDefaultForm(event._id);

  return event;
};

const listOrgEvents = async (orgId, { status, search, page = 1, limit = 20 }) => {
  const filter = { org: orgId };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { category: pattern }, { venue: pattern }];
  }

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Event.countDocuments(filter),
  ]);

  return {
    events,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const updateEvent = async (event, payload) => {
  if (payload.maxRegistrations !== undefined && payload.maxRegistrations !== null) {
    if (payload.maxRegistrations < event.registrationsCount) {
      throw new AppError(
        400,
        `Max registrations (${payload.maxRegistrations}) cannot be less than current registrations (${event.registrationsCount})`
      );
    }

    const totalAllocated = await getTotalAllocatedQuantity(event._id);
    if (payload.maxRegistrations < totalAllocated) {
      throw new AppError(
        400,
        `Max registrations (${payload.maxRegistrations}) cannot be less than total allocated ticket quantities (${totalAllocated})`
      );
    }
  }

  if (payload.organizer) {
    event.organizer = {
      ...(event.organizer ? event.organizer.toObject() : {}),
      ...payload.organizer,
    };
  }

  if (payload.contact) {
    event.contact = {
      ...(event.contact ? event.contact.toObject() : {}),
      ...payload.contact,
    };
  }

  const updatableFields = [
    'name',
    'description',
    'category',
    'date',
    'startTime',
    'endTime',
    'venue',
    'mode',
    'videoUrl',
    'registrationStart',
    'registrationEnd',
    'maxRegistrations',
  ];

  for (const field of updatableFields) {
    if (payload[field] !== undefined) {
      event[field] = payload[field];
    }
  }

  assertEventScheduleConsistency({
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    registrationStart: event.registrationStart,
    registrationEnd: event.registrationEnd,
  });

  await event.save();
  return event;
};

const uploadEventMedia = async (event, files = {}) => {
  const bannerFile = files.banner?.[0];
  const logoFile = files.logo?.[0];
  const galleryFiles = files.images || [];

  if (!bannerFile && !logoFile && galleryFiles.length === 0) {
    throw new AppError(
      400,
      'Please upload at least one image (banner, logo, or images)'
    );
  }

  if (event.images.length + galleryFiles.length > MAX_GALLERY_IMAGES) {
    throw new AppError(
      400,
      `Maximum ${MAX_GALLERY_IMAGES} gallery images are allowed per event`
    );
  }

  const oldFilesToRemove = [];

  if (bannerFile) {
    if (event.banner) {
      oldFilesToRemove.push(event.banner);
    }
    event.banner = toPublicUploadPath(bannerFile);
  }

  if (logoFile) {
    if (event.logo) {
      oldFilesToRemove.push(event.logo);
    }
    event.logo = toPublicUploadPath(logoFile);
  }

  if (galleryFiles.length > 0) {
    event.images.push(...galleryFiles.map(toPublicUploadPath));
  }

  await event.save();

  for (const oldPath of oldFilesToRemove) {
    removeUploadedFile(oldPath);
  }

  return event;
};

const deleteEvent = async (event) => {
  const landingPage = await LandingPage.findOne({ event: event._id }).select('hero.bannerImage');

  const filesToDelete = [
    event.banner,
    event.logo,
    ...(event.images || []),
    landingPage?.hero?.bannerImage,
  ].filter(Boolean);

  await Promise.all([
    TicketCategory.deleteMany({ event: event._id }),
    RegistrationForm.deleteOne({ event: event._id }),
    LandingPage.deleteOne({ event: event._id }),
    Registration.deleteMany({ event: event._id }),
    Event.deleteOne({ _id: event._id }),
  ]);

  for (const filePath of filesToDelete) {
    removeUploadedFile(filePath);
  }
};

const updateEventStatus = async (event, action) => {
  switch (action) {
    case 'publish': {
      if (event.isTakenDown) {
        throw new AppError(
          403,
          'Event has been taken down by an administrator and cannot be published'
        );
      }
      if (event.status === 'cancelled') {
        throw new AppError(400, 'Cancelled events cannot be published');
      }
      const hasTicket = await TicketCategory.exists({ event: event._id });
      if (!hasTicket) {
        throw new AppError(
          400,
          'Add at least one ticket category before publishing the event'
        );
      }
      if (!event.slug) {
        event.slug = await generateUniqueEventSlug(event.name, event._id);
      }
      event.status = 'published';
      break;
    }
    case 'unpublish': {
      if (event.status === 'cancelled') {
        throw new AppError(400, 'Cancelled events cannot be unpublished');
      }
      if (event.status === 'draft') {
        throw new AppError(400, 'Event is already in draft status');
      }
      event.status = 'draft';
      break;
    }
    case 'close': {
      if (event.status !== 'published') {
        throw new AppError(400, 'Only published events can be closed');
      }
      event.status = 'closed';
      break;
    }
    case 'cancel': {
      if (event.status === 'cancelled') {
        throw new AppError(400, 'Event is already cancelled');
      }
      event.status = 'cancelled';
      break;
    }
    default:
      throw new AppError(400, 'Unsupported status action');
  }

  await event.save();
  return event;
};

module.exports = {
  createEvent,
  listOrgEvents,
  updateEvent,
  uploadEventMedia,
  deleteEvent,
  updateEventStatus,
};
