'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("service_requests", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      customer_id: {
        type: Sequelize.INTEGER,
        references: { model: "users", key: "id" }
      },
      service_type: Sequelize.ENUM("plumber","electrician","carpenter","builder"),
      description: Sequelize.TEXT,
      location: Sequelize.STRING(100),
      preferred_date: Sequelize.DATEONLY,
      preferred_time: Sequelize.ENUM("morning","afternoon","full_day"),
      status: {
        type: Sequelize.ENUM("open","quoted","assigned","cancelled","completed"),
        defaultValue: "open"
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("service_requests");
  }
};