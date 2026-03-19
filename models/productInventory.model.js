module.exports = (sequelize, DataTypes) => {
  return sequelize.define("ProductInventory", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    product_id: DataTypes.INTEGER,
    total_quantity: DataTypes.INTEGER,
    available_quantity: DataTypes.INTEGER,
    damaged_quantity: { type: DataTypes.INTEGER, defaultValue: 0 }
  },{
    tableName: "product_inventory",
    updatedAt: false,
    createdAt: "last_updated"
  });
};
