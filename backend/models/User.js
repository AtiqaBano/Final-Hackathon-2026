
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    phone: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["Customer", "Provider", "Admin"],
      default: "Customer",
    },
    area: {
      type: String,
      default: "",
    },
    walletBalance: {
      type: Number,
      default: 5000,
      min: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    providerDocuments: [{
      type: String,
    }],
    providerStatus: {
      type: String,
      enum: ["Not Applied", "Pending", "Approved", "Rejected"],
      default: "Not Applied",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
