const AppError = require('./AppError');

const toMinutes = (timeStr) => {
  const [hours, minutes] = String(timeStr).split(':').map(Number);
  return hours * 60 + minutes;
};

const combineUtcDateAndTime = (dateValue, timeStr) => {
  const d = new Date(dateValue);
  const [hours, minutes] = String(timeStr).split(':').map(Number);
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hours, minutes, 0, 0)
  );
};

/**
 * Validate event start/end time and registration window consistency.
 * Returns an array of { field, message } issues.
 */
const collectScheduleIssues = ({
  date,
  startTime,
  endTime,
  registrationStart,
  registrationEnd,
}) => {
  const issues = [];

  if (startTime && endTime && toMinutes(endTime) <= toMinutes(startTime)) {
    issues.push({
      field: 'endTime',
      message: 'End time must be after start time',
    });
  }

  const regStart = registrationStart ? new Date(registrationStart) : null;
  const regEnd = registrationEnd ? new Date(registrationEnd) : null;

  if (regStart && regEnd && regEnd.getTime() <= regStart.getTime()) {
    issues.push({
      field: 'registrationEnd',
      message: 'Registration end must be after registration start',
    });
  }

  if (date && endTime) {
    const eventEnd = combineUtcDateAndTime(date, endTime);

    if (regStart && regStart.getTime() > eventEnd.getTime()) {
      issues.push({
        field: 'registrationStart',
        message: 'Registration start cannot be after the event ends',
      });
    }

    if (regEnd && regEnd.getTime() > eventEnd.getTime()) {
      issues.push({
        field: 'registrationEnd',
        message: 'Registration end cannot be after the event ends',
      });
    }
  }

  return issues;
};

const assertEventScheduleConsistency = (schedule) => {
  const issues = collectScheduleIssues(schedule);
  if (issues.length > 0) {
    throw new AppError(400, 'Validation failed', issues);
  }
};

module.exports = {
  collectScheduleIssues,
  assertEventScheduleConsistency,
};
