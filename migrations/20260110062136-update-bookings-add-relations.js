"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // 🔹 customer_id → users.id
    await queryInterface.addConstraint("bookings", {
      fields: ["customer_id"],
      type: "foreign key",
      name: "fk_bookings_customer",
      references: {
        table: "users",
        field: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });

    // 🔹 tradesman_id → tradesmen_profiles.id
    await queryInterface.addConstraint("bookings", {
      fields: ["tradesman_id"],
      type: "foreign key",
      name: "fk_bookings_tradesman",
      references: {
        table: "tradesmen_profiles",
        field: "id",
      },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint(
      "bookings",
      "fk_bookings_customer"
    );

    await queryInterface.removeConstraint(
      "bookings",
      "fk_bookings_tradesman"
    );
  },
};
