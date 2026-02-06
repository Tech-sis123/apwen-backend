const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    matricNumber: {
      type: String,
      trim: true,
      sparse: true, // allows null/undefined but still enforces uniqueness when present
    },
    faculty: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    level: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    gender: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: String,
      trim: true,
    },

    session: {
      type: String,
      trim: true,
      default: '2023/2024',
    },
    role: {
      type: String,
      enum: ['member', 'admin', 'exco', 'guest'],
      default: 'member',
      trim: true,
    },
  },
  {
    timestamps: true,
    strict: false, // still allows extra fields if frontend sends them
  }
);

// Unique indexes
memberSchema.index({ email: 1 }, { unique: true });
memberSchema.index({ matricNumber: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Member', memberSchema);