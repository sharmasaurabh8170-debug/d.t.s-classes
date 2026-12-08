import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Teacher from "../models/Teacher.js";
import User from "../models/User.js";
import ClassBatch from "../models/ClassBatch.js";
import Student from "../models/Student.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validStatuses = ["active", "inactive", "on_leave"];

// Generate a unique-looking teacher ID.
const generateTeacherCode = () =>
  `DTS-TCH-${randomBytes(4).toString("hex").toUpperCase()}`;

// Validate and prepare batch assignments.
const validateAssignments = async (assignments) => {
  if (!Array.isArray(assignments)) {
    return {
      error: "Assignments must be provided as a list."
    };
  }

  const prepared = [];
  const usedBatchIds = new Set();

  for (const assignment of assignments) {
    const { batchId, subjects = [] } = assignment;

    if (!mongoose.isValidObjectId(batchId)) {
      return { error: "Invalid batch ID in assignments." };
    }

    const normalizedBatchId = String(batchId);

    if (usedBatchIds.has(normalizedBatchId)) {
      return {
        error: "A batch cannot be assigned more than once."
      };
    }

    usedBatchIds.add(normalizedBatchId);

    if (!Array.isArray(subjects)) {
      return {
        error: "Subjects must be provided as a list."
      };
    }

    const cleanSubjects = [
      ...new Set(
        subjects
          .filter((subject) => typeof subject === "string")
          .map((subject) => subject.trim())
          .filter(Boolean)
      )
    ];

    if (cleanSubjects.length !== subjects.length) {
      return {
        error: "Invalid or duplicate subjects found."
      };
    }

    const batch = await ClassBatch.findOne({
      _id: batchId,
      status: "active"
    });

    if (!batch) {
      return {
        error: "One or more selected batches do not exist or are inactive."
      };
    }

    const invalidSubjects = cleanSubjects.filter(
      (subject) => !batch.subjects.includes(subject)
    );

    if (invalidSubjects.length) {
      return {
        error: `${invalidSubjects.join(", ")} are not configured for ${batch.batchName}.`
      };
    }

    prepared.push({
      batch: batch._id,
      subjects: cleanSubjects
    });
  }

  return { assignments: prepared };
};

// GET ALL TEACHERS
export const getTeachers = asyncHandler(async (req, res) => {
  const page = Math.max(
    1,
    Number.parseInt(req.query.page, 10) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {};

  if (req.query.status && validStatuses.includes(req.query.status)) {
    filter.employmentStatus = req.query.status;
  }

  if (req.query.batchId) {
    if (!mongoose.isValidObjectId(req.query.batchId)) {
      return res.status(400).json({
        message: "Invalid batch ID."
      });
    }

    filter["assignments.batch"] = req.query.batchId;
  }

  if (req.query.search) {
    const term = escapeRegex(
      String(req.query.search).trim().slice(0, 80)
    );

    if (term) {
      const matchingUsers = await User.find({
        role: "teacher",
        $or: [
          { name: { $regex: term, $options: "i" } },
          { email: { $regex: term, $options: "i" } },
          { phone: { $regex: term, $options: "i" } }
        ]
      }).select("_id");

      filter.$or = [
        { teacherCode: { $regex: term, $options: "i" } },
        { specialization: { $regex: term, $options: "i" } },
        { qualification: { $regex: term, $options: "i" } },
        { user: { $in: matchingUsers.map((item) => item._id) } }
      ];
    }
  }

  const [teachers, total] = await Promise.all([
    Teacher.find(filter)
      .populate("user", "name email phone status")
      .populate("assignments.batch", "className batchName section academicYear subjects status")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Teacher.countDocuments(filter)
  ]);

  res.json({
    success: true,
    teachers,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// GET ONE TEACHER AND ASSIGNED STUDENTS
export const getTeacherById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid teacher ID."
    });
  }

  const teacher = await Teacher.findById(id)
    .populate("user", "name email phone status lastLoginAt")
    .populate(
      "assignments.batch",
      "className batchName section academicYear subjects status"
    )
    .populate("createdBy", "name email");

  if (!teacher) {
    return res.status(404).json({
      message: "Teacher not found."
    });
  }

  const batchIds = teacher.assignments
    .filter((item) => item.batch)
    .map((item) => item.batch._id);

  const students = batchIds.length
    ? await Student.find({
        batch: { $in: batchIds },
        enrollmentStatus: "active"
      })
        .populate("user", "name email phone")
        .populate("batch", "className batchName section")
        .select(
          "admissionNumber className section academicYear enrollmentStatus user batch"
        )
        .sort({ admissionNumber: 1 })
    : [];

  res.json({
    success: true,
    teacher,
    students
  });
});

// CREATE TEACHER PROFILE
export const createTeacher = asyncHandler(async (req, res) => {
  const {
    userId,
    qualification,
    specialization,
    experienceYears,
    joiningDate,
    assignments,
    notes
  } = req.body;

  if (!mongoose.isValidObjectId(userId)) {
    return res.status(400).json({
      message: "Invalid teacher account ID."
    });
  }

  const user = await User.findOne({
    _id: userId,
    role: "teacher"
  });

  if (!user) {
    return res.status(404).json({
      message: "Teacher login account not found. Create the teacher account first."
    });
  }

  if (user.status !== "active") {
    return res.status(400).json({
      message: "Only active teacher accounts can receive a profile."
    });
  }

  const existingProfile = await Teacher.findOne({
    user: userId
  });

  if (existingProfile) {
    return res.status(409).json({
      message: "This teacher already has a professional profile."
    });
  }

  if (
    experienceYears !== undefined &&
    (!Number.isFinite(Number(experienceYears)) ||
      Number(experienceYears) < 0 ||
      Number(experienceYears) > 60)
  ) {
    return res.status(400).json({
      message: "Experience must be between 0 and 60 years."
    });
  }

  if (
    joiningDate &&
    Number.isNaN(new Date(joiningDate).getTime())
  ) {
    return res.status(400).json({
      message: "Invalid joining date."
    });
  }

  const assignmentResult = await validateAssignments(
    assignments || []
  );

  if (assignmentResult.error) {
    return res.status(400).json({
      message: assignmentResult.error
    });
  }

  const teacher = await Teacher.create({
    user: userId,
    teacherCode: generateTeacherCode(),
    qualification,
    specialization,
    experienceYears: experienceYears ?? 0,
    joiningDate: joiningDate || null,
    assignments: assignmentResult.assignments,
    notes,
    createdBy: req.user._id
  });

  const populatedTeacher = await Teacher.findById(teacher._id)
    .populate("user", "name email phone status")
    .populate(
      "assignments.batch",
      "className batchName section academicYear subjects"
    );

  res.status(201).json({
    success: true,
    message: "Teacher profile created successfully.",
    teacher: populatedTeacher
  });
});

// UPDATE TEACHER PROFILE
export const updateTeacher = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid teacher ID."
    });
  }

  const teacher = await Teacher.findById(id);

  if (!teacher) {
    return res.status(404).json({
      message: "Teacher not found."
    });
  }

  const allowedFields = [
    "qualification",
    "specialization",
    "experienceYears",
    "joiningDate",
    "notes"
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (
    updates.experienceYears !== undefined &&
    (!Number.isFinite(Number(updates.experienceYears)) ||
      Number(updates.experienceYears) < 0 ||
      Number(updates.experienceYears) > 60)
  ) {
    return res.status(400).json({
      message: "Experience must be between 0 and 60 years."
    });
  }

  if (updates.joiningDate !== undefined) {
    if (
      updates.joiningDate &&
      Number.isNaN(new Date(updates.joiningDate).getTime())
    ) {
      return res.status(400).json({
        message: "Invalid joining date."
      });
    }

    updates.joiningDate = updates.joiningDate || null;
  }

  if (updates.experienceYears !== undefined) {
    updates.experienceYears = Number(updates.experienceYears);
  }

  if (req.body.assignments !== undefined) {
    const assignmentResult = await validateAssignments(
      req.body.assignments
    );

    if (assignmentResult.error) {
      return res.status(400).json({
        message: assignmentResult.error
      });
    }

    updates.assignments = assignmentResult.assignments;
  }

  Object.assign(teacher, updates);

  await teacher.save();

  const populatedTeacher = await Teacher.findById(teacher._id)
    .populate("user", "name email phone status")
    .populate(
      "assignments.batch",
      "className batchName section academicYear subjects status"
    );

  res.json({
    success: true,
    message: "Teacher profile updated successfully.",
    teacher: populatedTeacher
  });
});

// UPDATE TEACHER EMPLOYMENT STATUS
export const updateTeacherStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { employmentStatus } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid teacher ID."
    });
  }

  if (!validStatuses.includes(employmentStatus)) {
    return res.status(400).json({
      message: "Invalid employment status."
    });
  }

  const teacher = await Teacher.findByIdAndUpdate(
    id,
    { employmentStatus },
    { new: true, runValidators: true }
  )
    .populate("user", "name email phone status")
    .populate("assignments.batch", "className batchName section");

  if (!teacher) {
    return res.status(404).json({
      message: "Teacher not found."
    });
  }

  res.json({
    success: true,
    message: "Teacher employment status updated successfully.",
    teacher
  });
});

// DELETE TEACHER PROFILE
// The linked User login account is intentionally preserved.
export const deleteTeacher = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid teacher ID."
    });
  }

  const teacher = await Teacher.findById(id);

  if (!teacher) {
    return res.status(404).json({
      message: "Teacher not found."
    });
  }

  await teacher.deleteOne();

  res.json({
    success: true,
    message: "Teacher profile deleted. The login account remains available."
  });
});