const express = require("express");
const router = express.Router();
const assessmentController = require("../controller/assessmentController");

router.post("/create", assessmentController.createAssessment);
router.get("/active", assessmentController.getActiveAssessments);
router.get("/all", assessmentController.getAllAssessments);
router.get("/:id", assessmentController.getAssessmentById);
router.patch("/publish/:id", assessmentController.publishAssessment);
router.put(["/update/:id", "/:id"], assessmentController.updateAssessment);
router.delete(["/delete/:id", "/:id"], assessmentController.deleteAssessment);

module.exports = router;
