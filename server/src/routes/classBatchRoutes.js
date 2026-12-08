import express from "express";
import { authenticate, allowRoles } from "../middleware/auth.js";

import {
  getClassBatches,
  getClassBatchById,
  createClassBatch,
  updateClassBatch,
  updateClassBatchStatus,
  deleteClassBatch
} from "../controllers/classBatchController.js";

const router = express.Router();

// All routes require authentication and Super Admin access.
router.use(authenticate, allowRoles("super_admin"));

// List all batches
router.get("/", getClassBatches);

// Get one batch with its students
router.get("/:id", getClassBatchById);

// Create a batch
router.post("/", createClassBatch);

// Update batch details
router.patch("/:id", updateClassBatch);

// Activate or deactivate a batch
router.patch("/:id/status", updateClassBatchStatus);

// Delete a batch
router.delete("/:id", deleteClassBatch);

export default router;