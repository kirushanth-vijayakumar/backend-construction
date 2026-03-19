const express = require('express');
const router = express.Router();
const controller= require('../controllers/tradesman.controller');
const uploadImage = require("../middlewares/upload");
const authMiddleware = require("../middlewares/auth.middleware");

router.get('/requests/open',authMiddleware, controller.getOpenRequests);
router.post('/requests/:id/respond',authMiddleware, controller.respondToRequest);
router.get('/bookings',authMiddleware, controller.getBookings);
router.put('/bookings/:id/status',authMiddleware, controller.updateBookingStatus);
router.get('/profile',authMiddleware, controller.getProfile);
router.put('/profile',authMiddleware, controller.updateProfile);
router.get('/earnings',authMiddleware, controller.getTradesmanEarnings);
router.get('/Monthly/earnings',authMiddleware, controller.getMonthlyEarnings);
router.get('/earningsCharts',authMiddleware, controller.getEarningsChartData);
router.get('/earningsStatus',authMiddleware, controller.getTradesmanStats);
module.exports = router;