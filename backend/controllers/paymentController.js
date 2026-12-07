const mongoose = require("mongoose");
const User = require("../models/User");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");

const payForBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { bookingId } = req.params;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
      return res.status(400).json({
        message: "Idempotency-Key header is required",
      });
    }

    const existingPayment = await Payment.findOne({ idempotencyKey });

    if (existingPayment) {
      return res.status(200).json({
        message: "Payment already processed",
        payment: existingPayment,
      });
    }

    let result;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        customer: req.user._id,
      }).session(session);

      if (!booking) throw new Error("Booking not found");
      if (booking.paymentStatus === "Paid") {
        throw new Error("This booking has already been paid");
      }
      if (booking.status === "Cancelled") {
        throw new Error("Cancelled booking cannot be paid");
      }

      const customer = await User.findOneAndUpdate(
        {
          _id: req.user._id,
          walletBalance: { $gte: booking.amount },
        },
        { $inc: { walletBalance: -booking.amount } },
        { new: true, session }
      );

      if (!customer) throw new Error("Insufficient wallet balance");

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          customer: req.user._id,
          paymentStatus: "Pending",
        },
        { $set: { paymentStatus: "Paid" } },
        { new: true, session }
      );

      if (!updatedBooking) {
        throw new Error("Booking payment could not be completed");
      }

      const receiptNumber = `RCT-${Date.now()}`;

      const [payment] = await Payment.create(
        [{
          customer: req.user._id,
          booking: booking._id,
          amount: booking.amount,
          idempotencyKey,
          receiptNumber,
          status: "Successful",
        }],
        { session }
      );

      result = {
        payment,
        walletBalance: customer.walletBalance,
      };
    });

    return res.status(200).json({
      message: "Payment successful",
      ...result,
    });
  } catch (error) {
    if (error.code === 11000) {
      const payment = await Payment.findOne({
        idempotencyKey: req.headers["idempotency-key"],
      });

      if (payment) {
        return res.status(200).json({
          message: "Payment already processed",
          payment,
        });
      }
    }

    return res.status(400).json({
      message: error.message || "Payment failed",
    });
  } finally {
    session.endSession();
  }
};

const getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("walletBalance");

    res.status(200).json({
      walletBalance: user.walletBalance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({
      customer: req.user._id,
    })
      .populate("booking", "trackingNumber serviceName status")
      .sort({ createdAt: -1 });

    res.status(200).json({ payments });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Unable to load payment history",
    });
  }
};

const getPaymentReceipt = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.paymentId,
      customer: req.user._id,
    }).populate(
      "booking",
      "trackingNumber serviceName status amount"
    );

    if (!payment) {
      return res.status(404).json({
        message: "Payment receipt not found",
      });
    }

    res.status(200).json({ payment });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Unable to load receipt",
    });
  }
};

module.exports = {
  payForBooking,
  getWallet,
  getPaymentHistory,
  getPaymentReceipt,
};
