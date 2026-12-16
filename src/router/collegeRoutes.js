const express = require("express");
const router = express.Router();
const collegeController = require("../controller/collegeController");

router.post("/create", collegeController.createCollege);
router.get("/active", collegeController.getAllColleges);
router.get("/all", collegeController.getAllColleges);
router.get("/search", collegeController.searchColleges);
router.get("/state/:state", collegeController.getCollegesByState);
router.get("/city/:city", collegeController.getCollegesByCity);
router.get("/:id", collegeController.getCollegeById);
router.put(["/update/:id", "/:id"], collegeController.updateCollege);
router.delete(["/delete/:id", "/:id"], collegeController.deleteCollege);

module.exports = router;
