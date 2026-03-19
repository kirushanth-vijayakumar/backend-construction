'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add foreign key constraint for request_id
    await queryInterface.addConstraint('bookings', {
      fields: ['request_id'],
      type: 'foreign key',
      name: 'fk_bookings_service_request', // custom name for FK
      references: {
        table: 'service_requests',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove the foreign key constraint
    await queryInterface.removeConstraint('bookings', 'fk_bookings_service_request');
  },
};
