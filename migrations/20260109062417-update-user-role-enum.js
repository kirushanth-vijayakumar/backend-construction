'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('Users', 'role', {
      type: Sequelize.ENUM('admin', 'supplier', 'tradesman', 'customer'),
      defaultValue: 'customer',
      allowNull: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('Users', 'role', {
      type: Sequelize.ENUM('admin', 'customer'),
      defaultValue: 'customer',
      allowNull: false,
    });
  }
};
