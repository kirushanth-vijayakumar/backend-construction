const {
  User,
  Order,
  ProductPayment,
  Rental,
  Sequelize,
  TradesmanProfile,
  Booking,
  Category,
  ProductImage,
  ProductInventory,
  ProductPricing,
  Product,
} = require("../models");
const { Op } = Sequelize;
const {
  calcPercentage,
  formatChange,
  timeAgo,
} = require("../utils/stats.utils");
exports.getAdminDashboardStats = async (req, res) => {
  try {
    // 📅 Current & last month
    const startOfMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    );

    const startOfLastMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() - 1,
      1
    );

    // 1️⃣ Total Users
    const totalUsers = await User.count({
      where: { status: "active" },
    });

    const lastMonthUsers = await User.count({
      where: {
        status: "active",
        createdAt: { [Op.lt]: startOfMonth },
      },
    });

    const userChange = calcPercentage(totalUsers, lastMonthUsers);

    // 2️⃣ Total Orders
    const totalOrders = await Order.count();

    const lastMonthOrders = await Order.count({
      where: {
        created_at: { [Op.lt]: startOfMonth },
      },
    });

    const orderChange = calcPercentage(totalOrders, lastMonthOrders);

    // 3️⃣ Active Rentals
    const activeRentals = await Rental.count({
      where: { rental_status: "ongoing" },
    });

    const lastMonthActiveRentals = await Rental.count({
      where: {
        rental_status: "ongoing",
        rent_start: { [Op.lt]: startOfMonth },
      },
    });

    const rentalChange = calcPercentage(activeRentals, lastMonthActiveRentals);

    // 4️⃣ Monthly Revenue
    const monthlyRevenue =
      (await ProductPayment.sum("amount", {
        where: {
          payment_status: "paid",
          created_at: { [Op.gte]: startOfMonth },
        },
      })) || 0;

    const lastMonthRevenue =
      (await ProductPayment.sum("amount", {
        where: {
          payment_status: "paid",
          created_at: {
            [Op.between]: [startOfLastMonth, startOfMonth],
          },
        },
      })) || 0;

    const revenueChange = calcPercentage(monthlyRevenue, lastMonthRevenue);

    // 📦 Response
    res.json([
      {
        label: "Total Users",
        value: totalUsers.toLocaleString(),
        change: formatChange(userChange),
        color: "blue",
      },
      {
        label: "Total Orders",
        value: totalOrders.toLocaleString(),
        change: formatChange(orderChange),
        color: "green",
      },
      {
        label: "Active Rentals",
        value: activeRentals.toLocaleString(),
        change: formatChange(rentalChange),
        color: "purple",
      },
      {
        label: "Monthly Revenue",
        value: `₹${monthlyRevenue.toLocaleString()}`,
        change: formatChange(revenueChange),
        color: "amber",
      },
    ]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getLast6MonthsRevenue = async (req, res) => {
  try {
    // 📅 Today
    const now = new Date();

    // 📅 6 months ago
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    // 🔍 Query
    const revenueData = await ProductPayment.findAll({
      attributes: [
        [Sequelize.fn("MONTH", Sequelize.col("created_at")), "month"],
        [Sequelize.fn("SUM", Sequelize.col("amount")), "total"],
      ],
      where: {
        payment_status: "paid",
        created_at: {
          [Op.gte]: sixMonthsAgo,
        },
      },
      group: [Sequelize.fn("MONTH", Sequelize.col("created_at"))],
      order: [[Sequelize.fn("MONTH", Sequelize.col("created_at")), "ASC"]],
      raw: true,
    });

    // 🗓 Month names
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // 🧱 Prepare last 6 months skeleton
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(now.getMonth() - i);

      const monthIndex = date.getMonth() + 1;
      const found = revenueData.find((r) => r.month === monthIndex);

      result.push({
        name: months[monthIndex - 1],
        value: found ? Number(found.total) : 0,
      });
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getOrderRentalComposition = async (req, res) => {
  try {
    // 🔢 Orders (Sales)
    const ordersCount = await Order.count({
      where: { order_type: "sale" },
    });

    // 🔧 Rentals
    const rentalsCount = await Order.count({
      where: { order_type: "rent" },
    });

    res.json([
      {
        name: "Orders",
        value: ordersCount,
        color: "#f97316",
      },
      {
        name: "Rentals",
        value: rentalsCount,
        color: "#3b82f6",
      },
    ]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getRecentActivities = async (req, res) => {
  try {
    const activities = await Order.findAll({
      limit: 10,
      order: [["created_at", "DESC"]],
      include: [
        {
          model: User,
          as: "customer",
          attributes: ["id", "first_name", "last_name"],
        },
      ],
    });
    console.log("this my activitie" + activities);
    const formatted = activities.map((a) => ({
      action: a.id,
      user: `${a.customer.first_name} ${a.customer.last_name}`,
      status: a.status,
      date: timeAgo(a.created_at),
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      where: { role: { [Op.ne]: "admin" } }, // Exclude admins
      attributes: {
        exclude: [
          "password",
          "reset_otp",
          "reset_otp_expires",
          "login_failed_attempts",
        ],
      },
      order: [["createdAt", "DESC"]],
    });

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    // Exclude admins
    const user = await User.findOne({
      where: { id: userId, role: { [Op.ne]: "admin" } },
      attributes: {
        exclude: [
          "password",
          "reset_otp",
          "reset_otp_expires",
          "login_failed_attempts",
        ],
      },
      include: [
        {
          model: TradesmanProfile,
          as: "tradesmanProfile",
        },
      ],
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 2️⃣ Block / Unblock User
exports.toggleBlockUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findByPk(userId);
    if (!user || user.role === "admin")
      return res
        .status(404)
        .json({ message: "User not found or cannot block admin" });

    // Toggle status
    const newStatus = user.status === "active" ? "blocked" : "active";
    user.status = newStatus;
    await user.save();

    res.json({ message: `User ${newStatus} successfully`, status: newStatus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 3️⃣ Delete User
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findByPk(userId);
    if (!user || user.role === "admin")
      return res
        .status(404)
        .json({ message: "User not found or cannot delete admin" });

    await user.destroy();

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAllTradesmenStats = async (req, res) => {
  try {
    // 1️⃣ Get all tradesmen profiles along with user details
    const tradesmen = await TradesmanProfile.findAll({
      include: [
        {
          model: User,
          as: "user",
          attributes: [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "status",
            "profile_image",
          ],
        },
      ],
    });

    // 2️⃣ Map through tradesmen to calculate completed jobs
    const tradesmenStats = await Promise.all(
      tradesmen.map(async (t) => {
        // Count completed jobs = bookings with status 'paid'
        const completedJobs = await Booking.count({
          where: {
            tradesman_id: t.id,
            status: "paid",
          },
        });

        // Total earnings = sum of final_price where status = 'paid'
        const totalEarningsData = await Booking.findOne({
          where: {
            tradesman_id: t.id,
            status: "paid",
          },
          attributes: [
            [
              Booking.sequelize.fn("SUM", Booking.sequelize.col("final_price")),
              "totalEarnings",
            ],
          ],
          raw: true,
        });

        const totalEarnings = totalEarningsData.totalEarnings || 0;

        return {
          tradesmanId: t.id,
          name: `${t.user.first_name} ${t.user.last_name}`,
          email: t.user.email,
          image: t.user.profile_image,
          phone: t.user.phone_number,
          tradeType: t.trade_type,
          verificationStatus: t.verified ? "VERIFIED" : "PENDING",
          status: t.user.status,
          rating: t.rating || 0, // if you track rating separately
          completedJobs,
          totalEarnings,
        };
      })
    );

    res.json(tradesmenStats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.approveTradesman = async (req, res) => {
  try {
    const { id } = req.params;

    const tradesman = await TradesmanProfile.findByPk(id);

    if (!tradesman) {
      return res.status(404).json({
        success: false,
        message: "Tradesman not found",
      });
    }

    if (tradesman.verified !== false) {
      return res.status(400).json({
        success: false,
        message: "Tradesman already processed " + tradesman.verified,
      });
    }

    tradesman.verified = true;
    tradesman.status = "ACTIVE";

    await tradesman.save();

    return res.json({
      success: true,
      message: "Tradesman approved successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
exports.rejectTradesman = async (req, res) => {
  try {
    const { id } = req.params;

    const tradesman = await TradesmanProfile.findByPk(id);

    if (!tradesman) {
      return res.status(404).json({
        success: false,
        message: "Tradesman not found",
      });
    }

    if (tradesman.verified !== true) {
      return res.status(400).json({
        success: false,
        message: "Tradesman already processed " + tradesman.verified,
      });
    }

    tradesman.verified = false;

    await tradesman.save();

    return res.json({
      success: true,
      message: "Tradesman approved successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getAllCategories = async (req, res) => {
  const categories = await Category.findAll({
    order: [["created_at", "DESC"]],
  });
  res.json(categories);
};

// Create category
exports.createCategory = async (req, res) => {
  const { name, type } = req.body;

  const category = await Category.create({
    name,
    type,
  });

  res.json({ success: true, category });
};

// Update category
exports.updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description, status } = req.body;

  await Category.update({ name, description, status }, { where: { id } });

  res.json({ success: true, message: "Category updated" });
};

// Delete category
exports.deleteCategory = async (req, res) => {
  await Category.destroy({ where: { id: req.params.id } });
  res.json({ success: true, message: "Category deleted" });
};
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [["created_at", "DESC"]],
      include: [
        { model: Category, as: "category", attributes: ["name", "id"] }, // match alias
        { model: ProductPricing, as: "pricing" }, // match alias
        { model: ProductInventory, as: "inventory" }, // match alias
        {
          model: ProductImage,
          as: "images",
          where: { is_primary: true },
          required: false,
        }, // match alias
      ],
    });

    // 🔄 TRANSFORM DATA FOR FRONTEND
    const formattedProducts = products.map((p) => ({
      id: p.id,
      categoryId: p.category.id,
      name: p.name,
      description: p.description,
      productType: p.product_type, // SALE | RENT | BOTH
      images: p.images?.length ? p.images.map((img) => img.image_url) : [],
      status: p.is_active ? "ACTIVE" : "INACTIVE",

      // Pricing
      salePrice: p.pricing[0]?.sale_price,
      rentPricePerDay: p.pricing[0]?.rent_price_per_day || null,

      // Inventory (optional if UI needs)

      inventory: {
        productId: p.inventory[0].id,
        totalQuantity: p.inventory[0].total_quantity,
        availableQuantity: p.inventory[0].available_quantity,
        reservedQuantity: p.inventory[0].damaged_quantity,
      },
    }));

    res.json(formattedProducts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  const { id } = req.params;

  await Product.update(req.body, { where: { id } });

  res.json({ success: true, message: "Product updated" });
};

// Toggle ACTIVE / INACTIVE
exports.toggleProductStatus = async (req, res) => {
  const product = await Product.findByPk(req.params.id);

  product.status = product.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
  await product.save();

  res.json({ success: true, status: product.status });
};

// Delete product
exports.deleteProduct = async (req, res) => {
  await Product.destroy({ where: { id: req.params.id } });
  res.json({ success: true, message: "Product deleted" });
};

// Update inventory stock
exports.updateInventory = async (req, res) => {
  const { productId } = req.params;
  const { totalQuantity } = req.body;

  const inventory = await Inventory.findOne({
    where: { product_id: productId },
  });

  if (!inventory) {
    return res.status(404).json({ message: "Inventory not found" });
  }

  const reserved = inventory.reserved_quantity;
  const available = totalQuantity - reserved;

  inventory.total_quantity = totalQuantity;
  inventory.available_quantity = available < 0 ? 0 : available;

  await inventory.save();

  res.json({ success: true, inventory });
};
exports.getInventory = async (req, res) => {
  

  const inventory = await ProductInventory.findAll({
    
  });

  if (!inventory) {
    return res.status(404).json({ message: "Inventory not found" });
  }

  res.json( inventory );
};