'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // tradesman_id column already irunthaalum
    // foreign key constraint add pannrom
    await queryInterface.addConstraint('request_responses', {
      fields: ['tradesman_id'],
      type: 'foreign key',
      name: 'fk_request_responses_tradesman',
      references: {
        table: 'tradesmen_profiles',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeConstraint(
      'request_responses',
      'fk_request_responses_tradesman'
    );
  }
};
