// models/Payment.js
module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define(
    "Payment",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      booking_id: { type: DataTypes.INTEGER, allowNull: false },
      user_id: { type: DataTypes.INTEGER, allowNull: false }, // customer
      amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      payment_method: { 
        type: DataTypes.ENUM('card','bank','cash'), 
        allowNull: false 
      },
      payment_status: {
        type: DataTypes.ENUM('pending','paid','failed'),
        defaultValue: 'pending',
      },
      transaction_ref: { type: DataTypes.STRING(100) },
    },
    {
      tableName: "payments",
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  Payment.associate = (models) => {
    Payment.belongsTo(models.Booking, {
      foreignKey: "booking_id",
      as: "booking",
    });

    Payment.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "customer",
    });
  };

  return Payment;
};
