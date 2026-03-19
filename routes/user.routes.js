const express = require('express');
const router = express.Router();
const Controller = require('../controllers/user.controller');
const authMiddleware = require("../middlewares/auth.middleware");

router.get('/stats', authMiddleware, Controller.getStats);
router.get('/recent_activity', authMiddleware, Controller.getRecentActivity);
router.get('/Appointment', authMiddleware, Controller.getUpcomingAppointments);
router.get('/getAllTradesman', authMiddleware, Controller.getAllTradesmen);
router.post('/review', authMiddleware, Controller.createReview);
router.get("/rental",authMiddleware, Controller.getMyRentals);

module.exports = router;