const express = require("express");
const router = express.Router();
const careerController = require("../controller/careerController");

router.post("/create", careerController.createCareer);
router.get("/active", careerController.getAllCareers);
router.get("/all", careerController.getAllCareers);
router.get("/featured", careerController.getFeaturedCareers);
router.get("/search", careerController.searchCareers);
router.get("/:id", careerController.getCareerById);
router.put(["/update/:id", "/:id"], careerController.updateCareer);
router.delete(["/delete/:id", "/:id"], careerController.deleteCareer);

module.exports = router;
