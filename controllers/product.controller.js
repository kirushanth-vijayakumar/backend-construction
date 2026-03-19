const { Product, Category, ProductPricing, ProductInventory, ProductImage, Order, OrderItem, Rental, Payment, User,sequelize } = require("../models");



// exports.getCategories = async (req, res) => {
//   try {
//     const categories = await Category.findAll({
//       attributes: ["id","name","type","parent_id"],
//       where: { type: "material" } // or "tool"
//     });
//     res.json(categories);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server Error" });
//   }
// };

exports.createProduct = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const {
      category_id,
      name,
      description,
      product_type,
      unit,
      brand,
    } = req.body;

    // parse JSON fields
    const pricing = req.body.pricing ? JSON.parse(req.body.pricing) : null;
    const inventory = req.body.inventory ? JSON.parse(req.body.inventory) : null;
    // 1️⃣ Create product
    const product = await Product.create(
      {
        category_id,
        name,
        description,
        product_type,
        unit,
        brand
      },
      { transaction: t }
    );

    // 2️⃣ Pricing
    if (pricing) {
      await ProductPricing.create(
        {
          product_id: product.id,
          ...pricing
        },
        { transaction: t }
      );
    }
console.log("count"+inventory.total)
    // 3️⃣ Inventory
    if (inventory) {
      await ProductInventory.create(
        {
          product_id: product.id,
          total_quantity: inventory.total,
          available_quantity: inventory.total
        },
        { transaction: t }
      );
    }

    // 4️⃣ Images (from multer)
    if (req.files && req.files.length > 0) {
      const imageData = req.files.map((file, index) => ({
        product_id: product.id,
        image_url: file.path.replace(/\\/g, "/"), // windows fix
        is_primary: index === 0
      }));

      await ProductImage.bulkCreate(imageData, { transaction: t });
    }

    await t.commit();

    res.status(201).json({
      message: "Product created successfully",
      product_id: product.id
    });

  } catch (err) {
    await t.rollback();
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
exports.getAllProducts = async (req, res) => {
  try {

    const products = await Product.findAll({
      where: { is_active: true },
      include: [
        { model: Category, as: "category", attributes: ["name"] },
        { model: ProductPricing, as: "pricing" },
        { model: ProductInventory, as: "inventory" },
        { 
          model: ProductImage, 
          as: "images", 
          where: { is_primary: true }, 
          required: false 
        }
      ]
    });

    const formattedProducts = products.map(p => ({

      id: p.id,

      name: p.name,

      category: p.category?.name || null,

      product_type: p.product_type,

      price: p.pricing?.[0]?.sale_price || p.pricing?.[0]?.rent_price_per_day || 0,

      sale_price: p.pricing?.[0]?.sale_price || null,

      rent_price_per_day: p.pricing?.[0]?.rent_price_per_day || null,

      stock: p.inventory?.[0]?.available_quantity ,

      image: p.images?.[0]?.image_url 
        ? `http://localhost:5000/${p.images[0].image_url}`
        : null

    }));

    res.json(formattedProducts);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const productId = req.params.id;

    const product = await Product.findOne({
      where: { id: productId },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
        {
          model: ProductPricing,
          as: "pricing",
        },
        {
          model: ProductInventory,
          as: "inventory",
        },
        {
          model: ProductImage,
          as: "images",
          attributes: ["id", "image_url"],
          required: false,
        },
      ],
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 🔥 Single object format
    const formattedProduct = {
      id: product.id,
      name: product.name,
      description: product.description,
      product_type: product.product_type,

      category_id: product.category?.id || null,
      category: product.category?.name || null,

      sale_price: product.pricing?.[0]?.sale_price || null,
      rent_price_per_day: product.pricing?.[0]?.rent_price_per_day || null,

      stock: product.inventory?.[0]?.available_quantity || 0,

      unit: product.unit,
      brand: product.brand,

      // images மட்டும் array
      images: product.images?.map(img => ({
        id: img.id,
        image: `http://localhost:5000/${img.image_url}`
      })) || []
    };

    res.json(formattedProduct);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

