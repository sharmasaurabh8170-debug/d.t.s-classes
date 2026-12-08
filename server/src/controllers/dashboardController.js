import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const dateLabel = (value) => value
  ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(value)
  : "Not recorded";

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const user = req.user;
  let stats;

  if (user.role === "super_admin") {
    const [students, teachers, parents, activeAccounts] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ role: "parent" }),
      User.countDocuments({ status: "active" }),
    ]);
    stats = [
      { label: "Students", value: students.toLocaleString("en-IN"), note: "Student accounts in the institute" },
      { label: "Teachers", value: teachers.toLocaleString("en-IN"), note: "Teacher accounts in the institute" },
      { label: "Parents", value: parents.toLocaleString("en-IN"), note: "Parent accounts in the institute" },
      { label: "Active accounts", value: activeAccounts.toLocaleString("en-IN"), note: "Accounts currently marked active" },
    ];
  } else {
    stats = [
      { label: "Account status", value: user.status === "active" ? "Active" : user.status, note: "Current account access status" },
      { label: "Portal", value: user.role.replaceAll("_", " "), note: "Your assigned portal" },
      { label: "Member since", value: dateLabel(user.createdAt), note: "Date your account was created" },
      { label: "Last sign-in", value: dateLabel(user.lastLoginAt), note: "Most recent recorded login" },
    ];
  }

  res.json({ stats });
});
