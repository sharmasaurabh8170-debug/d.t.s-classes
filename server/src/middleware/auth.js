import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";

  const token = header.startsWith("Bearer ")
    ? header.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      message: "Authentication required."
    });
  }

  let payload;

  try {
    payload = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET,
      { issuer: "dts-classes-api" }
    );
  } catch {
    return res.status(401).json({
      message: "Session expired. Please sign in again."
    });
  }

  const user = await User.findById(payload.sub).select(
    "name email phone role status createdAt lastLoginAt"
  );

  if (!user || user.status !== "active") {
    return res.status(401).json({
      message: "Account is unavailable."
    });
  }

  req.user = user;

  next();
});

export function allowRoles(...roles) {
  const allowedRoles = roles.map(role =>
    String(role).trim().toLowerCase()
  );

  return (req, res, next) => {
    const userRole = String(req.user?.role || "")
      .trim()
      .toLowerCase();

    if (!req.user || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: "You do not have permission to access this resource."
      });
    }

    next();
  };
}