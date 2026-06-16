const Notification = require("../models/Notification");

/**
 * Creates a notification silently — never throws, so callers don't need try/catch.
 */
const createNotification = async ({ userId, userType, title, message }) => {
  try {
    await Notification.create({ userId, userType, title, message });
  } catch (err) {
    console.error("Notification creation failed (non-fatal):", err.message);
  }
};

module.exports = createNotification;
