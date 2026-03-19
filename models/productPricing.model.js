module.exports = (sequelize, DataTypes) => {
  const ProductPricing = sequelize.define("ProductPricing", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    product_id: DataTypes.INTEGER,
    sale_price: DataTypes.DECIMAL(10,2),
    rent_price_per_day: DataTypes.DECIMAL(10,2),
    rent_price_per_week: DataTypes.DECIMAL(10,2),
    rent_price_per_month: DataTypes.DECIMAL(10,2),
    security_deposit: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 }
  },{
    tableName: "product_pricing",
    timestamps: false
  });

  return ProductPricing;
};
