
import { Router } from "express";
import { z } from "zod";

import {
  authenticate,
  allowRoles
} from "../middleware/auth.js";

import {
  getStudents,
  getStudentById,
  updateStudent,
  updateStudentStatus,
  linkStudentParent
} from "../controllers/studentController.js";

const router = Router();

const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: parsed.error.issues[0]?.message || "Invalid input."
    });
  }

  req.body = parsed.data;
  next();
};

const studentFieldsSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().email().max(150).optional(),
  phone: z.string().trim().max(20).optional(),

  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),

  className: z.enum([
    "Nursery", "LKG", "UKG",
    "Class 1", "Class 2", "Class 3",
    "Class 4", "Class 5", "Class 6",
    "Class 7", "Class 8", "Class 9",
    "Class 10", "Class 11", "Class 12",
    "CUET"
  ]).optional(),

  section: z.string().trim().max(20).optional(),
  academicYear: z.string().trim().min(4).max(20).optional(),

  // Batch assignment: accepts a MongoDB ObjectId or null.
  batchId: z.union([
    z.string().regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid batch ID."
    ),
    z.null()
  ]).optional(),

  address: z.string().trim().max(300).optional(),
  city: z.string().trim().max(100).optional(),
  guardianName: z.string().trim().max(100).optional(),
  guardianPhone: z.string().trim().max(20).optional(),
  admissionDate: z.coerce.date().optional(),
  previousSchool: z.string().trim().max(150).optional(),
  remarks: z.string().trim().max(500).optional()
}).strict();

const updateStudentSchema = studentFieldsSchema.refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one field to update."
);

const statusSchema = z.object({
  enrollmentStatus: z.enum([
    "active",
    "completed",
    "transferred",
    "withdrawn"
  ])
});

const parentSchema = z.object({
  parentId: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid parent ID."
  )
});

// All student-management routes require authentication.
router.use(authenticate);
router.use(allowRoles("super_admin"));

// View and search students.
router.get("/", getStudents);
router.get("/:id", getStudentById);

// Update student details and batch assignment.
router.patch("/:id", validate(updateStudentSchema), updateStudent);

// Change enrollment status.
router.patch("/:id/status", validate(statusSchema), updateStudentStatus);

// Link a parent account.
router.patch("/:id/parent", validate(parentSchema), linkStudentParent);

export default router;