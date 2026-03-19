const { ProductPricing, Order, OrderItem, Rental,Product, ProductPayment,ProductImage } = require("../models");

// POST /api/customer/order

exports.placeOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, order_type } = req.body; // items = [{product_id, quantity, rent_start, rent_end}]
    
    if(!items || items.length === 0) return res.status(400).json({ message: "No items in order" });

    // 1️⃣ Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      const productPricing = await ProductPricing.findOne({ where: { product_id: item.product_id }});
      if(!productPricing) return res.status(400).json({ message: "Pricing not found for product " + item.product_id });

      let price = 0;
      if(order_type === "sale") price = parseFloat(productPricing.sale_price) * item.quantity;
      if(order_type === "rent") {
        const start = new Date(item.rent_start);
        const end = new Date(item.rent_end);
        const days = Math.ceil((end-start)/(1000*60*60*24))+1;
        price = parseFloat(productPricing.rent_price_per_day) * days * item.quantity;
      }
      totalAmount += price;
    }

    // 2️⃣ Create Order
    const order = await Order.create({
      user_id: userId,
      order_type,
      total_amount: totalAmount,
      order_status: "pending",
      payment_status:""
    });

    // 3️⃣ Create Order Items
    for (const item of items) {
      const productPricing = await ProductPricing.findOne({ where: { product_id: item.product_id }});
      const orderItem = await OrderItem.create({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: order_type === "sale" ? productPricing.sale_price * item.quantity : 0
      });

      // 4️⃣ If rent, create Rental info
      if(order_type === "rent") {
        await Rental.create({
          order_item_id: orderItem.id,
          rent_start: item.rent_start,
          rent_end: item.rent_end,
          rental_status: "ongoing"
        });
      }
    }

    res.json({ message: "Order placed successfully", order_id: order.id });

  } catch(err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.makePayment = async (req,res) => {
  try {
    const userId = req.user.id;
    const { order_id, amount, payment_method } = req.body;

    const order = await Order.findByPk(order_id);
    console.log(" this my order"+order_id)
    if(!order || order.user_id !== userId) return res.status(400).json({ message: "Invalid order" });

    const payment = await ProductPayment.create({
      order_id,
      amount,
      payment_method,
      payment_status: "paid",
      transaction_ref:`TXN-${Date.now()}`
    });

    // Update order status
    order.payment_status = "paid";
    await order.save();

    res.json({ message: "Payment successful", transaction_ref:payment.transaction_ref });
  } catch(err){
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const customerId = req.user.id;

    const orders = await Order.findAll({
      where: { user_id: customerId },
      order: [["created_at", "DESC"]],
      include: [
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "name"],
              include: [
                {
                  model: ProductImage,
                  as: "images",
                  attributes: ["image_url"],
                  where: { is_primary: true },
                  required: false
                }
              ]
            }
          ]
        }
      ]
    });

    const formattedOrders = orders.map(order => ({
      id: order.id,
      user_id: order.user_id,
      order_type: order.order_type,
      total_amount: order.total_amount,
      order_status: order.order_status,
      payment_status:order.payment_status,
      created_at: order.created_at.toISOString().split("T")[0],

      items: order.items.map(item => ({
        id: item.id,
        order_id: item.order_id,
        product_id: item.product_id,
        product_name: item.product?.name,
        product_image: `http://localhost:5000/${item.product?.images?.[0]?.image_url}` || null,
        quantity: item.quantity,
        price: item.price
      }))
    }));

    res.json(formattedOrders);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Find order
    const order = await Order.findByPk(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    // Check if order already cancelled
    if (order.order_status === "cancelled") {
      return res.status(400).json({
        message: "Order already cancelled",
      });
    }

    // Cannot cancel if shipped or delivered
    if (
      order.order_status === "shipped" ||
      order.order_status === "delivered"
    ) {
      return res.status(400).json({
        message: "Order cannot be cancelled after shipping",
      });
    }
     const payment = await ProductPayment.findOne({
  where: { order_id: orderId }
});
     if (payment && payment.payment_status === "paid"){
      payment.payment_status="refunded"
     await payment.save();
     }

    // Update order status
    order.order_status = "cancelled";

    // If payment already done → refund
    if (order.payment_status === "paid") {
      order.payment_status = "refunded";
    }

    await order.save();

    return res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
};