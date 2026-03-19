'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
   

    await queryInterface.addColumn('users', 'reset_otp', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('users', 'reset_otp_expires', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    
    await queryInterface.removeColumn('users', 'reset_otp');
    await queryInterface.removeColumn('users', 'reset_otp_expires');
  }
};