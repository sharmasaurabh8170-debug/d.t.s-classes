import mongoose from "mongoose";

const teacherAssignmentSchema = new mongoose.Schema(
  {
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClassBatch",
      required: true
    },

    subjects: {
      type: [{
        type: String,
        trim: true,
        maxlength: 60
      }],
      default: []
    }
  },
  { _id: false }
);

const teacherSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    teacherCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },

    qualification: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ""
    },

    specialization: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ""
    },

    experienceYears: {
      type: Number,
      min: 0,
      max: 60,
      default: 0
    },

    joiningDate: {
      type: Date,
      default: null
    },

    assignments: {
      type: [teacherAssignmentSchema],
      default: []
    },

    employmentStatus: {
      type: String,
      enum: ["active", "inactive", "on_leave"],
      default: "active"
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Index for finding teachers assigned to a particular batch.
teacherSchema.index({ "assignments.batch": 1 });

const Teacher = mongoose.model("Teacher", teacherSchema);

export default Teacher;