'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("categories", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      name: Sequelize.STRING(100),
      type: Sequelize.ENUM("material","tool"),
      parent_id: Sequelize.INTEGER,
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("categories");
  }
};


