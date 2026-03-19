module.exports = (sequelize, DataTypes) => {
  const RequestResponse = sequelize.define(
    "RequestResponse",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      request_id: { type: DataTypes.INTEGER, allowNull: false },
      tradesman_id: { type: DataTypes.INTEGER, allowNull: false },
      quoted_price: { type: DataTypes.DECIMAL(10, 2) },
      message: { type: DataTypes.TEXT },
      status: { type: DataTypes.ENUM("pending", "accepted", "rejected"), defaultValue: "pending" },
    },
    { tableName: "request_responses", createdAt: "created_at", updatedAt: false }
  );

  RequestResponse.associate = (models) => {
    RequestResponse.belongsTo(models.TradesmanProfile, { foreignKey: "tradesman_id", as: "tradesman" });
    RequestResponse.belongsTo(models.ServiceRequest, { foreignKey: "request_id", as: "request" });
  };

  return RequestResponse;
};
