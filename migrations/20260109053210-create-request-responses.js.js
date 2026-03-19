'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("request_responses", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      request_id: {
        type: Sequelize.INTEGER,
        references: { model: "service_requests", key: "id" }
      },
      tradesman_id: {
        type: Sequelize.INTEGER,
        references: { model: "tradesmen_profiles", key: "id" }
      },
      quoted_price: Sequelize.DECIMAL(10,2),
      message: Sequelize.TEXT,
      status: {
        type: Sequelize.ENUM("pending","accepted","rejected"),
        defaultValue: "pending"
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });

    await queryInterface.addConstraint("request_responses", {
      fields: ["request_id","tradesman_id"],
      type: "unique",
      name: "unique_request_tradesman"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("request_responses");
  }
};
