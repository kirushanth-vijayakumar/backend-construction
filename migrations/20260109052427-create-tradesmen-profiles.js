'use strict';


module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("tradesmen_profiles", {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      user_id: {
        type: Sequelize.INTEGER,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE"
      },
      trade_type: {
        type: Sequelize.ENUM("plumber", "electrician", "carpenter", "builder")
      },
      experience_years: Sequelize.INTEGER,
      location: Sequelize.STRING(100),
      base_rate: Sequelize.DECIMAL(10,2),
      verified: { type: Sequelize.BOOLEAN, defaultValue: false }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("tradesmen_profiles");
  }
};


