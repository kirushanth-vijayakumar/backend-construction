const express = require("express");
const router = express.Router();
const messageController = require("../controllers/gest_message.controller");

router.post("/create", messageController.createMessage);
router.get("/", messageController.getAllMessages);
router.get("/:id", messageController.getMessageById);
router.delete("/:id", messageController.deleteMessage);

module.exports = router;