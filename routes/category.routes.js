const express = require("express");
const router = express.Router();
const catController = require("../controllers/category.controller");

router.get("/", catController.getCategories);
router.post("/", catController.createCategory);
router.get("/:id", catController.getCategoryById);

router.get("/:id/products",catController.getProductsByCategory);
router.get("/categories/:id/details", catController.getCategoryWithProducts);
router.get("/categories/:id/tree", catController.getCategoryTreeWithProducts);

module.exports = router;

// 