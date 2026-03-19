const express = require("express");
const router = express.Router();
const Controller = require("../controllers/toolController");
const authMiddleware = require("../middlewares/auth.middleware");
// GET tools
router.get("/", Controller.getAllTools);
router.get("/:id", Controller.getToolById);
router.post("/rent/:id",authMiddleware, Controller.createRental);


module.exports = router;