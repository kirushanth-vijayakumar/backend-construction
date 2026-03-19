'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('rentals', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      order_item_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'order_items', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      rent_start: Sequelize.DATE,
      rent_end: Sequelize.DATE,
      returned_date: Sequelize.DATE,
      rental_status: { type: Sequelize.ENUM("ongoing","returned","late","damaged"), defaultValue: "ongoing" },
      late_fee: { type: Sequelize.DECIMAL(10,2), defaultValue: 0 },
      damage_fee: { type: Sequelize.DECIMAL(10,2), defaultValue: 0 }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('rentals');
  }
};
