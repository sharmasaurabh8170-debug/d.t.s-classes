import { Router } from "express";
import { z } from "zod";
import { authenticate, allowRoles } from "../middleware/auth.js";
import {
  listManagedUsers, createManagedUser, updateManagedUser,
  resetManagedUserPassword, changeOwnPassword,
} from "../controllers/userManagementController.js";

const router = Router();
const validate = (schema) => (req, res, next) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || "Invalid input." });
  req.body = parsed.data;
  next();
};
const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(150),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z.string().min(12).max(72),
  role: z.enum(["teacher", "student", "parent"]),
});
const updateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  role: z.enum(["teacher", "student", "parent"]).optional(),
  status: z.enum(["active", "inactive", "suspended"]).optional(),
}).refine((value) => Object.keys(value).length > 0, "Provide at least one field to update.");
const passwordSchema = z.object({ password: z.string().min(12).max(72) });
const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(72), newPassword: z.string().min(12).max(72) });

router.use(authenticate);
router.get("/", allowRoles("super_admin"), listManagedUsers);
router.post("/", allowRoles("super_admin"), validate(createSchema), createManagedUser);
router.patch("/:id", allowRoles("super_admin"), validate(updateSchema), updateManagedUser);
router.patch("/:id/password", allowRoles("super_admin"), validate(passwordSchema), resetManagedUserPassword);
router.patch("/me/password", validate(changePasswordSchema), changeOwnPassword);

export default router;
