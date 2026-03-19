const { Tools, Rental } = require('../models');

// Get all tools
exports.getAllTools = async (req, res) => {

  try {
    const tools = await Tools.findAll({
      attributes: ["id", "name", "unit_price", "status", "image_url"],
    });

    // frontend format convert
    const formattedTools = tools.map((tool) => ({
      id: tool.id,
      name: tool.name,
      price: tool.unit_price,
      status: tool.status,
      image: tool.image_url,
    }));

    res.status(200).json(formattedTools);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error fetching tools",
      error: error.message,
    });
  }
};

exports.getToolById = async (req, res) => {
  try {
    const { id } = req.params;

    const tool = await Tools.findByPk(id);

    if (!tool) {
      return res.status(404).json({
        message: "Tool not found",
      });
    }

    const formattedTool = {
      id: tool.id,
      name: tool.name,
      category: tool.category,
      brand: tool.brand,
      model: tool.model,
      price: tool.unit_price,
      quantity: tool.quantity_available,
      status: tool.status,
      description: tool.description,
      condition: tool.condition,
      location: tool.location,
      image: tool.image_url,
    };

    res.status(200).json(formattedTool);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error fetching tool",
      error: error.message,
    });
  }
};

exports.createRental = async (req, res) => {
  try {
    const { rent_start, rent_end, notes } = req.body;
    const { id } = req.params;
     const userId = req.user.id;
    // check tool exists
    console.log(id)
    const tool = await Tools.findByPk(id);

    if (!tool) {
      return res.status(404).json({
        message: "Tool not found",
      });
    }

    // check availability
    if (tool.quantity_available <= 0) {
      return res.status(400).json({
        message: "Tool not available for rent",
      });
    }

    // create rental
    const rental = await Rental.create({
      tool_id:id,
      user_id:userId,
      rent_start,
      rent_end,
      payment_status: "pending",
      rental_status: "booked",
      notes,
    });

    // reduce tool quantity
    await tool.update({
      quantity_available: tool.quantity_available - 1,
    });

    res.status(201).json({
      message: "Rental booked successfully",
      rental,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error creating rental",
      error: error.message,
    });
  }
};
exports.returnTool = async (req, res) => {

  try {

    const { rentalId } = req.params;

    const rental = await Rental.findByPk(rentalId);

    if (!rental) {
      return res.status(404).json({ message: "Rental not found" });
    }

    rental.returned_date = new Date();

    // late check
    if (new Date() > rental.rent_end) {

      const daysLate = Math.ceil(
        (new Date() - new Date(rental.rent_end)) / (1000 * 60 * 60 * 24)
      );

      rental.late_fee = daysLate * 10;
      rental.rental_status = "late";

    } else {

      rental.rental_status = "returned";

    }

    await rental.save();

    // increase tool quantity
    const tool = await Tool.findByPk(rental.tool_id);
    tool.quantity_available += 1;
    await tool.save();

    res.json({
      message: "Tool returned successfully",
      rental
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }

};

