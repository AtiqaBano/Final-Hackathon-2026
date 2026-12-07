const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

const {
  payForBooking,
  getWallet,
  getPaymentHistory,
  getPaymentReceipt,
} = require("../controllers/paymentController");

router.get("/wallet", protect, authorize("Customer"), getWallet);

router.get("/history", protect, authorize("Customer"), getPaymentHistory);

router.get("/receipt/:paymentId", protect, authorize("Customer"), getPaymentReceipt);

router.post("/pay/:bookingId", protect, authorize("Customer"), payForBooking);

module.exports = router;
