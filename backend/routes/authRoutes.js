
const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");

const {
  signup,
  login,
  adminSignup,
} = require("../controllers/authController");

router.post("/signup", signup);
router.post("/login", login);
router.post("/admin-signup", adminSignup);

router.get("/me", protect, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

router.get("/admin-test", protect, authorize("Admin"), (req, res) => {
  res.json({ message: "Admin access granted" });
});

module.exports = router;
