'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('product_payments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'orders', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      amount: { type: Sequelize.DECIMAL(10,2), allowNull: false },
      payment_method: { type: Sequelize.ENUM("card","bank","cash") },
      payment_status: { type: Sequelize.ENUM("pending","paid","failed"), defaultValue: "pending" },
      transaction_ref: { type: Sequelize.STRING(100) },
      created_at: { type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('product_payments');
  }
};
