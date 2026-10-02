const TopCompany = require("../model/career/topCompanyModel");

// 1. Create a single company
exports.createCompany = async (req, res) => {
  try {
    const {
      rank,
      name,
      sector,
      keyJobRoles,
      requiredSkills,
      qualifications,
      careersUrl,
      marketCapCategory,
      logoUrl
    } = req.body;

    if (!rank || !name || !sector) {
      return res.status(400).json({
        success: false,
        message: "Rank, Name, and Sector are required fields."
      });
    }

    const existingCompany = await TopCompany.findOne({
      $or: [{ rank }, { name: name.trim() }]
    });
    if (existingCompany) {
      return res.status(409).json({
        success: false,
        message: "A company with this rank or name already exists."
      });
    }

    const company = await TopCompany.create(req.body);

    res.status(201).json({
      success: true,
      message: "Company added successfully",
      data: company
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Create multiple companies in bulk (JSON array)
exports.createBulkCompanies = async (req, res) => {
  try {
    const companies = req.body;

    if (!Array.isArray(companies) || companies.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a non-empty array of companies."
      });
    }

    const inserted = await TopCompany.insertMany(companies, { ordered: false });

    res.status(201).json({
      success: true,
      message: `${inserted.length} companies inserted successfully`,
      data: inserted
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. Get companies with pagination & filtering
exports.getTopCompanies = async (req, res) => {
  try {
    const { sector, search, qualification, page = 1, limit = 20 } = req.query;
    const query = {};

    if (sector && sector !== "All") {
      query.sector = sector;
    }

    if (qualification) {
      query.qualifications = { $regex: qualification, $options: "i" };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { keyJobRoles: { $regex: search, $options: "i" } },
        { requiredSkills: { $regex: search, $options: "i" } }
      ];
    }

    const total = await TopCompany.countDocuments(query);
    const companies = await TopCompany.find(query)
      .sort({ rank: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: companies
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Update company details by ID
exports.updateCompany = async (req, res) => {
  try {
    const company = await TopCompany.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!company) {
      return res
        .status(404)
        .json({ success: false, message: "Company not found" });
    }

    res.status(200).json({
      success: true,
      message: "Company updated successfully",
      data: company
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Delete company by ID
exports.deleteCompany = async (req, res) => {
  try {
    const company = await TopCompany.findByIdAndDelete(req.params.id);

    if (!company) {
      return res
        .status(404)
        .json({ success: false, message: "Company not found" });
    }

    res.status(200).json({
      success: true,
      message: "Company deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
