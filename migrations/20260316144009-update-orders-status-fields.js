"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove old status column
    await queryInterface.removeColumn("orders", "status");

    // Add order_status column
    await queryInterface.addColumn("orders", "order_status", {
      type: Sequelize.ENUM(
        "pending",
        "confirmed",
        "shipped",
        "delivered",
        "cancelled"
      ),
      defaultValue: "pending",
      allowNull: false,
    });

    // Add payment_status column
    await queryInterface.addColumn("orders", "payment_status", {
      type: Sequelize.ENUM("unpaid", "paid", "refunded"),
      defaultValue: "unpaid",
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove new columns
    await queryInterface.removeColumn("orders", "order_status");
    await queryInterface.removeColumn("orders", "payment_status");

    // Add back old status column
    await queryInterface.addColumn("orders", "status", {
      type: Sequelize.ENUM("pending", "paid", "cancelled", "completed"),
      defaultValue: "pending",
    });
  },
};