const env = require('../config/env');
const { sendMail } = require('../config/mailer');
const { buildRegistrationConfirmationEmail } = require('../utils/emailTemplates');

const sendRegistrationConfirmation = async ({
  registration,
  event,
  ticketCategory,
  organization,
}) => {
  try {
    const to = registration?.participant?.email;
    if (!to) {
      return;
    }

    const { subject, text, html } = buildRegistrationConfirmationEmail({
      registration,
      event,
      ticketCategory,
      organization,
    });

    await sendMail({ to, subject, text, html });
  } catch (err) {
    if (!env.isTest) {
      console.error(
        `[Email] Failed to send confirmation for ${registration?.registrationId}:`,
        err.message
      );
    }
  }
};

module.exports = {
  sendRegistrationConfirmation,
};
