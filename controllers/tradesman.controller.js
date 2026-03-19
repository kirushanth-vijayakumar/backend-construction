const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const {
  User,
  TradesmanProfile,
  Sequelize,
  ServiceRequest,
  RequestResponse,
  Booking,
  Payment,
 
} = require("../models"); // adjust path

exports.getOpenRequests = async (req, res) => {
  try {
    const tradesmanId = req.user.id; // From JWT middleware

    // Get tradesman profile
    const profile = await TradesmanProfile.findOne({
      where: { user_id: tradesmanId },
    });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    // Fetch open service requests with customer details
    const openRequests = await ServiceRequest.findAll({
      where: {
        service_type: profile.trade_type,
        status: "open",
      },
      order: [["preferred_date", "ASC"]],
      include: [
        {
          model: User,
          as: "customer", // alias used in your association
          attributes: ["id", "first_name", "last_name", "email", "phone_number","profile_image"]
        }
      ]
    });

    res.json(openRequests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};


// 2️⃣ Respond / Quote to a request
exports.respondToRequest = async (req, res) => {
  try {
    const userId = req.user.id; // 🔑 User ID from token
    const { quoted_price, message } = req.body;
    const requestId = req.params.id;

    // 1️⃣ Find tradesman profile using user_id
    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId },
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id; // ✅ REAL tradesman_id

    // 2️⃣ Check service request
    const serviceRequest = await ServiceRequest.findByPk(requestId);
    if (!serviceRequest || serviceRequest.status !== "open") {
      return res.status(400).json({ message: "Invalid or closed request" });
    }

    // 3️⃣ Check already responded
    const existing = await RequestResponse.findOne({
      where: {
        request_id: requestId,
        tradesman_id: tradesmanId,
      },
    });

    if (existing) {
      return res
        .status(400)
        .json({ message: "Already responded to this request" });
    }

    // 4️⃣ Create response
    const response = await RequestResponse.create({
      request_id: requestId,
      tradesman_id: tradesmanId,
      quoted_price,
      message,
      status: "pending",
    });

    res.json({
      message: "Response submitted successfully",
      response,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// 3️⃣ View assigned bookings
exports.getBookings = async (req, res) => {
  try {
    const userId = req.user.id; // 🔑 Logged-in user id

    // 1️⃣ Find tradesman profile
    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId },
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id;

    // 2️⃣ Get bookings + service request + customer details
    const bookings = await Booking.findAll({
      where: { tradesman_id: tradesmanId },
      order: [["created_at", "DESC"]],
      include: [
        {
          model: ServiceRequest,
          as: "serviceRequest",
          include: [
            {
              model: User,
              as: "customer",
              attributes: [
                "id",
                "first_name",
                "last_name",
                "email",
                "phone_number",
                "profile_image"
              ],
            },
          ],
        },
      ],
    });

    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// 4️⃣ Update booking status
exports.updateBookingStatus = async (req, res) => {
  try {
   const userId = req.user.id; // 🔑 User ID from token
    const bookingId = req.params.id;
    const { status } = req.body; // in_progress / completed
console.log("this my booking id "+ bookingId)
    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId }
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id; // ✅ REAL tradesman_id


    const booking = await Booking.findOne({
      where: { id: bookingId, tradesman_id: tradesmanId },
    });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = status;
    await booking.save();

    res.json({ message: "Booking status updated", booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// 5️⃣ Get tradesman profile
exports.getProfile = async (req, res) => {
  try {
    const tradesmanId = req.user.id;
    const profile = await TradesmanProfile.findOne({
      where: { user_id: tradesmanId },
    });
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// 6️⃣ Update tradesman profile
exports.updateProfile = async (req, res) => {
  try {
    const tradesmanId = req.user.id;
    const { experience_years, location, daily_rate } = req.body;

    const profile = await TradesmanProfile.findOne({
      where: { user_id: tradesmanId },
    });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    profile.experience_years = experience_years || profile.experience_years;
    profile.location = location || profile.location;
    profile.daily_rate = daily_rate || profile.daily_rate;

    await profile.save();
    res.json({ message: "Profile updated", profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};


exports.getTradesmanEarnings = async (req, res) => {
  try {
    const userId = req.user.id; // 🔑 logged-in user

    // 1️⃣ Get tradesman profile
    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId },
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id;

    // 2️⃣ Get PAID bookings with payments
    const bookings = await Booking.findAll({
      where: {
        tradesman_id: tradesmanId,
        status: "paid",
      },
      include: [
        {
          model: Payment,
          as: "payment",
          where: { payment_status: "paid" },
          required: true,
        },
        {
          model: User,
          as: "customer",
          attributes: ["id", "first_name", "last_name"],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    // 3️⃣ Calculate total earnings
    const totalEarnings = bookings.reduce(
      (sum, booking) => sum + Number(booking.final_price),
      0
    );

    res.json({
      totalEarnings,
      totalBookings: bookings.length,
      bookings,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};



exports.getMonthlyEarnings = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1️⃣ Get tradesman profile
    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId },
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id;

    // 2️⃣ Monthly earnings query
    const earnings = await Booking.findAll({
      where: {
        tradesman_id: tradesmanId,
        status: "paid",
      },
      attributes: [
        [
          Sequelize.fn("MONTH", Sequelize.col("created_at")),
          "month",
        ],
        [
          Sequelize.fn("YEAR", Sequelize.col("created_at")),
          "year",
        ],
        [
          Sequelize.fn("SUM", Sequelize.col("final_price")),
          "total",
        ],
      ],
      group: ["year", "month"],
      order: [
        [Sequelize.fn("YEAR", Sequelize.col("created_at")), "ASC"],
        [Sequelize.fn("MONTH", Sequelize.col("created_at")), "ASC"],
      ],
    });

    res.json(earnings);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getEarningsChartData = async (req, res) => {
  try {
    const userId = req.user.id;

    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId },
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id;

    const results = await Booking.findAll({
      where: {
        tradesman_id: tradesmanId,
        status: "paid",
      },
      attributes: [
        [Sequelize.fn("DATE_FORMAT", Sequelize.col("created_at"), "%Y-%m"), "month"],
        [Sequelize.fn("SUM", Sequelize.col("final_price")), "total"],
      ],
      group: ["month"],
      order: [[Sequelize.literal("month"), "ASC"]],
    });

    const labels = results.map(r => r.get("month"));
    const data = results.map(r => Number(r.get("total")));

    res.json({
      labels,
      data,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getTradesmanStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1️⃣ Get tradesman profile
    const tradesmanProfile = await TradesmanProfile.findOne({
      where: { user_id: userId },
    });

    if (!tradesmanProfile) {
      return res.status(403).json({ message: "Tradesman profile not found" });
    }

    const tradesmanId = tradesmanProfile.id;

    // 2️⃣ Total Earnings (paid bookings)
    const totalEarnings = await Booking.sum("final_price", {
      where: {
        tradesman_id: tradesmanId,
        status: "paid",
      },
    });

    // 3️⃣ Monthly Earnings (current month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyEarnings = await Booking.sum("final_price", {
      where: {
        tradesman_id: tradesmanId,
        status: "paid",
        created_at: {
          [Op.gte]: startOfMonth,
        },
      },
    });

    // 4️⃣ Completed Jobs
    const completedJobs = await Booking.count({
      where: {
        tradesman_id: tradesmanId,
        status: "paid",
      },
    });

    // 5️⃣ Pending Jobs
    const pendingJobs = await Booking.count({
      where: {
        tradesman_id: tradesmanId,
        status: {
          [Op.in]: ["confirmed", "in_progress"],
        },
      },
    });

    res.json({
      totalEarnings: totalEarnings || 0,
      monthlyEarnings: monthlyEarnings || 0,
      completedJobs,
      pendingJobs,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};