const express = require("express");
const router = express.Router();
const eleventhGroupController = require("../controller/eleventhGroupController");

router.get("/active", eleventhGroupController.getActiveEleventhGroups);
router.get("/all", eleventhGroupController.getAllGroups);

router.post("/create", eleventhGroupController.createGroup);
router.get(
  "/category/:categoryId",
  eleventhGroupController.getGroupsByCategory
);
router.get("/:id", eleventhGroupController.getGroupById);
router.put("/update/:id", eleventhGroupController.updateGroup);
router.delete("/delete/:id", eleventhGroupController.deleteGroup);

module.exports = router;
