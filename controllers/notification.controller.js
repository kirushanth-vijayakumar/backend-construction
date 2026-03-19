const { Notification, User } = require("../models");

// Get notifications for logged-in user
exports.getUserNotifications = async (req, res) => {
  try {
    // 1️⃣ Check if user is logged in via middleware (req.userId)
    const userId = req.user.id; // assume JWT middleware sets this

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // 2️⃣ Fetch notifications for this user
    const notifications = await Notification.findAll({
      where: { user_id: userId },
      order: [["created_at", "DESC"]], // latest first
    });

    res.json({
      success: true,
      notifications,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findByPk(notificationId);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    notification.is_read = true;
    await notification.save();

    res.json({ message: "Notification marked as read", notification });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id; 

    await Notification.update(
      { is_read: true },
      { where: { user_id: userId, is_read: false } }
    );

    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};