const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatEventDate = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

const buildRegistrationConfirmationEmail = ({
  registration,
  event,
  ticketCategory,
  organization,
}) => {
  const participantName = registration.participant?.name || 'Attendee';
  const registrationId = registration.registrationId;
  const eventName = event.name;
  const orgName = organization?.name || event.organizer?.name || 'Event Organizer';
  const eventDate = formatEventDate(event.date);
  const timeRange = `${event.startTime} - ${event.endTime}`;
  const ticketName = ticketCategory?.name || 'General';
  const venue = event.venue;

  const subject = `Registration Confirmed: ${eventName} (${registrationId})`;

  const text = [
    `Hi ${participantName},`,
    '',
    `Your registration for ${eventName} is confirmed!`,
    '',
    `Registration ID: ${registrationId}`,
    `Ticket Category: ${ticketName} (Free)`,
    `Organizer: ${orgName}`,
    `Date: ${eventDate}`,
    `Time: ${timeRange}`,
    `Venue (${event.mode}): ${venue}`,
    '',
    'Please keep your Registration ID handy for check-in.',
    '',
    `Thanks,`,
    orgName,
  ].join('\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
    <tr>
      <td style="padding:24px;background:#2563eb;color:#ffffff;">
        <h1 style="margin:0;font-size:20px;">Registration Confirmed</h1>
        <p style="margin:6px 0 0;font-size:14px;opacity:0.9;">${escapeHtml(eventName)}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <p style="margin:0 0 16px;font-size:15px;">Hi ${escapeHtml(participantName)},</p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.5;">
          Thank you for registering! Your spot for <strong>${escapeHtml(eventName)}</strong> is confirmed.
        </p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background:#f1f5f9;border-radius:6px;font-size:14px;">
          <tr>
            <td style="color:#475569;width:150px;"><strong>Registration ID</strong></td>
            <td style="color:#0f172a;font-family:monospace;font-size:15px;"><strong>${escapeHtml(registrationId)}</strong></td>
          </tr>
          <tr>
            <td style="color:#475569;"><strong>Ticket</strong></td>
            <td>${escapeHtml(ticketName)} (Free)</td>
          </tr>
          <tr>
            <td style="color:#475569;"><strong>Date</strong></td>
            <td>${escapeHtml(eventDate)}</td>
          </tr>
          <tr>
            <td style="color:#475569;"><strong>Time</strong></td>
            <td>${escapeHtml(timeRange)}</td>
          </tr>
          <tr>
            <td style="color:#475569;"><strong>Venue</strong></td>
            <td>${escapeHtml(venue)} (${escapeHtml(event.mode)})</td>
          </tr>
          <tr>
            <td style="color:#475569;"><strong>Organizer</strong></td>
            <td>${escapeHtml(orgName)}</td>
          </tr>
        </table>
        <p style="margin:20px 0 0;font-size:13px;color:#64748b;">
          Please keep your Registration ID handy for check-in.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return { subject, text, html };
};

module.exports = {
  escapeHtml,
  buildRegistrationConfirmationEmail,
};
