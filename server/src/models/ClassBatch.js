import mongoose from "mongoose";

const classBatchSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      enum: [
        "Nursery", "LKG", "UKG",
        "Class 1", "Class 2", "Class 3",
        "Class 4", "Class 5", "Class 6",
        "Class 7", "Class 8", "Class 9",
        "Class 10", "Class 11", "Class 12",
        "CUET"
      ]
    },

    batchName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    section: {
      type: String,
      trim: true,
      maxlength: 20,
      default: ""
    },

    academicYear: {
      type: String,
      required: true,
      trim: true
    },

    subjects: {
      type: [{
        type: String,
        trim: true,
        maxlength: 60
      }],
      default: []
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    capacity: {
      type: Number,
      min: 1,
      default: 40
    },

    startDate: Date,
    endDate: Date,

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

classBatchSchema.index(
  {
    className: 1,
    batchName: 1,
    section: 1,
    academicYear: 1
  },
  { unique: true }
);

const ClassBatch = mongoose.model("ClassBatch", classBatchSchema);

export default ClassBatch;