const {
  ServiceRequest,
  RequestResponse,
  Booking,
  TradesmanProfile,
  Notification,
  User,
} = require("../models");
const { Op } = require("sequelize");
const { createNotification } = require("../utils/notify");
// POST /api/requests
exports.createRequest = async (req, res) => {
  try {
    const {
      service_type,
      description,
      location,
      preferred_date,
      preferred_time,
    } = req.body;

    if (!service_type || !location || !preferred_date || !preferred_time) {
      return res
        .status(400)
        .json({ message: "All required fields must be provided" });
    }

    const request = await ServiceRequest.create({
      customer_id: req.user.id,
      service_type,
      description,
      location,
      preferred_date,
      preferred_time,
    });

    res.status(201).json({ message: "Service request created", request });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/requests/my
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.findAll({
      where: { customer_id: req.user.id },
      order: [["created_at", "DESC"]],
    });
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/requests/:id/responses
exports.getRequestResponses = async (req, res) => {
  try {
    const { id } = req.params;

    const responses = await RequestResponse.findAll({
      where: { request_id: id },
      include: [
        {
          model: TradesmanProfile,
          as: "tradesman", // must match 'as' in RequestResponse.belongsTo
          include: [
            {
              model: User,
              as: "user", // must match 'as' in TradesmanProfile.belongsTo
              attributes: [
                "id",
                "name",
                "email",
                "phone_number",
                "profile_image",
              ],
            },
          ],
        },
      ],
    });

    res.json(responses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/requests/:id/select-tradesman
exports.selectTradesman = async (req, res) => {
  try {
    const { id } = req.params;
    const { tradesman_id,Price } = req.body;

    const request = await ServiceRequest.findByPk(id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    // Optional: check if already assigned
    const existingBooking = await Booking.findOne({
      where: { request_id: id },
    });
    if (existingBooking)
      return res.status(400).json({ message: "Booking already created" });

    const tradesman = await TradesmanProfile.findByPk(tradesman_id);
    if (!tradesman)
      return res.status(404).json({ message: "Tradesman not found" });

    const booking = await Booking.create({
      request_id: id,
      customer_id: req.user.id,
      tradesman_id,
      final_price:Price,
      status: "confirmed",
    });

    // Update request status
    request.status = "assigned";
    await request.save();

    await Notification.create({
      userId: booking.customer_id,
      title: "Booking Confirmed",
      message: `Your booking is confirmed with tradesman #${tradesman_id}`,
      type: "booking",
      relatedId: booking.id,
      relatedType: "booking",
    });

    res.json({ message: "Booking created", booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/customer/bookings
exports.getCustomerBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { customer_id: req.user.id },
      include: [
        {
          model: TradesmanProfile,
          as: "tradesman",
          include: [{ model: User, as: "user" }],
        },
        { model: ServiceRequest, as: "serviceRequest" },
      ],
      order: [["created_at", "DESC"]],
    });

    const formatted = bookings.map((b) => ({
      final_price: b.final_price,
      status: b.status,
      id:b.id,
      tradespersonId:b.tradesman?.user?.id,
      tradesperson: b.tradesman?.user?.name,
      phone: b.tradesman?.user?.phone_number,
      trade_type: b.tradesman?.trade_type,
      experience_years: b.tradesman?.experience_years,
      location: b.tradesman?.location,
      profile_image:`http://localhost:5000${b.tradesman?.user?.profile_image}`,
      service: b.serviceRequest?.service_type,
      service_location:b.serviceRequest?.location,
      description: b.serviceRequest?.description,
      date: b.serviceRequest?.preferred_date,
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /api/customer/bookings/:id/cancel
exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByPk(id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // Optional: check if already started
    if (booking.status !== "confirmed") {
      return res.status(400).json({ message: "Booking cannot be cancelled" });
    }
    const tradesman = await TradesmanProfile.findByPk(booking.tradesman_id);
    if (!tradesman)
      return res.status(404).json({ message: "Tradesman not found" });

console.log(tradesman.user_id)
    booking.status = "cancelled";
    await booking.save();

    const notification = await Notification.create({
      userId: tradesman.user_id, // assuming tradesman_id points to User
      title: "Booking Cancelled",
      message: `Booking #${booking.id} has been cancelled by customer`,
      type: "booking",
      relatedId: booking.id,
      relatedType: "booking",
    });

    res.json({ message: "Booking cancelled", booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
