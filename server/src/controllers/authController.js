
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createAccessToken, createRefreshToken, hashToken,
  refreshCookieOptions, clearRefreshCookieOptions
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
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 86400000)
  });
  await user.save();
  res.cookie("dts_refresh", refreshToken, refreshCookieOptions());
  return createAccessToken(user);
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const exists = await User.exists({ email: normalizedEmail });
  if (exists) return res.status(409).json({ message: "An account with this email already exists." });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone,
    passwordHash,
    role: "student"
  });
  const accessToken = await issueSession(user, res);
  res.status(201).json({ accessToken, user: publicUser(user), message: "Student account created." });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+passwordHash +refreshTokens");
  const valid = user && await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: "Invalid email or password." });
  if (user.status !== "active") return res.status(403).json({ message: "Your account is not active. Contact the institute." });

  user.lastLoginAt = new Date();
  const accessToken = await issueSession(user, res);
  res.json({ accessToken, user: publicUser(user), message: "Welcome back." });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.dts_refresh;
  if (!token) return res.status(401).json({ message: "Session expired. Please sign in again." });

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET, { issuer: "dts-classes-api" });
  } catch {
    res.clearCookie("dts_refresh", clearRefreshCookieOptions());
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }

  const user = await User.findById(payload.sub).select("+refreshTokens");
  if (!user || user.status !== "active") {
    res.clearCookie("dts_refresh", clearRefreshCookieOptions());
    return res.status(401).json({ message: "Account is unavailable." });
  }

  const tokenHash = hashToken(token);
  const stored = user.refreshTokens.find((item) => item.tokenHash === tokenHash && item.expiresAt > new Date());
  if (!stored) {
    user.refreshTokens = [];
    await user.save();
    res.clearCookie("dts_refresh", clearRefreshCookieOptions());
    return res.status(401).json({ message: "Session is no longer valid. Please sign in again." });
  }

  user.refreshTokens = user.refreshTokens.filter((item) => item.tokenHash !== tokenHash);
  const accessToken = await issueSession(user, res);
  res.json({ accessToken, user: publicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.dts_refresh;
  if (token) {
    const user = await User.findOne({ "refreshTokens.tokenHash": hashToken(token) }).select("+refreshTokens");
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((item) => item.tokenHash !== hashToken(token));
      await user.save();
    }
  }
  res.clearCookie("dts_refresh", clearRefreshCookieOptions());
  res.json({ message: "Signed out successfully." });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
