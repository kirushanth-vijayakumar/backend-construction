const express = require("express");
const router = express.Router();
const controller = require("../controllers/order.controller");
const authMiddleware = require("../middlewares/auth.middleware");

router.post("/",authMiddleware,controller.placeOrder)
router.post("/pay",authMiddleware,controller.makePayment)
router.get("/getMyOrder",authMiddleware,controller.getMyOrders)
router.put("/:orderId/cancel",authMiddleware, controller.cancelOrder);
module.exports = router;