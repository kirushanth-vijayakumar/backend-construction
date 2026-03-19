const { Booking, TradesmanProfile, User, Payment,ServiceRequest } = require("../models");

// 1️⃣ Get Booking Summary
exports.getBookingById = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;

    const booking = await Booking.findOne({
      where: {
        id: bookingId,
        customer_id: userId,
      },
      include: [
        // ✅ Tradesman details
        {
          model: TradesmanProfile,
          as: "tradesman",
          include: [
            {
              model: User,
              as: "user",
              attributes: [
                "id",
                "first_name",
                "last_name",
                "email",
                "phone_number",
                "profile_image",
              ],
            },
          ],
        },

        // ✅ Service Request details
        {
          model: ServiceRequest,
          as: "serviceRequest",
          attributes: [
            "description",
            "location",
            "preferred_date",
            "preferred_time",
            
          ],
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 2️⃣ Make Payment
exports.makePayment = async (req, res) => {
  try {
  
    const {booking_id, payment_method,transaction_ref,amount } = req.body;
    const userId = req.user.id;


    console.log(`this my booking id  ${booking_id}`)
    // Check booking
    const booking = await Booking.findOne({
      where: { id: booking_id, customer_id: userId },
    });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    booking.status="paid"
    await booking.save();
    // Create payment
    const payment = await Payment.create({
      booking_id: booking.id,
      user_id: userId,
      amount: amount,
      payment_method,
      payment_status: "pending",
      transaction_ref: transaction_ref,
    });

    // Here you can integrate actual payment gateway logic
    // For now, let's assume it's successful
    payment.payment_status = "paid";
    await payment.save();

    res.json({
      message: "Payment successful",
      payment: {
        id: payment.id,
        amount: payment.amount,
        payment_status: payment.payment_status,
        transaction_ref: payment.transaction_ref,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 3️⃣ Payment History
exports.getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, fromDate, toDate } = req.query;

    let where = { user_id: userId };
    if (status) where.payment_status = status;
    if (fromDate && toDate)
      where.created_at = {
        [Op.between]: [new Date(fromDate), new Date(toDate)],
      };

    const payments = await Payment.findAll({
      where,
      include: [
        {
          model: Booking,
          as: "booking",
          include: [
            {
              model: TradesmanProfile,
              as: "tradesman",
              include: [
                {
                  model: User,
                  as: "user",
                  attributes: ["id", "first_name", "last_name"],
                },
              ],
            },
          ],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
