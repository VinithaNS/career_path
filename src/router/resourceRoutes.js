const express = require("express");
const router = express.Router();
const resourceController = require("../controller/resourceController");

router.post("/create", resourceController.createResource);
router.get("/active", resourceController.getAllResources);
router.get("/all", resourceController.getAllResources);
router.get("/featured", resourceController.getFeaturedResources);
router.get("/category/:categoryId", resourceController.getResourcesByCategory);
router.get("/:id", resourceController.getResourceById);
router.put(["/update/:id", "/:id"], resourceController.updateResource);
router.delete(["/delete/:id", "/:id"], resourceController.deleteResource);

module.exports = router;
