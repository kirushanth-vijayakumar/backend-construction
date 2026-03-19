const multer = require("multer");
const path = require("path");
const fs = require("fs");

// dynamic storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = req.uploadFolder || "others";
    const uploadPath = `uploads/${folder}`;

    // folder not exists → create
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

// file filter (images only)
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Only image files allowed"));
  }
};

// factory function
const uploadImage = (options = {}) => {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: options.size || 2 * 1024 * 1024 // default 2MB
    }
  });
};

module.exports = uploadImage;
