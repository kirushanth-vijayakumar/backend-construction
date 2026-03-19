const express = require("express");
const router = express.Router();
const controller = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.get(
  "/dashboard-stats",
  authMiddleware,
  controller.getAdminDashboardStats
);
router.get(
  "/last6MonthsRevenue",
  authMiddleware,
  controller.getLast6MonthsRevenue
);
router.get(
  "/order-rental-composition",
  authMiddleware,
  controller.getOrderRentalComposition
);
router.get(
  "/recent-activities",
  authMiddleware,
  controller.getRecentActivities
);

router.get(
  "/AllUsers",
  authMiddleware,
  controller.getAllUsers
);

router.get("/user/:id", authMiddleware, controller.getUserById);
router.patch("/user/block/:id", authMiddleware, controller.toggleBlockUser);
router.delete("/user/:id", authMiddleware, controller.deleteUser);

router.get("/tradesman", authMiddleware, controller.getAllTradesmenStats);
router.put("/approve/:id",authMiddleware,controller.approveTradesman)
router.put("/reject/:id",authMiddleware,controller.rejectTradesman)

router.get("/getCategory", authMiddleware, controller.getAllCategories);
router.post("/create-category",authMiddleware,controller.createCategory)
// router.put("/reject/:id",authMiddleware,controller.rejectTradesman)
router.get("/getProduct", authMiddleware, controller.getAllProducts);
router.get("/getInventory", authMiddleware, controller.getInventory);
module.exports = router;
