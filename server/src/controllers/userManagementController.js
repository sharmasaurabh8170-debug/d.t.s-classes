import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { clearRefreshCookieOptions } from "../utils/tokens.js";

const allowedRoles = ["teacher", "student", "parent"];

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt || null,
});

function canManage(actor, target) {
  if (String(actor._id) === String(target._id)) return false;
  if (target.role === "super_admin") return false;
  return actor.role === "super_admin";
}

export const listManagedUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const filter = {};

  if (
    req.query.role &&
    (req.user.role === "super_admin" || allowedRoles.includes(req.query.role))
  ) {
    filter.role = req.query.role;
  }

  if (
    req.query.status &&
    ["active", "inactive", "suspended"].includes(req.query.status)
  ) {
    filter.status = req.query.status;
  }

  if (req.query.search) {
    const term = String(req.query.search).trim().slice(0, 80);

    if (term) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
      ];
    }
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select("name email phone role status createdAt lastLoginAt")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  res.json({
    users: items.map(safeUser),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

export const createManagedUser = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  if (!allowedRoles.includes(role)) {
    return res.status(400).json({
      message: "This role cannot be created through this endpoint."
    });
  }

  const normalizedEmail = email.toLowerCase().trim();

  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({
      message: "An account with this email already exists."
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone,
    passwordHash,
    role,
    status: "active"
  });

  res.status(201).json({
    user: safeUser(user),
    message: "Account created successfully."
  });
});

export const updateManagedUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);

  if (!target) {
    return res.status(404).json({ message: "Account not found." });
  }

  if (!canManage(req.user, target)) {
    return res.status(403).json({
      message: "You cannot modify this account."
    });
  }

  const { name, phone, role, status } = req.body;

  if (name !== undefined) target.name = name.trim();
  if (phone !== undefined) target.phone = phone;
  if (status !== undefined) target.status = status;

  if (role !== undefined) {
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }

    target.role = role;
  }

  await target.save();

  res.json({
    user: safeUser(target),
    message: "Account updated successfully."
  });
});

export const resetManagedUserPassword = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);

  if (!target) {
    return res.status(404).json({ message: "Account not found." });
  }

  if (!canManage(req.user, target)) {
    return res.status(403).json({
      message: "You cannot reset this account's password."
    });
  }

  target.passwordHash = await bcrypt.hash(req.body.password, 12);
  target.refreshTokens = [];

  await target.save();

  res.json({
    message: "Password reset. Existing sessions have been revoked."
  });
});

export const changeOwnPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select("+passwordHash +refreshTokens");

  const valid = await bcrypt.compare(
    req.body.currentPassword,
    user.passwordHash
  );

  if (!valid) {
    return res.status(400).json({
      message: "Current password is incorrect."
    });
  }

  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  user.refreshTokens = [];

  await user.save();

  res.clearCookie(
    "dts_refresh",
    clearRefreshCookieOptions()
  );

  res.json({
    message: "Password changed. Please sign in again on your devices."
  });
});