const { Booking, Order, Rental,Tools, Review ,sequelize,TradesmanProfile, ServiceRequest,User,} = require('../models');
const { Op } = require('sequelize');
exports.getStats = async (req, res) => {
  try {

    const bookingsCount = await Booking.count({
      where: { customer_id: req.user.id }
    });

    const ordersCount = await Order.count({
      where: { user_id: req.user.id }
    });

    const rentalsCount = await Rental.count({
      where: { user_id: req.user.id }
    });

    const result = await Review.findOne({
      attributes: [
           [sequelize.fn('ROUND', sequelize.fn('AVG', sequelize.col('rating')), 1), 'average_rating']
  ],
      where: {
        reviewee_id: req.user.id
      },
      raw: true
    });
console.log("my review is "+result.average_rating)
    res.json({
      bookings: bookingsCount,
      orders: ordersCount,
      rentals: rentalsCount,
      reviews: result.average_rating || 0
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};



exports.getRecentActivity = async (req, res) => {
  try {
    const activities = await Booking.findAll({
      where: { customer_id: req.user.id },
      include: [
        {
      model: TradesmanProfile,
      as: 'tradesman',
      include: [
        {
          model: User,
          as: 'user', // This is how TradesmanProfile is associated with User
          attributes: ['first_name', 'last_name']
        }
      ]
    },
        {
          model: ServiceRequest,
          as: 'serviceRequest',
          attributes: ['preferred_date', 'preferred_time', 'service_type']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 5 // recent 5 activities
    });

    // Transform for frontend
    const recentActivities = activities.map(a => {

      return {
        message: `Booking confirmed with ${a.tradesman.user.first_name} ${a.tradesman.user.last_name} (${a.serviceRequest.service_type})`,
        appointment: `Your appointment is scheduled for ${a.serviceRequest.preferred_date} at ${a.serviceRequest.preferred_time}`,
        status: a.status,
        booking_id: a.id,
        created_at: a.created_at
      };
    });

    res.json(recentActivities);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUpcomingAppointments = async (req, res) => {
  try {
    const today = new Date();

    const appointments = await Booking.findAll({
      where: {
        customer_id: req.user.id,
        status: { [Op.in]: ['confirmed', 'in_progress', 'paid'] } // exclude completed or cancelled
      },
      include: [
        {
          model: TradesmanProfile,
          as: 'tradesman',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'profile_image']
            }
          ]
        },
        {
          model: ServiceRequest,
          as: 'serviceRequest',
          attributes: ['service_type', 'preferred_date', 'preferred_time', 'location','description']
        }
      ],
      order: [['created_at', 'ASC']], // soonest first
      limit: 10 // optional: only next 10 appointments
    });

    // Format data for frontend
    const upcoming = appointments.map((b) => ({
      booking_id: b.id,
      tradesman_name: `${b.tradesman.user.first_name} ${b.tradesman.user.last_name}`,
      tradesman_image: b.tradesman.user.profile_image,
      service_title:b.serviceRequest.description,
      service_type: b.serviceRequest.service_type,
      date: b.serviceRequest.preferred_date,
      time: b.serviceRequest.preferred_time,
      location: b.serviceRequest.location,
      status: b.status,
    }));

    res.json({ upcoming });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
exports.getAllTradesmen = async (req, res) => {
  try {
    const tradesmen = await TradesmanProfile.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
        }
      ],
      attributes: {
        include: [
          // Average rating
          [
            sequelize.literal(`(
              SELECT AVG(r.rating)
              FROM reviews AS r
              WHERE r.reviewee_id = TradesmanProfile.user_id
            )`),
            'average_rating'
          ]
        ]
      }
    });

    // Format the response like your React hardcoded array
    const formatted = tradesmen.map(t => ({
      id: t.user.id,
      name: `${t.user.first_name} ${t.user.last_name}`,
      location:t.location,
      profession: t.trade_type,  // plumber, electrician etc
      rating: parseFloat(t.dataValues.average_rating || 0).toFixed(1), 
      experience: `${t.experience_years} years`,
      rate: `$${t.base_rate}/hr`,
      image: t.user.profile_image
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
exports.createReview = async (req, res) => {

  try {

    const {
      booking_id,
      
      reviewee_id,
      reviewer_role,
      rating,
      comment
    } = req.body;
    console.log(`this is reviewer_id${req.user.id}  this booking id ${booking_id}`)
    // rating validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    // booking exists check
    const booking = await Booking.findByPk(booking_id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    // prevent duplicate review
    const existingReview = await Review.findOne({
      where: {
        booking_id,
        reviewer_id:req.user.id
      }
    });

    if (existingReview) {
      return res.status(400).json({
        message: "You already submitted review for this booking"
      });
    }

    // create review
    const review = await Review.create({
      booking_id,
      reviewer_id:req.user.id,
      reviewee_id,
      reviewer_role,
      rating,
      comment
    });

    res.status(201).json({
      message: "Review submitted successfully",
      review
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};
exports.getMyRentals = async (req, res) => {
  try {

    const userId = req.user.id; // logged user id

    const rentals = await Rental.findAll({
      where: { user_id: userId },

      include: [
        {
          model: Tools,as:"tool",
          attributes: ["id", "name", "brand", "image_url","unit_price",]
        }
      ],

      
    });

    res.status(200).json({
      success: true,
      count: rentals.length,
      rentals
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });

  }
};


