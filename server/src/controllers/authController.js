
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

import User from "../models/User.js";
import Student from "../models/Student.js";

import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

import {
  createAccessToken,
  createRefreshToken,
  hashToken,
  refreshCookieOptions,
  clearRefreshCookieOptions
} from "../utils/tokens.js";

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  status: user.status
});

async function issueSession(user, res) {
  const refreshToken = createRefreshToken(user);

  user.refreshTokens = (user.refreshTokens || []).filter(
    (item) => item.expiresAt > new Date()
  );

  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(
      Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86400000
    )
  });

  await user.save();

  res.cookie(
    "dts_refresh",
    refreshToken,
    refreshCookieOptions()
  );

  return createAccessToken(user);
}

function generateAdmissionNumber() {
  const year = new Date().getFullYear();

  return `DTS-${year}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
}

// STUDENT REGISTRATION
export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    className,
    academicYear
  } = req.body;

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.exists({
    email: normalizedEmail
  });

  if (existingUser) {
    return res.status(409).json({
      message: "An account with this email already exists."
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  let user;

  try {
    user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      passwordHash,
      role: "student",
      status: "active"
    });

    await Student.create({
      user: user._id,
      admissionNumber: generateAdmissionNumber(),
      className,
      academicYear,
      admissionDate: new Date(),
      enrollmentStatus: "active"
    });

  } catch (error) {
    if (user?._id) {
      await User.findByIdAndDelete(user._id);
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    throw error;
  }

  const accessToken = await issueSession(user, res);

  res.status(201).json({
    accessToken,
    user: publicUser(user),
    message: "Student account created successfully."
  });
});

// LOGIN
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({
    email: email.toLowerCase().trim()
  }).select("+passwordHash +refreshTokens");

  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password."
    });
  }

  if (user.status !== "active") {
    return res.status(403).json({
      message: "Your account is not active. Contact the institute."
    });
  }

  const valid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!valid) {
    return res.status(401).json({
      message: "Invalid email or password."
    });
  }

  user.lastLoginAt = new Date();

  const accessToken = await issueSession(user, res);

  res.json({
    accessToken,
    user: publicUser(user),
    message: "Welcome back."
  });
});

// REFRESH SESSION
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.dts_refresh;

  if (!token) {
    return res.status(401).json({
      message: "Session expired. Please sign in again."
    });
  }

  let payload;

  try {
    payload = jwt.verify(
      token,
      env.JWT_REFRESH_SECRET,
      { issuer: "dts-classes-api" }
    );
  } catch {
    res.clearCookie(
      "dts_refresh",
      clearRefreshCookieOptions()
    );

    return res.status(401).json({
      message: "Session expired. Please sign in again."
    });
  }

  const user = await User.findById(payload.sub)
    .select("+refreshTokens");

  if (!user || user.status !== "active") {
    res.clearCookie(
      "dts_refresh",
      clearRefreshCookieOptions()
    );

    return res.status(401).json({
      message: "Account is unavailable."
    });
  }

  const tokenHash = hashToken(token);

  const stored = user.refreshTokens.find(
    (item) =>
      item.tokenHash === tokenHash &&
      item.expiresAt > new Date()
  );

  if (!stored) {
    user.refreshTokens = [];
    await user.save();

    res.clearCookie(
      "dts_refresh",
      clearRefreshCookieOptions()
    );

    return res.status(401).json({
      message: "Session is no longer valid. Please sign in again."
    });
  }

  user.refreshTokens = user.refreshTokens.filter(
    (item) => item.tokenHash !== tokenHash
  );

  const accessToken = await issueSession(user, res);

  res.json({
    accessToken,
    user: publicUser(user)
  });
});

// LOGOUT
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.dts_refresh;

  if (token) {
    const user = await User.findOne({
      "refreshTokens.tokenHash": hashToken(token)
    }).select("+refreshTokens");

    if (user) {
      user.refreshTokens = user.refreshTokens.filter(
        (item) => item.tokenHash !== hashToken(token)
      );

      await user.save();
    }
  }

  res.clearCookie(
    "dts_refresh",
    clearRefreshCookieOptions()
  );

  res.json({
    message: "Signed out successfully."
  });
});

// CURRENT USER
export const me = asyncHandler(async (req, res) => {
  res.json({
    user: publicUser(req.user)
  });
});