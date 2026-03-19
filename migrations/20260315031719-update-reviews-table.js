'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {

    // remove old columns
    await queryInterface.removeColumn('reviews', 'booking_id');

    // add new columns
    await queryInterface.addColumn('reviews', 'booking_id', {
      type: Sequelize.INTEGER,
      references: {
        model: 'bookings',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    

    await queryInterface.addColumn('reviews', 'reviewee_id', {
      type: Sequelize.INTEGER,
      references: {
        model: 'users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addColumn('reviews', 'reviewer_role', {
      type: Sequelize.ENUM('customer','tradesman')
    });

  },

  async down(queryInterface, Sequelize) {

    await queryInterface.removeColumn('reviews', 'reviewer_id');
    await queryInterface.removeColumn('reviews', 'reviewee_id');
    await queryInterface.removeColumn('reviews', 'reviewer_role');

  }
};