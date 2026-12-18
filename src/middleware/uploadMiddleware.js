const fs = require("fs");
const multer = require("multer");
const path = require("path");

const avatarUploadDir = path.resolve(__dirname, "..", "..", "uploads", "avatars");
fs.mkdirSync(avatarUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(avatarUploadDir, { recursive: true });
    cb(null, avatarUploadDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || "user";
    const ext = path.extname(file.originalname || "") || ".png";
    const uniqueName = `${userId}-${Date.now()}${ext}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, or WEBP images are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

upload.uploadAvatarMiddleware = (req, res, next) => {
  upload.single("avatar")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message:
          err.code === "LIMIT_FILE_SIZE"
            ? "Image size must be 5MB or less"
            : err.message || "Avatar upload failed"
      });
    }
    return next();
  });
};

module.exports = upload;
