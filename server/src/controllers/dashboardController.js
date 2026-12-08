
import User from "../models/User.js";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const dateLabel = (value) => value
  ? new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(value)
  : "Not recorded";

const stat = (label, value, note) => ({
  label,
  value: String(value),
  note
});

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const user = req.user;
  let stats = [];
  let teacherBatches = [];

  // SUPER ADMIN DASHBOARD
  if (user.role === "super_admin") {
    const [
      students,
      teachers,
      parents,
      activeAccounts
    ] = await Promise.all([
      Student.countDocuments(),
      User.countDocuments({ role: "teacher" }),
      User.countDocuments({ role: "parent" }),
      User.countDocuments({ status: "active" })
    ]);

    stats = [
      stat("Students", students.toLocaleString("en-IN"),
        "Registered student records"),

      stat("Teachers", teachers.toLocaleString("en-IN"),
        "Teacher accounts in the institute"),

      stat("Parents", parents.toLocaleString("en-IN"),
        "Parent accounts in the institute"),

      stat("Active Accounts", activeAccounts.toLocaleString("en-IN"),
        "Accounts currently active")
    ];
  }

  // STUDENT DASHBOARD
  else if (user.role === "student") {
    const student = await Student.findOne({
      user: user._id
    }).select(
      "admissionNumber className section academicYear enrollmentStatus admissionDate"
    );

    if (student) {
      stats = [
        stat("Admission Number", student.admissionNumber,
          "Your institute admission ID"),

        stat(
          "Class",
          `${student.className}${student.section ? ` - ${student.section}` : ""}`,
          "Your current class and section"
        ),

        stat("Academic Year", student.academicYear,
          "Your registered academic session"),

        stat("Enrollment Status", student.enrollmentStatus,
          "Your current enrollment status")
      ];
    } else {
      stats = [
        stat("Profile", "Not found",
          "Your student profile has not been created yet"),

        stat("Account Status", "Active",
          "Your login account is active"),

        stat("Member Since", dateLabel(user.createdAt),
          "Your registration date"),

        stat("Portal", "Student",
          "Your assigned portal")
      ];
    }
  }

  // PARENT DASHBOARD
  else if (user.role === "parent") {
    const children = await Student.find({
      parent: user._id
    }).select(
      "admissionNumber className section academicYear enrollmentStatus"
    );

    const classNames = [
      ...new Set(children.map(child => child.className))
    ];

    stats = [
      stat("Linked Children", children.length,
        "Students connected to your parent account"),

      stat("Classes", classNames.length
        ? classNames.join(", ")
        : "Not available",
        "Classes of your linked children"),

      stat("Account Status",
        user.status === "active" ? "Active" : user.status,
        "Your parent portal access"),

      stat("Member Since", dateLabel(user.createdAt),
        "Your account creation date")
    ];
  }

  // TEACHER DASHBOARD
  else if (user.role === "teacher") {
    const teacher = await Teacher.findOne({
      user: user._id
    }).populate(
      "assignments.batch",
      "className batchName section academicYear subjects status"
    );

    const assignments = teacher?.assignments || [];

    // Remove missing or deleted batches.
    teacherBatches = assignments
      .filter(assignment => assignment.batch)
      .map(assignment => ({
        id: assignment.batch._id.toString(),
        className: assignment.batch.className,
        batchName: assignment.batch.batchName,
        section: assignment.batch.section || "",
        academicYear: assignment.batch.academicYear,
        subjects: assignment.subjects || [],
        status: assignment.batch.status
      }));

    // Count active students in the teacher's assigned batches.
    const batchIds = teacherBatches.map(batch => batch.id);

    let totalStudents = 0;

    if (batchIds.length > 0) {
      totalStudents = await Student.countDocuments({
        batch: { $in: batchIds },
        enrollmentStatus: "active"
      });
    }

    stats = [
      stat(
        "Assigned batches",
        teacherBatches.length,
        "Batches assigned to your account"
      ),

      stat(
        "Students",
        totalStudents,
        "Active students in your assigned batches"
      ),

      stat(
        "Account Status",
        user.status === "active" ? "Active" : user.status,
        "Your teacher account status"
      ),

      stat(
        "Member Since",
        dateLabel(user.createdAt),
        "Your account creation date"
      )
    ];
  }

  res.json({
    stats,
    teacherBatches
  });
});