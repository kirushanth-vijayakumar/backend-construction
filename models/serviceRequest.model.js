module.exports = (sequelize, DataTypes) => {
  const ServiceRequest = sequelize.define(
    "ServiceRequest",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

      customer_id: { type: DataTypes.INTEGER, allowNull: false },

      service_type: {
        type: DataTypes.ENUM("plumber", "electrician", "carpenter", "builder"),
      },

      description: DataTypes.TEXT,
      location: DataTypes.STRING(100),
      preferred_date: DataTypes.DATEONLY,

      preferred_time: {
        type: DataTypes.ENUM("morning", "afternoon", "full_day"),
      },

      status: {
        type: DataTypes.ENUM(
          "open",
          "quoted",
          "assigned",
          "cancelled",
          "completed"
        ),
        defaultValue: "open",
      },
    },
    {
      tableName: "service_requests",
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  ServiceRequest.associate = (models) => {
    ServiceRequest.belongsTo(models.User, {
      foreignKey: "customer_id",
      as: "customer",
    });
  };

  return ServiceRequest;
};
