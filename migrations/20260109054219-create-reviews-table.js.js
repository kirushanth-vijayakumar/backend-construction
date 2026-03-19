'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("reviews", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      booking_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "bookings",
          key: "id"
        },
        onDelete: "CASCADE"
      },

      reviewer_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id"
        },
        onDelete: "CASCADE"
      },

      rating: {
        type: Sequelize.INTEGER,
        allowNull: false
      },

      comment: {
        type: Sequelize.TEXT,
        allowNull: true
      },

      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP")
      }
    });

    // Rating constraint (1–5)
    await queryInterface.addConstraint("reviews", {
      fields: ["rating"],
      type: "check",
      where: {
        rating: {
          [Sequelize.Op.between]: [1, 5]
        }
      },
      name: "rating_between_1_and_5"
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("reviews");
  }
};
