module.exports = (sequelize, DataTypes) => {
  const Tool = sequelize.define("tool", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    category: { type: DataTypes.STRING(50), allowNull: false },
    brand: { type: DataTypes.STRING(50), allowNull: true },
    model: { type: DataTypes.STRING(50), allowNull: true },
    serial_number: { type: DataTypes.STRING(50), unique: true, allowNull: true },
    quantity_available: { type: DataTypes.INTEGER, defaultValue: 0 },
    unit_price: { type: DataTypes.DECIMAL(10,2), allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    condition: { 
      type: DataTypes.ENUM('new','good','used','needs_repair'), 
      defaultValue: 'good' 
    },
    location: { type: DataTypes.STRING(100), allowNull: true },
    status: { 
      type: DataTypes.ENUM('available','rented','maintenance','unavailable'), 
      defaultValue: 'available' 
    },
    image_url: { type: DataTypes.STRING, allowNull: true },
  }, {
    tableName: "tools",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  });

 

  return Tool;
};