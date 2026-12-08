import mongoose from "mongoose";

import Teacher from "../models/Teacher.js";
import Student from "../models/Student.js";
import User from "../models/User.js";
import ClassBatch from "../models/ClassBatch.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// VALIDATE BATCH ASSIGNMENT
const validateBatchAssignment = async ({
  batchId,
  className,
  section,
  academicYear
}) => {
  if (!batchId) {
    return { batch: null };
  }

  if (!mongoose.isValidObjectId(batchId)) {
    return { error: "Invalid batch ID." };
  }

  const batch = await ClassBatch.findById(batchId);

  if (!batch) {
    return { error: "Selected batch does not exist." };
  }

  if (batch.status !== "active") {
    return {
      error: "Cannot assign a student to an inactive batch."
    };
  }

  if (batch.className !== className) {
    return {
      error: "Student class does not match the selected batch."
    };
  }

  if (batch.academicYear !== academicYear) {
    return {
      error: "Student academic year does not match the selected batch."
    };
  }

  if ((batch.section || "") !== (section || "")) {
    return {
      error: "Student section does not match the selected batch."
    };
  }

  return { batch: batch._id };
};

// GET STUDENTS BELONGING TO LOGGED-IN TEACHER
export const getMyStudents = asyncHandler(async (req, res) => {
  const page = Math.max(
    1,
    Number.parseInt(req.query.page, 10) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  // Find the teacher profile.
  const teacher = await Teacher.findOne({
    user: req.user._id
  }).select("assignments");

  if (!teacher) {
    return res.status(404).json({
      message: "Teacher profile not found."
    });
  }

  // Get assigned batch IDs.
  const batchIds = teacher.assignments
    .map(assignment => assignment.batch)
    .filter(Boolean);

  if (batchIds.length === 0) {
    return res.json({
      students: [],
      batches: [],
      pagination: {
        page,
        limit,
        total: 0,
        pages: 0
      }
    });
  }

  // Restrict the query to this teacher's assigned batches.
  const filter = {
    batch: { $in: batchIds },
    enrollmentStatus: "active"
  };

  // Optional batch filter.
  if (req.query.batchId) {
    if (!mongoose.isValidObjectId(req.query.batchId)) {
      return res.status(400).json({
        message: "Invalid batch ID."
      });
    }

    const isAssigned = batchIds.some(
      id => id.toString() === req.query.batchId
    );

    if (!isAssigned) {
      return res.status(403).json({
        message: "You are not assigned to this batch."
      });
    }

    filter.batch = req.query.batchId;
  }

  // Search by student name, email, phone or admission number.
  if (req.query.search) {
    const term = escapeRegex(
      String(req.query.search).trim().slice(0, 80)
    );

    if (term) {
      const userMatches = await User.find({
        role: "student",
        $or: [
          { name: { $regex: term, $options: "i" } },
          { email: { $regex: term, $options: "i" } },
          { phone: { $regex: term, $options: "i" } }
        ]
      }).select("_id");

      filter.$or = [
        {
          admissionNumber: {
            $regex: term,
            $options: "i"
          }
        },
        {
          user: {
            $in: userMatches.map(user => user._id)
          }
        }
      ];
    }
  }

  // Fetch students, count and assigned batch details.
  const [students, total, batches] = await Promise.all([
    Student.find(filter)
      .populate("user", "name email phone status")
      .populate(
        "batch",
        "className batchName section academicYear status"
      )
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Student.countDocuments(filter),

    ClassBatch.find({
      _id: { $in: batchIds }
    }).select("className batchName section academicYear status")
  ]);

  res.json({
    students,
    batches,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

// GET ALL STUDENTS - SUPER ADMIN
export const getStudents = asyncHandler(async (req, res) => {
  const page = Math.max(
    1,
    Number.parseInt(req.query.page, 10) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {};

  if (req.query.className) {
    filter.className = req.query.className;
  }

  if (req.query.status) {
    filter.enrollmentStatus = req.query.status;
  }

  // BATCH FILTER
  if (req.query.batchId) {
    if (req.query.batchId === "unassigned") {
      filter.batch = null;
    } else {
      if (!mongoose.isValidObjectId(req.query.batchId)) {
        return res.status(400).json({
          message: "Invalid batch ID."
        });
      }

      filter.batch = req.query.batchId;
    }
  }

  // SEARCH FILTER
  if (req.query.search) {
    const term = escapeRegex(
      String(req.query.search).trim().slice(0, 80)
    );

    if (term) {
      const userMatches = await User.find({
        role: "student",
        $or: [
          { name: { $regex: term, $options: "i" } },
          { email: { $regex: term, $options: "i" } },
          { phone: { $regex: term, $options: "i" } }
        ]
      }).select("_id");

      filter.$or = [
        {
          admissionNumber: {
            $regex: term,
            $options: "i"
          }
        },
        {
          user: {
            $in: userMatches.map(user => user._id)
          }
        }
      ];
    }
  }

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate("user", "name email phone status")
      .populate("parent", "name email phone")
      .populate(
        "batch",
        "className batchName section academicYear status"
      )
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
    return res.status(400).json({
      message: "Invalid student ID."
    });
  }

  const student = await Student.findById(req.params.id)
    .populate(
      "user",
      "name email phone status createdAt lastLoginAt"
    )
    .populate("parent", "name email phone")
    .populate(
      "batch",
      "className batchName section academicYear status"
    );

  if (!student) {
    return res.status(404).json({
      message: "Student not found."
    });
  }

  res.json({ student });
});

// UPDATE STUDENT
export const updateStudent = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid student ID."
    });
  }

  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({
      message: "Student not found."
    });
  }

  const { name, email, phone } = req.body;

  const user = await User.findById(student.user);

  if (!user) {
    return res.status(404).json({
      message: "Student login account not found."
    });
  }

  // UPDATE USER DETAILS
  if (name !== undefined) {
    const normalizedName = String(name).trim();

    if (normalizedName.length < 2) {
      return res.status(400).json({
        message: "Student name must contain at least 2 characters."
      });
    }

    user.name = normalizedName;
  }

  if (phone !== undefined) {
    user.phone = phone;
  }

  if (email !== undefined) {
    const normalizedEmail = String(email).toLowerCase().trim();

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

  // UPDATE STUDENT ACADEMIC AND PERSONAL DETAILS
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

  studentFields.forEach(field => {
    if (req.body[field] !== undefined) {
      student[field] = req.body[field];
    }
  });

  // BATCH ASSIGNMENT / CHANGE / REMOVAL
  const batchId =
    req.body.batchId !== undefined
      ? req.body.batchId
      : student.batch;

  const assignment = await validateBatchAssignment({
    batchId,
    className: student.className,
    section: student.section,
    academicYear: student.academicYear
  });

  if (assignment.error) {
    return res.status(400).json({
      message: assignment.error
    });
  }

  student.batch = assignment.batch;

  await user.save();
  await student.save();

  await student.populate([
    {
      path: "user",
      select: "name email phone status"
    },
    {
      path: "parent",
      select: "name email phone"
    },
    {
      path: "batch",
      select: "className batchName section academicYear status"
    }
  ]);

  res.json({
    message: "Student details updated successfully.",
    student
  });
});

// CHANGE ENROLLMENT STATUS
export const updateStudentStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid student ID."
    });
  }

  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({
      message: "Student not found."
    });
  }

  const allowedStatuses = [
    "active",
    "completed",
    "transferred",
    "withdrawn"
  ];

  if (!allowedStatuses.includes(req.body.enrollmentStatus)) {
    return res.status(400).json({
      message: "Invalid enrollment status."
    });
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
    return res.status(400).json({
      message: "Invalid student ID."
    });
  }

  const student = await Student.findById(req.params.id);

  if (!student) {
    return res.status(404).json({
      message: "Student not found."
    });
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