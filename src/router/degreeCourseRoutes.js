const express = require("express");
const router = express.Router();
const degreeCourseController = require("../controller/degreeCourseController");

router.post("/create", degreeCourseController.createCourse);
router.get("/active", degreeCourseController.getAllCourses);
router.get("/all", degreeCourseController.getAllCourses);
router.get("/search", degreeCourseController.searchCourses);
router.get("/by-name", degreeCourseController.getCourseByName);
router.get(
  "/category/:categoryId",
  degreeCourseController.getCoursesByCategory
);
router.get(
  "/category-name/:categoryName",
  degreeCourseController.getCoursesByCategoryName
);
router.get("/:id", degreeCourseController.getCourseById);
router.put(["/update/:id", "/:id"], degreeCourseController.updateCourse);
router.delete(["/delete/:id", "/:id"], degreeCourseController.deleteCourse);

module.exports = router;
