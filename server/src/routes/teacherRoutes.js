import express from "express";
import { z } from "zod";

import { authenticate, allowRoles } from "../middleware/auth.js";

import {
  getTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  updateTeacherStatus,
  deleteTeacher
} from "../controllers/teacherController.js";

const router = express.Router();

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

const assignmentSchema = z.object({
  batchId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid batch ID."),
  subjects: z.array(z.string().trim().min(1).max(60)).max(30).default([])
});

const createTeacherSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid teacher account ID."),
  qualification: z.string().trim().max(150).optional(),
  specialization: z.string().trim().max(150).optional(),
  experienceYears: z.coerce.number().min(0).max(60).optional(),
  joiningDate: z.string().datetime({ offset: true }).optional().or(z.literal("")),
  assignments: z.array(assignmentSchema).max(100).optional().default([]),
  notes: z.string().trim().max(1000).optional()
});

const updateTeacherSchema = z.object({
  qualification: z.string().trim().max(150).optional(),
  specialization: z.string().trim().max(150).optional(),
  experienceYears: z.coerce.number().min(0).max(60).optional(),
  joiningDate: z.string().datetime({ offset: true }).optional().or(z.literal("")),
  assignments: z.array(assignmentSchema).max(100).optional(),
  notes: z.string().trim().max(1000).optional()
}).refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update."
);

const statusSchema = z.object({
  employmentStatus: z.enum(["active", "inactive", "on_leave"])
});

router.use(authenticate, allowRoles("super_admin"));

router.get("/", getTeachers);

router.get("/:id", getTeacherById);

router.post(
  "/",
  validate(createTeacherSchema),
  createTeacher
);

router.patch(
  "/:id",
  validate(updateTeacherSchema),
  updateTeacher
);

router.patch(
  "/:id/status",
  validate(statusSchema),
  updateTeacherStatus
);

router.delete("/:id", deleteTeacher);

export default router;