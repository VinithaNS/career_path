const express = require("express");
const router = express.Router();
const eleventhGroupController = require("../controller/eleventhGroupController");

router.post("/create", eleventhGroupController.createGroup);
router.get("/all", eleventhGroupController.getAllGroups);
router.get(
  "/category/:categoryId",
  eleventhGroupController.getGroupsByCategory
);
router.get("/:id", eleventhGroupController.getGroupById);
router.put(["/update/:id", "/:id"], eleventhGroupController.updateGroup);
router.delete(["/delete/:id", "/:id"], eleventhGroupController.deleteGroup);

module.exports = router;
