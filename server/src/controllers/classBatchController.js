import mongoose from "mongoose";

import ClassBatch from "../models/ClassBatch.js";
import Student from "../models/Student.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const validClasses = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3",
  "Class 4", "Class 5", "Class 6",
  "Class 7", "Class 8", "Class 9",
  "Class 10", "Class 11", "Class 12",
  "CUET"
];

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ==========================================
// GET ACTIVE BATCHES FOR PUBLIC WEBSITE
// ==========================================

export const getPublicClassBatches = asyncHandler(async (req, res) => {
  const batches = await ClassBatch.find({
    status: "active"
  })
    .select(
      "className batchName section academicYear subjects description capacity startDate endDate"
    )
    .sort({
      className: 1,
      batchName: 1
    })
    .lean();

  res.json({
    success: true,
    count: batches.length,
    batches
  });
});

// ==========================================
// GET ALL CLASSES AND BATCHES
// SUPER ADMIN
// ==========================================

export const getClassBatches = asyncHandler(async (req, res) => {
  const { className, academicYear, status, search } = req.query;

  const filter = {};

  if (className) filter.className = className;
  if (academicYear) filter.academicYear = academicYear;
  if (status) filter.status = status;

  if (search) {
    const term = escapeRegex(String(search).trim().slice(0, 80));

    filter.$or = [
      { batchName: { $regex: term, $options: "i" } },
      { className: { $regex: term, $options: "i" } },
      { section: { $regex: term, $options: "i" } }
    ];
  }

  const batches = await ClassBatch.find(filter)
    .populate("createdBy", "name email")
    .sort({ className: 1, batchName: 1 });

  const batchIds = batches.map((batch) => batch._id);

  // Count active students assigned to each batch.
  const studentCounts = batchIds.length
    ? await Student.aggregate([
        {
          $match: {
            batch: { $in: batchIds },
            enrollmentStatus: "active"
          }
        },
        {
          $group: {
            _id: "$batch",
            count: { $sum: 1 }
          }
        }
      ])
    : [];

  const countMap = new Map(
    studentCounts.map((item) => [
      item._id.toString(),
      item.count
    ])
  );

  const result = batches.map((batch) => ({
    ...batch.toObject(),
    enrolledStudents: countMap.get(batch._id.toString()) || 0
  }));

  res.json({
    success: true,
    count: result.length,
    batches: result
  });
});

// ==========================================
// GET ONE BATCH AND ITS STUDENTS
// SUPER ADMIN
// ==========================================

export const getClassBatchById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid batch ID."
    });
  }

  const batch = await ClassBatch.findById(id)
    .populate("createdBy", "name email");

  if (!batch) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  const [students, enrolledStudents] = await Promise.all([
    Student.find({
      batch: batch._id,
      enrollmentStatus: "active"
    })
      .populate("user", "name email phone")
      .select(
        "admissionNumber className section academicYear enrollmentStatus user batch"
      )
      .sort({ admissionNumber: 1 }),

    Student.countDocuments({
      batch: batch._id,
      enrollmentStatus: "active"
    })
  ]);

  res.json({
    success: true,
    batch: {
      ...batch.toObject(),
      enrolledStudents
    },
    students
  });
});

// ==========================================
// CREATE BATCH
// SUPER ADMIN
// ==========================================

export const createClassBatch = asyncHandler(async (req, res) => {
  const {
    className,
    batchName,
    section,
    academicYear,
    subjects,
    description,
    capacity,
    startDate,
    endDate
  } = req.body;

  if (!validClasses.includes(className)) {
    return res.status(400).json({
      message: "Please select a valid class."
    });
  }

  if (
    typeof batchName !== "string" ||
    !batchName.trim() ||
    typeof academicYear !== "string" ||
    !academicYear.trim()
  ) {
    return res.status(400).json({
      message: "Batch name and academic year are required."
    });
  }

  if (
    capacity !== undefined &&
    (!Number.isInteger(Number(capacity)) || Number(capacity) < 1)
  ) {
    return res.status(400).json({
      message: "Batch capacity must be a positive whole number."
    });
  }

  if (
    startDate &&
    endDate &&
    new Date(endDate) < new Date(startDate)
  ) {
    return res.status(400).json({
      message: "End date cannot be before start date."
    });
  }

  const batch = await ClassBatch.create({
    className,
    batchName: batchName.trim(),
    section: section?.trim() || "",
    academicYear: academicYear.trim(),
    subjects: Array.isArray(subjects) ? subjects : [],
    description,
    capacity,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    createdBy: req.user._id
  });

  res.status(201).json({
    success: true,
    message: "Class batch created successfully.",
    batch
  });
});

// ==========================================
// UPDATE BATCH
// SUPER ADMIN
// ==========================================

export const updateClassBatch = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid batch ID."
    });
  }

  const batch = await ClassBatch.findById(id);

  if (!batch) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  const allowedFields = [
    "className",
    "batchName",
    "section",
    "academicYear",
    "subjects",
    "description",
    "capacity",
    "startDate",
    "endDate"
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (
    updates.className &&
    !validClasses.includes(updates.className)
  ) {
    return res.status(400).json({
      message: "Invalid class selected."
    });
  }

  if (
    updates.batchName !== undefined &&
    (
      typeof updates.batchName !== "string" ||
      !updates.batchName.trim()
    )
  ) {
    return res.status(400).json({
      message: "Batch name cannot be empty."
    });
  }

  if (updates.batchName !== undefined) {
    updates.batchName = updates.batchName.trim();
  }

  if (updates.section !== undefined) {
    updates.section = updates.section?.trim() || "";
  }

  if (updates.academicYear !== undefined) {
    if (
      typeof updates.academicYear !== "string" ||
      !updates.academicYear.trim()
    ) {
      return res.status(400).json({
        message: "Academic year cannot be empty."
      });
    }

    updates.academicYear = updates.academicYear.trim();
  }

  if (
    updates.subjects !== undefined &&
    !Array.isArray(updates.subjects)
  ) {
    return res.status(400).json({
      message: "Subjects must be provided as a list."
    });
  }

  if (
    updates.capacity !== undefined &&
    (
      !Number.isInteger(Number(updates.capacity)) ||
      Number(updates.capacity) < 1
    )
  ) {
    return res.status(400).json({
      message: "Batch capacity must be a positive whole number."
    });
  }

  const nextStartDate = updates.startDate ?? batch.startDate;
  const nextEndDate = updates.endDate ?? batch.endDate;

  if (
    nextStartDate &&
    nextEndDate &&
    new Date(nextEndDate) < new Date(nextStartDate)
  ) {
    return res.status(400).json({
      message: "End date cannot be before start date."
    });
  }

  const assignedCount = await Student.countDocuments({
    batch: batch._id
  });

  // Do not change batch identity while students are assigned.
  const identityFields = [
    "className",
    "section",
    "academicYear"
  ];

  const identityChanged = identityFields.some(
    (field) =>
      updates[field] !== undefined &&
      updates[field] !== (batch[field] || "")
  );

  if (assignedCount > 0 && identityChanged) {
    return res.status(409).json({
      message:
        "This batch has assigned students. Transfer those students before changing its class, section or academic year."
    });
  }

  if (
    updates.capacity !== undefined &&
    Number(updates.capacity) < assignedCount
  ) {
    return res.status(409).json({
      message: `Capacity cannot be lower than the ${assignedCount} students currently assigned to this batch.`
    });
  }

  Object.assign(batch, updates);

  await batch.save();

  res.json({
    success: true,
    message: "Batch updated successfully.",
    batch
  });
});

// ==========================================
// ACTIVATE / DEACTIVATE BATCH
// SUPER ADMIN
// ==========================================

export const updateClassBatchStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid batch ID."
    });
  }

  if (!["active", "inactive"].includes(status)) {
    return res.status(400).json({
      message: "Invalid batch status."
    });
  }

  const batch = await ClassBatch.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );

  if (!batch) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  res.json({
    success: true,
    message: `Batch ${
      status === "active" ? "activated" : "deactivated"
    } successfully.`,
    batch
  });
});

// ==========================================
// DELETE BATCH
// SUPER ADMIN
// ==========================================

export const deleteClassBatch = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      message: "Invalid batch ID."
    });
  }

  const batch = await ClassBatch.findById(id);

  if (!batch) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  const assignedStudents = await Student.countDocuments({
    batch: batch._id
  });

  if (assignedStudents > 0) {
    return res.status(409).json({
      message: `This batch cannot be deleted because ${assignedStudents} student(s) are assigned to it. Transfer or unassign them first.`
    });
  }

  await batch.deleteOne();

  res.json({
    success: true,
    message: "Batch deleted successfully."
  });
});