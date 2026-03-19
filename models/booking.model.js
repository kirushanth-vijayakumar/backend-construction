// models/Booking.js
module.exports = (sequelize, DataTypes) => {
  const Booking = sequelize.define(
    "Booking",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      request_id: DataTypes.INTEGER,
      customer_id: DataTypes.INTEGER,
      tradesman_id: DataTypes.INTEGER,
      final_price: DataTypes.DECIMAL(10, 2),
      status: {
        type: DataTypes.ENUM(
          "confirmed",
          "in_progress",
          "completed",
          "cancelled",
          "paid"
        ),
        defaultValue: "confirmed",
      },
    },
    {
      tableName: "bookings",
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  Booking.associate = (models) => {
    Booking.belongsTo(models.TradesmanProfile, {
      foreignKey: "tradesman_id",
      as: "tradesman",
    });

    Booking.belongsTo(models.User, {
      foreignKey: "customer_id",
      as: "customer",
    });

    Booking.belongsTo(models.ServiceRequest, {
      // ✅ Add this
      foreignKey: "request_id",
      as: "serviceRequest",
    });

    Booking.hasOne(models.Payment, {
      foreignKey: "booking_id",
      as: "payment",
    });
  };

  return Booking;
};
