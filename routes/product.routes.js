const express = require("express");
const router = express.Router();
const authMiddleware= require("../middlewares/auth.middleware");
const Controller = require("../controllers/product.controller");
const uploadImage = require("../middlewares/upload");



router.post(
  "/",
  (req, res, next) => {
    req.uploadFolder = "products"; // uploads/products/
    next();
  },
  uploadImage({ size: 5 * 1024 * 1024 }).array("images", 5), // max 5 images
Controller.createProduct
);


router.get("/getAllProduct",Controller.getAllProducts)
router.get("/:id",Controller.getProductById)
module.exports = router;