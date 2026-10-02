const express = require("express");
const router = express.Router();
const {
  getTopCompanies,
  createCompany,
  createBulkCompanies,
  updateCompany,
  deleteCompany
} = require("../controller/topCompanyController");

router.get("/all", getTopCompanies);
router.post("/create", createCompany);
router.post("/bulk", createBulkCompanies);
router.put("/update/:id", updateCompany);
router.delete("/delete/:id", deleteCompany);

module.exports = router;
