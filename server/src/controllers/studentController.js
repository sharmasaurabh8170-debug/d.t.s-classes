import mongoose from "mongoose";

import Student from "../models/Student.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET ALL STUDENTS
export const getStudents = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {};

  if (req.query.className) filter.className = req.query.className;
  if (req.query.status) filter.enrollmentStatus = req.query.status;

  if (req.query.search) {
    const term = escapeRegex(String(req.query.search).trim().slice(0, 80));

    const userMatches = await User.find({
      role: "student",
      $or: [
        { name: { $regex: term, $options: "i" } },
        { email: { $regex: term, $options: "i" } },
        { phone: { $regex: term, $options: "i" } }
      ]
    }).select("_id");

    filter.$or = [
      { admissionNumber: { $regex: term, $options: "i" } },
      { user: { $in: userMatches.map((user) => user._id) } }
    ];
  }

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate("user", "name email phone status")
      .populate("parent", "name email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Student.countDocuments(filter)
  ]);

  res.json({
    students,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// GET SINGLE STUDENT
export const getStudentById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID." });
  }

  const student = await Student.findById(req.params.id)
    .populate("user", "name email phone status createdAt lastLoginAt")
    .populate("parent", "name email phone");

  if (!student) {
    return res.status(404).json({ message: "Student not found." });
  }

  res.json({ student });
});

// UPDATE STUDENT
export const updateStudent = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID." });
  }

  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({ message: "Student not found." });
  }

  const { name, email, phone } = req.body;

  const user = await User.findById(student.user);

  if (!user) {
    return res.status(404).json({
      message: "Student login account not found."
    });
  }

  if (name !== undefined) user.name = name.trim();
  if (phone !== undefined) user.phone = phone;

  if (email !== undefined) {
    const normalizedEmail = email.toLowerCase().trim();

    const exists = await User.exists({
      email: normalizedEmail,
      _id: { $ne: user._id }
    });

    if (exists) {
      return res.status(409).json({
        message: "This email is already registered."
      });
    }

    user.email = normalizedEmail;
  }

  const studentFields = [
    "dateOfBirth",
    "gender",
    "className",
    "section",
    "academicYear",
    "address",
    "city",
    "guardianName",
    "guardianPhone",
    "admissionDate",
    "previousSchool",
    "remarks"
  ];

  studentFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      student[field] = req.body[field];
    }
  });

  await user.save();
  await student.save();

  await student.populate("user", "name email phone status");

  res.json({
    message: "Student details updated successfully.",
    student
  });
});

// CHANGE ENROLLMENT STATUS
export const updateStudentStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID." });
  }

  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({ message: "Student not found." });
  }

  student.enrollmentStatus = req.body.enrollmentStatus;

  await student.save();

  res.json({
    message: "Student enrollment status updated.",
    student
  });
});

// LINK STUDENT WITH PARENT
export const linkStudentParent = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID." });
  }

  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({ message: "Student not found." });
  }

  const parent = await User.findOne({
    _id: req.body.parentId,
    role: "parent",
    status: "active"
  });

  if (!parent) {
    return res.status(404).json({
      message: "Active parent account not found."
    });
  }

  student.parent = parent._id;

  await student.save();
  await student.populate("parent", "name email phone");

  res.json({
    message: "Parent linked successfully.",
    student
  });
});