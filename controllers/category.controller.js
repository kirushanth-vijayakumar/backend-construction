const { Category } = require("../models");
const Sequelize = require("sequelize");
const Op = Sequelize.Op;

exports.getCategories = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { where: { type } } : {};
    
    const categories = await Category.findAll({
      attributes: ["id", "name", "type", "parent_id"],
      ...filter,
      order: [["name", "ASC"]]
    });
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error fetching categories" });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, type, parent_id } = req.body;
    const category = await Category.create({ name, type, parent_id });
    res.status(201).json(category);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: ["children"] // Assuming self-referential association
    });
    if (!category) return res.status(404).json({ message: "Not found" });
    res.json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.getCategoryWithProducts = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        {
          model: Product,
          as: "products",
          include: [
            { model: ProductPricing },
            { model: ProductInventory },
            {
              model: ProductImage,
              where: { is_primary: true },
              required: false
            }
          ]
        }
      ]
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


exports.getCategoryTreeWithProducts = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: "children",
          include: [
            {
              model: Product,
              as: "products",
              include: [
                { model: ProductPricing },
                { model: ProductInventory }
              ]
            }
          ]
        },
        {
          model: Product,
          as: "products"
        }
      ]
    });

    res.json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProductsByCategory = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: {
        category_id: req.params.id,
        is_active: true
      },
      include: [
        { model: ProductPricing },
        { model: ProductInventory },
        {
          model: ProductImage,
          where: { is_primary: true },
          required: false
        }
      ]
    });

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
