const express = require("express");
const router = express.Router();
const controller = require("../controllers/notification.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.get("/user-notifications", authMiddleware, controller.getUserNotifications);
router.put("/:notificationId/read", authMiddleware, controller.markAsRead);

// Mark all notifications as read
router.put("/mark-all-read", authMiddleware, controller.markAllAsRead);

module.exports = router;
