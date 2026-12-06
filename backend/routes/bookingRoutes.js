const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

const {
  createBooking,
  getMyBookings,
  updateBookingStatus,
  assignProvider
} = require("../controllers/bookingController");

router.post("/", protect, authorize("Customer"), createBooking);
router.get("/my", protect, getMyBookings);
router.patch("/:id/status", protect, updateBookingStatus);
router.patch("/:id/assign", protect, authorize("Admin"), assignProvider);

module.exports = router;