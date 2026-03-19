"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Change ENUM values
    await queryInterface.changeColumn("product_payments", "payment_status", {
      type: Sequelize.ENUM("paid", "refunded"),
      defaultValue: "paid",
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    // Revert back
    await queryInterface.changeColumn("product_payments", "payment_status", {
      type: Sequelize.ENUM("pending", "paid", "failed"),
      defaultValue: "pending",
    });
  },
};