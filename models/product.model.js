module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define("Product", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    category_id: DataTypes.INTEGER,
    name: DataTypes.STRING(150),
    description: DataTypes.TEXT,
    product_type: DataTypes.ENUM("sale","rent","both"),
    unit: DataTypes.STRING(50),
    brand: DataTypes.STRING(100),
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true }
  },{
    tableName: "products",
    createdAt: "created_at",
    updatedAt: false
  });

  Product.associate = (models) => {
    Product.belongsTo(models.Category, {
      foreignKey: "category_id",
      as: "category", // ✅ Alias
    });

    Product.hasMany(models.ProductPricing, {
      foreignKey: "product_id",
      as: "pricing",
    });

    Product.hasMany(models.ProductInventory, {
      foreignKey: "product_id",
      as: "inventory",
    });

    Product.hasMany(models.ProductImage, {
      foreignKey: "product_id",
      as: "images",
    });
  };

  return Product;
};
