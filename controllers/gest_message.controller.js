const db = require("../models");
const { GestMessage } = require("../models");

// Create Message
exports.createMessage = async (req, res) => {
  try {
    const { full_name, email, phone_number, message } = req.body;
console.log("message ")
    const newMessage = await GestMessage.create({
      full_name,
      email,
      phone_number,
      message
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: newMessage
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
      
    });
  }
};

// Get All Messages
exports.getAllMessages = async (req, res) => {
  try {
    const messages = await GestMessage.findAll({
      order: [["created_at", "DESC"]]
    });

    res.json({
      success: true,
      data: messages
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Message
exports.getMessageById = async (req, res) => {
  try {
    const message = await GestMessage.findByPk(req.params.id);

    if (!message) {
      return res.status(404).json({
        message: "Message not found"
      });
    }

    res.json(message);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Message
exports.deleteMessage = async (req, res) => {
  try {
    const message = await GestMessage.findByPk(req.params.id);

    if (!message) {
      return res.status(404).json({
        message: "Message not found"
      });
    }

    await message.destroy();

    res.json({
      success: true,
      message: "Message deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};