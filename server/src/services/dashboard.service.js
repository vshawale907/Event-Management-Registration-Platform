const Event = require('../models/Event');

const SUMMARY_FIELDS =
  'name slug category date startTime endTime venue mode status registrationsCount maxRegistrations isTakenDown banner logo';

const getOrgDashboard = async (orgId) => {
  const [aggregation, activeEventsList] = await Promise.all([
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
  ]);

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
  };
};

module.exports = {
  getOrgDashboard,
};
