module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define("Category", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    type: { type: DataTypes.ENUM("material","tool"), allowNull: false },
    parent_id: { type: DataTypes.INTEGER }
  },{
    tableName: "categories",
    createdAt: "created_at",
    updatedAt: false
  });

  Category.associate = models => {
    Category.hasMany(models.Product, { foreignKey: "category_id",as: "products", });
  };
   Category.associate = (models) => {
    Category.hasMany(models.Category, {
      foreignKey: "parent_id",
      as: "children",   // 👈 this alias
    });

    Category.belongsTo(models.Category, {
      foreignKey: "parent_id",
      as: "parent",
    });
  };
  return Category;
};
