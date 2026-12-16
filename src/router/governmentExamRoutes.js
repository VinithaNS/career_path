const express = require("express");
const router = express.Router();
const governmentExamController = require("../controller/governmentExamController");

router.post("/create", governmentExamController.createExam);
router.get("/active", governmentExamController.getAllExams);
router.get("/all", governmentExamController.getAllExams);
router.get("/search", governmentExamController.searchExams);
router.get("/:id", governmentExamController.getExamById);
router.put(["/update/:id", "/:id"], governmentExamController.updateExam);
router.delete(["/delete/:id", "/:id"], governmentExamController.deleteExam);

module.exports = router;
