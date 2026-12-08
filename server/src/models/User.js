
import mongoose from "mongoose";

const refreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: {
      type: String,
      required: true
    },
    expiresAt: {
      type: Date,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 20
    },

    passwordHash: {
      type: String,
      required: function () {
        return this.status !== "pending";
      },
      select: false
    },

    role: {
      type: String,
      enum: ["super_admin", "teacher", "student", "parent"],
      default: "student"
    },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended", "pending"],
      default: "active"
    },

    // Hashed one-time student activation code.
    activationCodeHash: {
      type: String,
      default: undefined,
      select: false
    },

    // Activation code expiration.
    activationCodeExpiresAt: {
      type: Date,
      default: undefined,
      select: false
    },

    refreshTokens: {
      type: [refreshTokenSchema],
      default: [],
      select: false
    },

    lastLoginAt: Date
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);

export default User;