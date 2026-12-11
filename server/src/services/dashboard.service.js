const Event = require('../models/Event');
const Registration = require('../models/Registration');

const SUMMARY_FIELDS =
  'name slug category date startTime endTime venue mode status registrationsCount maxRegistrations isTakenDown banner logo';

const getStartOfTodayUtc = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

const getOrgDashboard = async (orgId) => {
  const startOfToday = getStartOfTodayUtc();

  const [aggregation, activeEventsList, upcomingEvents, pastEvents, orgEventIds] =
    await Promise.all([
      Event.aggregate([
        { $match: { org: orgId } },
        {
          $group: {
            _id: null,
            totalEvents: { $sum: 1 },
            draftEvents: {
              $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] },
            },
            publishedEvents: {
              $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] },
            },
            closedEvents: {
              $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] },
            },
            cancelledEvents: {
              $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
            },
            activeEvents: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$status', 'published'] },
                      { $eq: ['$isTakenDown', false] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            totalRegistrations: { $sum: { $ifNull: ['$registrationsCount', 0] } },
          },
        },
      ]),
      Event.find({
        org: orgId,
        status: 'published',
        isTakenDown: false,
      })
        .select(SUMMARY_FIELDS)
        .sort({ date: 1 })
        .limit(10),
      Event.find({
        org: orgId,
        date: { $gte: startOfToday },
        status: { $ne: 'cancelled' },
      })
        .select(SUMMARY_FIELDS)
        .sort({ date: 1 })
        .limit(5),
      Event.find({
        org: orgId,
        date: { $lt: startOfToday },
      })
        .select(SUMMARY_FIELDS)
        .sort({ date: -1 })
        .limit(5),
      Event.find({ org: orgId }).distinct('_id'),
    ]);

  const recentRegistrations =
    orgEventIds.length > 0
      ? await Registration.find({ event: { $in: orgEventIds } })
          .sort({ createdAt: -1 })
          .limit(10)
          .populate('event', 'name slug date')
          .populate('ticketCategory', 'name')
      : [];

  const stats = aggregation[0] || {
    totalEvents: 0,
    draftEvents: 0,
    publishedEvents: 0,
    closedEvents: 0,
    cancelledEvents: 0,
    activeEvents: 0,
    totalRegistrations: 0,
  };

  return {
    totals: {
      totalEvents: stats.totalEvents,
      activeEvents: stats.activeEvents,
      draftEvents: stats.draftEvents,
      publishedEvents: stats.publishedEvents,
      closedEvents: stats.closedEvents,
      cancelledEvents: stats.cancelledEvents,
      totalRegistrations: stats.totalRegistrations,
    },
    activeEvents: activeEventsList,
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  };
};

module.exports = {
  getOrgDashboard,
};
