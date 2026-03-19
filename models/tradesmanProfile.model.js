module.exports = (sequelize, DataTypes) => {
  const TradesmanProfile = sequelize.define(
    "TradesmanProfile",
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      trade_type: {
        type: DataTypes.ENUM("plumber", "electrician", "carpenter", "builder"),
        allowNull: false,
      },
      experience_years: { type: DataTypes.INTEGER, allowNull: false },
      location: { type: DataTypes.STRING(100) },
      base_rate: { type: DataTypes.DECIMAL(10, 2) },
      verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    },
    { tableName: "tradesmen_profiles", timestamps: false }
  );

  TradesmanProfile.associate = (models) => {
    TradesmanProfile.belongsTo(models.User, { foreignKey: "user_id", as: "user", onDelete: "CASCADE" });
    TradesmanProfile.hasMany(models.RequestResponse, { foreignKey: "tradesman_id", as: "responses" });
  };

  return TradesmanProfile;
};
