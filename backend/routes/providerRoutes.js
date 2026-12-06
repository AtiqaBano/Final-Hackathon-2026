const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");
const {
  applyProvider,
  reviewProvider,
  getProviders
} = require("../controllers/providerController");

router.post("/apply", protect, applyProvider);
router.patch("/:id/review", protect, authorize("Admin"), reviewProvider);
router.get("/", protect, authorize("Admin"), getProviders);

module.exports = router;