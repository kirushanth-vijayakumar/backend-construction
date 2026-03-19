'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addConstraint('tradesmen_profiles', {
      fields: ['user_id'],
      type: 'foreign key',
      name: 'fk_tradesmen_user',
      references: {
        table: 'Users',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeConstraint('tradesmen_profiles', 'fk_tradesmen_user');
  },
};
