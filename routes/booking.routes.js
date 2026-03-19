const express = require("express");
const router = express.Router();
const Controller = require("../controllers/booking.controller");
const authMiddleware= require("../middlewares/auth.middleware");

// ✅ Booking summary by booking ID
router.get("/:id", authMiddleware, Controller.getBookingById);

// ✅ Make payment
router.post("/payments", authMiddleware, Controller.makePayment);

// ✅ Get payment history
router.get("/payments/history", authMiddleware, Controller.getPaymentHistory);


module.exports = router;
