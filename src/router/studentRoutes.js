const express = require("express");
const router = express.Router();
const studentController = require("../controller/studentController");
const auth = require("../middleware/authMiddleware");

router.post("/create", auth, studentController.createStudent);
router.get("/me", auth, studentController.getMyProfile);
router.get("/:id", auth, studentController.getStudentById);
router.put(["/update/:id", "/:id"], auth, studentController.updateStudent);
router.delete(["/delete/:id", "/:id"], auth, studentController.deleteStudent);

module.exports = router;
