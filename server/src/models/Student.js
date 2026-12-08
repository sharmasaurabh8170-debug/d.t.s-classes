import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    admissionNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    dateOfBirth: {
      type: Date
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"]
    },

    className: {
      type: String,
      required: true,
      enum: [
        "Nursery",
        "LKG",
        "UKG",
        "Class 1",
        "Class 2",
        "Class 3",
        "Class 4",
        "Class 5",
        "Class 6",
        "Class 7",
        "Class 8",
        "Class 9",
        "Class 10",
        "Class 11",
        "Class 12",
        "CUET"
      ]
    },

    section: {
      type: String,
      trim: true
    },

    academicYear: {
      type: String,
      required: true
    },

    address: {
      type: String,
      trim: true
    },

    city: {
      type: String,
      trim: true
    },

    guardianName: {
      type: String,
      trim: true
    },

    guardianPhone: {
      type: String,
      trim: true
    },

    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    admissionDate: {
      type: Date,
      default: Date.now
    },

    enrollmentStatus: {
      type: String,
      enum: ["active", "completed", "transferred", "withdrawn"],
      default: "active"
    },

    previousSchool: {
      type: String,
      trim: true
    },

    remarks: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;