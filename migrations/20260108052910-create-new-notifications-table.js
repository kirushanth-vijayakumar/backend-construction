"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("notifications", {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },

      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
      },

      title: {
        type: Sequelize.STRING(150),
        allowNull: true,
      },

      message: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      type: {
        type: Sequelize.ENUM("booking", "order", "payment", "admin"),
        allowNull: false,
      },

      related_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      related_type: {
        type: Sequelize.ENUM("booking", "order", "payment", "admin"),
        allowNull: true,
      },

      is_read: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },

      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("notifications");

    // ENUM cleanup (MySQL / Postgres safe)
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_notifications_type;"
    );
    await queryInterface.sequelize.query(
      "DROP TYPE IF EXISTS enum_notifications_related_type;"
    );
  },
};
