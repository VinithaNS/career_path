const express = require("express");
const router = express.Router();
const studentController = require("../controller/studentController");
const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Static routes must always be registered before parameterised /:id routes
router.post("/create", auth, studentController.createStudent);
router.get("/me", auth, studentController.getMyProfile);
router.put("/update", auth, studentController.updateMyUserProfile);
router.put("/profile", auth, studentController.updateMyUserProfile);
router.post(
  "/upload-avatar",
  auth,
  upload.uploadAvatarMiddleware,
  studentController.uploadAvatar
);

router.get("/:id", auth, studentController.getStudentById);
router.put("/update/:id", auth, studentController.updateStudent);
router.put("/:id", auth, studentController.updateStudent);
router.delete("/delete/:id", auth, studentController.deleteStudent);
router.delete("/:id", auth, studentController.deleteStudent);

module.exports = router;
