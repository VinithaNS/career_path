const express = require("express");
const router = express.Router();
const assessmentQuestionController = require("../controller/assessmentQuestionController");

router.post("/create", assessmentQuestionController.createQuestion);
router.get("/all", assessmentQuestionController.getAllQuestions);
router.get(
  "/assessment/:assessmentId",
  assessmentQuestionController.getQuestionsByAssessmentId
);
router.get("/:id", assessmentQuestionController.getQuestionById);
router.put(
  ["/update/:id", "/:id"],
  assessmentQuestionController.updateQuestion
);
router.delete(
  ["/delete/:id", "/:id"],
  assessmentQuestionController.deleteQuestion
);

module.exports = router;
