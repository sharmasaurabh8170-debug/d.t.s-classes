
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import User from "../models/User.js";

if (!env.SEED_ADMIN_NAME || !env.SEED_ADMIN_EMAIL || !env.SEED_ADMIN_PASSWORD) {
  console.error("Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in server/.env.");
  process.exit(1);
}
if (env.SEED_ADMIN_PASSWORD.length < 12) {
  console.error("SEED_ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

try {
  await mongoose.connect(env.MONGODB_URI);
  const email = env.SEED_ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`An account with this email already exists (${existing.role}). No changes made.`);
  } else {
    const passwordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 12);
    const user = await User.create({
      name: env.SEED_ADMIN_NAME,
      email,
      passwordHash,
      role: "super_admin",
      status: "active"
    });
    console.log(`Super Admin created: ${user.email}`);
  }
} catch (error) {
  console.error("Super Admin seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
