const express = require("express");
const router = express.Router();
const {
  getAllDiplomaCourses,
  getDiplomaCategoriesSummary,
  getDiplomasByCategory,
  getDiplomaCourseById,
  createDiplomaCourse,
  createBulkDiplomaCourses,
  updateDiplomaCourse,
  deleteDiplomaCourse
} = require("../controller/diplomaCourseController");

router.get("/active", getAllDiplomaCourses);
router.get("/all", getAllDiplomaCourses);
router.get("/search", getAllDiplomaCourses);
router.get("/categories", getDiplomaCategoriesSummary);
router.get("/category/:categoryName", getDiplomasByCategory);
router.post("/create", createDiplomaCourse);
router.post("/bulk", createBulkDiplomaCourses);
router.get("/:id", getDiplomaCourseById);
router.put(["/update/:id", "/:id"], updateDiplomaCourse);
router.delete(["/delete/:id", "/:id"], deleteDiplomaCourse);

module.exports = router;
