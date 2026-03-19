"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Users", "first_name", {
      type: Sequelize.STRING,
      allowNull: false,
      after: "id"
    });

    await queryInterface.addColumn("Users", "last_name", {
      type: Sequelize.STRING,
      allowNull: false,
      after: "first_name"
    });

    await queryInterface.addColumn("Users", "phone_number", {
      type: Sequelize.STRING,
      allowNull: false,
      after: "email"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Users", "first_name");
    await queryInterface.removeColumn("Users", "last_name");
    await queryInterface.removeColumn("Users", "phone_number");
  }
};
