module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define(
    "Notification",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "user_id",
      },

      title: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      message: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      type: {
        type: DataTypes.ENUM("booking", "order", "payment", "admin"),
        allowNull: false,
      },

      related_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      related_type: {
        type: DataTypes.ENUM("booking", "order", "payment", "admin"),
        allowNull: true,
      },

      is_read: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },

      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "notifications",
      timestamps: false, // created_at manually handled
    },
  );

  Notification.associate = (models) => {
    Notification.belongsTo(models.User, {
      foreignKey: "user_id",
      onDelete: "CASCADE",
    });
  };

  return Notification;
};
