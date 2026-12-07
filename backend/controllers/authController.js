
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const createAccount = async (req, res, forcedRole = null) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      area,
      role: requestedRole,
      inviteCode,
    } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const role = forcedRole || requestedRole || "Customer";

    if (!["Customer", "Provider", "Admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid account role" });
    }

    if (role === "Admin") {
      if (
        !process.env.ADMIN_INVITE_CODE ||
        typeof inviteCode !== "string" ||
        inviteCode !== process.env.ADMIN_INVITE_CODE
      ) {
        return res.status(403).json({
          message: "Invalid admin invitation code",
        });
      }
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const userData = {
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim() || "",
      area: area?.trim() || "",
      role,
    };

    if (role === "Provider") {
      userData.providerStatus = "Pending";
      userData.isVerified = false;
    }

    const user = await User.create(userData);

    const response = {
      message:
        role === "Provider"
          ? "Provider application submitted. Waiting for admin approval."
          : "Account created successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        providerStatus: user.providerStatus,
      },
    };

    if (role !== "Provider") {
      response.token = generateToken(user);
    }

    return res.status(201).json(response);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    console.error("Signup error:", error);
    return res.status(500).json({
      message: "Account creation failed",
    });
  }
};

// Customer, Provider and Admin signup
exports.signup = async (req, res) => {
  return createAccount(req, res);
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (user.role === "Provider" && user.providerStatus !== "Approved") {
      return res.status(403).json({
        message:
          user.providerStatus === "Rejected"
            ? "Your provider application was rejected. Please contact admin."
            : "Your provider account is waiting for admin approval.",
        providerStatus: user.providerStatus,
      });
    }

    const token = generateToken(user);

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        providerStatus: user.providerStatus,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Login failed",
    });
  }
};

// Backward-compatible admin signup route
exports.adminSignup = async (req, res) => {
  return createAccount(req, res, "Admin");
};
