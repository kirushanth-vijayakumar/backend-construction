'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addConstraint('request_responses', {
      fields: ['request_id'],
      type: 'foreign key',
      name: 'fk_request_responses_request',
      references: {
        table: 'service_requests',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeConstraint('request_responses', 'fk_request_responses_request');
  },
};
