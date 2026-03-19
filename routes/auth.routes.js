const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken")
const controller = require("../controllers/auth.controller");
const uploadImage = require("../middlewares/upload");
const authMiddleware = require("../middlewares/auth.middleware");
router.post("/login", controller.login);
router.post(
  "/register",
  (req, res, next) => {
    req.uploadFolder = "profile"; // images → uploads/profile
    next(); 
  },
  uploadImage().single("profile_image"), // field name = image
  controller.register
);
router.get("/check-auth", (req, res) => {
  const token = req.cookies.token;

  if (!token) return res.json({ loggedIn: false });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.json({ loggedIn: false });

    res.json({
      loggedIn: true,
      role: decoded.role,
      email: decoded.email
    });
  });
});
router.post("/forgot-password",controller.forgotPass );

router.post("/verify-otp", controller.verifyOtp);

router.post("/reset-password", controller.resetPassword);
router.get("/me", authMiddleware, controller.getUserDetails);
module.exports = router;

router.post("/logout", (req, res) => {
  // Cookie clear
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // HTTPS only on prod
    sameSite: "strict",
  });

  res.json({ message: "Logged out successfully" });
});

router.put(
  "/profile",
  authMiddleware,
  uploadImage().single("profile_image"),
  controller.updateProfile
);

router.post(
  "/tradesman-register",
  (req, res, next) => {
    req.uploadFolder = "profile"; // images → uploads/profile
    next(); 
  },
  uploadImage().single("profile_image"), // field name = image
  controller.registerTradesman
);
