'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {

    // remove old column
    
    

    // add tool_id
    

    // add user_id
   

    // add payment_status
    
     await queryInterface.addColumn('rentals', 'rental_status', {
      type: Sequelize.ENUM("booked","ongoing","returned","late","damaged"),
      defaultValue: "booked"
    });

    // add notes
    await queryInterface.addColumn('rentals', 'notes', {
      type: Sequelize.TEXT,
      allowNull: true
    });

  },

  async down(queryInterface, Sequelize) {

    // rollback changes

    await queryInterface.addColumn('rentals', 'order_item_id', {
      type: Sequelize.INTEGER
    });

    await queryInterface.removeColumn('rentals', 'tool_id');
    await queryInterface.removeColumn('rentals', 'user_id');
    await queryInterface.removeColumn('rentals', 'payment_status');
    await queryInterface.removeColumn('rentals', 'notes');
    await queryInterface.removeColumn('rentals', 'rental_status');

  }
};