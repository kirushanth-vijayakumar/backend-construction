const express = require("express");
const router = express.Router();
const requestsController = require("../controllers/requests.controller");
const authMiddleware = require("../middlewares/auth.middleware");

// Customer posts a service request
router.post("/", authMiddleware, requestsController.createRequest);

// Customer views own requests
router.get("/my", authMiddleware, requestsController.getMyRequests);

// View tradesmen responses for a request
router.get("/:id/responses", authMiddleware, requestsController.getRequestResponses);

// Select tradesman and create booking
router.post("/:id/select-tradesman", authMiddleware, requestsController.selectTradesman);

// Customer views confirmed bookings
router.get("/customer/bookings", authMiddleware, requestsController.getCustomerBookings);

// Cancel booking (before start)
router.put("/customer/bookings/:id/cancel", authMiddleware, requestsController.cancelBooking);

module.exports = router;


