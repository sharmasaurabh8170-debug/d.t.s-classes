import express from "express";

import {
  authenticate,
  allowRoles
} from "../middleware/auth.js";

import {
  getPublicClassBatches,
  getClassBatches,
  getClassBatchById,
  createClassBatch,
  updateClassBatch,
  updateClassBatchStatus,
  deleteClassBatch
} from "../controllers/classBatchController.js";

const router = express.Router();

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Anyone can view active batches.
// No login required.
router.get("/public", getPublicClassBatches);

// ==========================================
// SUPER ADMIN ROUTES
// ==========================================

// All routes below require Super Admin authentication.
router.use(authenticate, allowRoles("super_admin"));

// Get all batches
router.get("/", getClassBatches);

// Get one batch and its students
router.get("/:id", getClassBatchById);

// Create a new batch
router.post("/", createClassBatch);

// Update batch details
router.patch("/:id", updateClassBatch);

// Activate or deactivate batch
router.patch("/:id/status", updateClassBatchStatus);

// Delete batch
router.delete("/:id", deleteClassBatch);

export default router;