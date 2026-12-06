const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");
const {
  payForBooking,
  getWallet,
} = require("../controllers/paymentController");

router.get("/wallet", protect, authorize("Customer"), getWallet);
router.post("/pay/:bookingId", protect, authorize("Customer"), payForBooking);

module.exports = router;