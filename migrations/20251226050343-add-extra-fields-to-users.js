'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("Users", "profile_image", {
      type: Sequelize.STRING,
      allowNull: true
    });

    // 2️⃣ login failed attempts
    await queryInterface.addColumn("Users", "login_failed_attempts", {
      type: Sequelize.INTEGER,
      defaultValue: 0
    });

    // 3️⃣ status (active / blocked)
    await queryInterface.addColumn("Users", "status", {
      type: Sequelize.ENUM("active", "blocked"),
      defaultValue: "active"
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("Users", "profile_image");
    await queryInterface.removeColumn("Users", "login_failed_attempts");
    await queryInterface.removeColumn("Users", "status");

  }
};
