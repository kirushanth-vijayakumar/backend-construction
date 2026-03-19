'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('product_pricing', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      sale_price: {
        type: Sequelize.DECIMAL(10, 2),
      },
      rent_price_per_day: {
        type: Sequelize.DECIMAL(10, 2),
      },
      rent_price_per_week: {
        type: Sequelize.DECIMAL(10, 2),
      },
      rent_price_per_month: {
        type: Sequelize.DECIMAL(10, 2),
      },
      security_deposit: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('product_pricing');
  }
};
