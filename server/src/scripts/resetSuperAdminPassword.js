import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import User from "../models/User.js";

if (!env.SEED_ADMIN_EMAIL || !env.SEED_ADMIN_PASSWORD) {
  console.error("Missing Super Admin environment variables.");
  process.exit(1);
}

if (env.SEED_ADMIN_PASSWORD.length < 12) {
  console.error("Password must contain at least 12 characters.");
  process.exit(1);
}

try {
  await mongoose.connect(env.MONGODB_URI);

  const email = env.SEED_ADMIN_EMAIL.toLowerCase().trim();

  const user = await User.findOne({ email }).select("+passwordHash +refreshTokens");

  if (!user) {
    throw new Error("Account not found.");
  }

  // Restore the intended Super Admin account.
  user.role = "super_admin";
  user.status = "active";

  // Reset password.
  user.passwordHash = await bcrypt.hash(
    env.SEED_ADMIN_PASSWORD,
    12
  );

  // Invalidate existing refresh-token sessions.
  user.refreshTokens = [];

  await user.save();

  console.log("--------------------------------");
  console.log("SUPER ADMIN ACCOUNT RESTORED");
  console.log("Email:", user.email);
  console.log("Role:", user.role);
  console.log("Status:", user.status);
  console.log("--------------------------------");

} catch (error) {
  console.error("Password reset failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}