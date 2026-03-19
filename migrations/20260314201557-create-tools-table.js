'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('tools', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      category: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      brand: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      model: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      serial_number: {
        type: Sequelize.STRING(50),
        allowNull: true,
        unique: true,
      },
      quantity_available: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      unit_price: {
        type: Sequelize.DECIMAL(10,2),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      condition: {
        type: Sequelize.ENUM('new','good','used','needs_repair'),
        defaultValue: 'good',
      },
      location: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      status: {
        type: Sequelize.ENUM('available','rented','maintenance','unavailable'),
        defaultValue: 'available',
      },
      image_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('tools');
  }
};