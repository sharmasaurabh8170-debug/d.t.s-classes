
import { Router } from "express";
import { z } from "zod";

import {
  register,
  login,
  refresh,
  logout,
  me
} from "../controllers/authController.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),

  email: z.string().email().max(150),

  phone: z.string().trim().max(20).optional().or(z.literal("")),

  password: z.string().min(8).max(72),

  className: z.enum([
    "Nursery", "LKG", "UKG",
    "Class 1", "Class 2", "Class 3",
    "Class 4", "Class 5", "Class 6",
    "Class 7", "Class 8", "Class 9",
    "Class 10", "Class 11", "Class 12",
    "CUET"
  ]),

  academicYear: z.string().trim().min(4).max(20)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(72)
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: result.error.issues[0]?.message || "Invalid input."
    });
  }

  req.body = result.data;
  next();
};

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate, me);

export default router;