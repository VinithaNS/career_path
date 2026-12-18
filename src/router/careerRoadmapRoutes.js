const express = require("express");
const router = express.Router();
const careerRoadmapController = require("../controller/careerRoadmapController");

router.post("/create", careerRoadmapController.createRoadmap);
router.get("/all", careerRoadmapController.getAllRoadmaps);
router.get("/by-title", careerRoadmapController.getRoadmapByTitle);
router.get("/career/:careerId", careerRoadmapController.getRoadmapByCareerId);
router.get("/:id", careerRoadmapController.getRoadmapById);
router.put(["/update/:id", "/:id"], careerRoadmapController.updateRoadmap);
router.delete(
  ["/delete/:id", "/delete/:id", "/:id"],
  careerRoadmapController.deleteRoadmap
);

module.exports = router;
