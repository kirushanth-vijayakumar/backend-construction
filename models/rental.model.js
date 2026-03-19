module.exports = (sequelize, DataTypes) => {
  const Rental = sequelize.define(
    "Rental",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      tool_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "tools", // table name
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users", // table name
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      rent_start: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      rent_end: {
        type: DataTypes.DATE,
        allowNull: false,
      },

      returned_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      rental_status: {
        type: DataTypes.ENUM(
          "booked",
          "ongoing",
          "returned",
          "late",
          "damaged",
        ),
        defaultValue: "booked",
      },

      payment_status: {
        type: DataTypes.ENUM("pending", "paid", "overdue"),
        defaultValue: "pending",
      },

      late_fee: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
      },

      damage_fee: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0,
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "rentals",
      createdAt: false,
      updatedAt: false,
    },
  );
  Rental.associate = (models) => {
    Rental.belongsTo(models.Tools, {
      foreignKey: "tool_id",
      as: "tool",
    });

    Rental.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return Rental;
};
