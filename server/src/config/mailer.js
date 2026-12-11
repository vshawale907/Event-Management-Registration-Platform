const nodemailer = require('nodemailer');
const env = require('./env');

let transporter;

const createTransporter = () => {
  if (!env.SMTP_HOST || env.isTest) {
    // Fallback to non-network JSON transport when SMTP is unconfigured or in test mode
    return nodemailer.createTransport({ jsonTransport: true });
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        }
      : undefined,
  });
};

const getTransporter = () => {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
};

const sendMail = async ({ to, subject, text, html }) => {
  return getTransporter().sendMail({
    from: env.SMTP_FROM,
    to,
    subject,
    text,
    html,
  });
};

module.exports = {
  getTransporter,
  sendMail,
};
