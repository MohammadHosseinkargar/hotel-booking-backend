const nodemailer = require("nodemailer");
const logger = require("../utils/logger");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

exports.sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || "no-reply@hotels.com",
      to, subject, html, text,
    });
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (e) { logger.error("Email failed: " + e.message); }
};

exports.templates = {
  welcome: (name) => ({ subject: "Welcome!", html: `<h1>Welcome ${name}</h1><p>Enjoy your stay.</p>` }),
  bookingConfirmation: (name, res) => ({
    subject: "Booking Confirmed",
    html: `<h1>Hi ${name}</h1><p>Your booking #${res._id} is confirmed. Check-in: ${res.checkIn.toDateString()}</p>`,
  }),
  passwordReset: (link) => ({ subject: "Reset password", html: `<a href="${link}">Reset</a>` }),
};
