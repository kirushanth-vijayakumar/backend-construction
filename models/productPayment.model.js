module.exports = (sequelize, DataTypes) => {
  const Payment = sequelize.define("Product_Payment", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    order_id: DataTypes.INTEGER,
    amount: DataTypes.DECIMAL(10,2),
    payment_method: DataTypes.ENUM("card","bank","cash"),
    payment_status: {
        type: DataTypes.ENUM("paid","refunded"),
        defaultValue: "paid"
      },
    transaction_ref: DataTypes.STRING(100)
  },{
    tableName: "product_payments",
    createdAt: "created_at",
    updatedAt: false
  });

  Payment.associate = models => {
    Payment.belongsTo(models.Order, { foreignKey: "order_id" });
  };

  return Payment;
};
