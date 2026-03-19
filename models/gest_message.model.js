module.exports = (sequelize, DataTypes) => {
  const Gest_Message = sequelize.define("gest_message", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    full_name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false },
    phone_number: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: { type: DataTypes.STRING(250), allowNull: false },
  },{
    tableName: "gest_message",
    createdAt: "created_at",
    updatedAt: false
  });

  return Gest_Message;
};