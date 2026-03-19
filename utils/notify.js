const { Notification } = require("../models");
const { getIo } = require("../socket"); // Socket.IO instance

/**
 * Create notification and emit real-time event
 * @param {Object} options
 * options = {
 *   userId,        // user to notify, null for admin
 *   title,
 *   message,
 *   type,          // 'booking', 'order', 'payment', 'admin'
 *   relatedId,
 *   relatedType
 * }
 */
async function createNotification({ userId, title, message, type, relatedId, relatedType }) {
  const notification = await Notification.create({
    user_id: userId || null,
    title,
    message,
    type,
    related_id: relatedId || null,
    related_type: relatedType || null,
    is_read: false,
  });

  const io = getIo();

  if (userId) {
    io.to(`user_${userId}`).emit("newNotification", notification);
  } else {
    // Admin room
    io.to("adminRoom").emit("newNotification", notification);
  }

  return notification;
}

module.exports = { createNotification };
