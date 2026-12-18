const mongoose = require("mongoose");
const Student = require("../model/user/studentModel");
const User = require("../model/user/userModel");

const sanitizeStudentPayload = (body = {}) => {
  const allowedFields = [
    "dateOfBirth",
    "gender",
    "address",
    "city",
    "state",
    "schoolName",
    "currentClass",
    "board",
    "stream",
    "preferredSubjects",
    "interests",
    "careerGoals"
  ];
  const payload = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] =
        typeof body[field] === "string" ? body[field].trim() : body[field];
    }
  }
  return payload;
};

exports.createStudent = async (req, res) => {
  try {
    const payload = sanitizeStudentPayload(req.body);
    const existing = await Student.findOne({ userId: req.user.id });

    if (existing) {
      const updated = await Student.findByIdAndUpdate(
        existing._id,
        { $set: payload },
        { new: true, runValidators: true }
      ).lean();
      return res.status(200).json({ success: true, data: updated });
    }

    const student = await Student.create({ ...payload, userId: req.user.id });
    return res.status(201).json({ success: true, data: student });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const [userDoc, studentDoc] = await Promise.all([
      User.findById(req.user.id).select("-password").lean(),
      Student.findOne({ userId: req.user.id }).lean()
    ]);

    if (!userDoc) {
      return res
        .status(404)
        .json({ success: false, message: "User profile not found" });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...userDoc,
        id: userDoc._id,
        studentProfile: studentDoc || null
      },
      studentProfile: studentDoc || null
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateMyUserProfile = async (req, res) => {
  try {
    const updates = {};
    if (req.body.firstName !== undefined) {
      const firstName = String(req.body.firstName).trim();
      if (!firstName) {
        return res
          .status(400)
          .json({ success: false, message: "First name cannot be empty" });
      }
      updates.firstName = firstName;
    }
    if (req.body.lastName !== undefined) {
      updates.lastName = String(req.body.lastName).trim();
    }
    if (req.body.email !== undefined) {
      const email = String(req.body.email).trim().toLowerCase();
      if (!email) {
        return res
          .status(400)
          .json({ success: false, message: "Email cannot be empty" });
      }
      updates.email = email;
    }
    if (req.body.mobile !== undefined) {
      updates.mobile = String(req.body.mobile).trim();
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select("-password")
      .lean();

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { ...updatedUser, id: updatedUser._id }
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered to another account"
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Please select an image file" });
    }

    const avatarUrl = req.file.buffer
      ? `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
      : `/uploads/avatars/${req.file.filename}`;

    await User.findByIdAndUpdate(req.user.id, { $set: { avatarUrl } });

    return res.status(200).json({
      success: true,
      message: "Avatar uploaded successfully",
      data: { avatarUrl }
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid student profile ID" });
    }
    const student = await Student.findById(req.params.id)
      .populate("userId", "-password")
      .lean();
    if (!student) {
      return res
        .status(404)
        .json({ success: false, message: "Student profile not found" });
    }
    return res.json({ success: true, data: student });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid student profile ID" });
    }

    const existing = await Student.findById(req.params.id).lean();
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Student profile not found" });
    }

    if (
      String(existing.userId) !== String(req.user.id) &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to update this profile" });
    }

    const payload = sanitizeStudentPayload(req.body);
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    ).lean();

    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid student profile ID" });
    }
    await Student.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: "Student deleted successfully" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
