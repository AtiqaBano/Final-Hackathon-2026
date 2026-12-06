
const Booking = require("../models/Booking");
const Service = require("../models/Service");
const Counter = require("../models/Counter");
const User = require("../models/User");
const Notification = require("../models/Notification");

const sendNotification = async (req, userId, message, bookingId) => {
  const notification = await Notification.create({
    user: userId,
    message,
    booking: bookingId
  });

  const io = req.app.get("io");

  if (io) {
    io.to(`user:${userId}`).emit("newNotification", notification);
  }

  return notification;
};

const createBooking = async (req, res) => {
  try {
    const {
      serviceId,
      serviceName,
      category,
      area,
      address,
      scheduledAt,
      amount
    } = req.body;

    const service = await Service.findOne({ serviceId, isActive: true });

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    if (amount < service.minPrice || amount > service.maxPrice) {
      return res.status(400).json({
        message: `Amount must be between ${service.minPrice} and ${service.maxPrice}`
      });
    }

    if (new Date(scheduledAt) <= new Date()) {
      return res.status(400).json({
        message: "Please select a future date and time"
      });
    }

    const year = new Date().getFullYear();

    const counter = await Counter.findByIdAndUpdate(
      `booking_${year}`,
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const trackingNumber = `SH-${year}-${String(counter.sequence).padStart(4, "0")}`;

    const booking = await Booking.create({
      trackingNumber,
      customer: req.user._id,
      service: service._id,
      serviceName: serviceName || service.name,
      category: category || service.category,
      area,
      address,
      scheduledAt,
      amount,
      status: "Requested",
      statusHistory: [{
        status: "Requested",
        updatedBy: req.user._id,
        note: "Booking created",
        changedAt: new Date()
      }]
    });

    res.status(201).json({
      message: "Booking created successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "Customer") {
      filter.customer = req.user._id;
    } else if (req.user.role === "Provider") {
      filter.provider = req.user._id;
    }

    const bookings = await Booking.find(filter)
      .populate("customer", "name email phone")
      .populate("provider", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const allowedStatuses = [
      "Requested",
      "Accepted",
      "On the way",
      "In Progress",
      "Completed",
      "Cancelled"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status" });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (
      req.user.role === "Provider" &&
      (!req.user.isVerified || req.user.providerStatus !== "Approved")
    ) {
      return res.status(403).json({
        message: "Only verified providers can update bookings"
      });
    }

    const isAdmin = req.user.role === "Admin";
    const isCustomer = booking.customer.toString() === req.user._id.toString();
    const isProvider = booking.provider &&
      booking.provider.toString() === req.user._id.toString();

    if (!isAdmin && !isCustomer && !isProvider) {
      return res.status(403).json({
        message: "You are not allowed to update this booking"
      });
    }

    if (req.user.role === "Customer" && status !== "Cancelled") {
      return res.status(403).json({
        message: "Customers can only cancel their booking"
      });
    }

    if (req.user.role === "Provider" && !isProvider) {
      return res.status(403).json({
        message: "This booking is not assigned to you"
      });
    }

    const transitions = {
      Requested: ["Accepted", "Cancelled"],
      Accepted: ["On the way", "Cancelled"],
      "On the way": ["In Progress", "Cancelled"],
      "In Progress": ["Completed"],
      Completed: [],
      Cancelled: []
    };

    if (!isAdmin && !transitions[booking.status].includes(status)) {
      return res.status(400).json({
        message: `Cannot change status from ${booking.status} to ${status}`
      });
    }

    booking.status = status;

    booking.statusHistory.push({
      status,
      updatedBy: req.user._id,
      note: note || `Booking status changed to ${status}`,
      changedAt: new Date()
    });

    await booking.save();

    await sendNotification(
      req,
      booking.customer,
      `Your booking ${booking.trackingNumber} is now ${status}.`,
      booking._id
    );

    if (booking.provider) {
      await sendNotification(
        req,
        booking.provider,
        `Booking ${booking.trackingNumber} status changed to ${status}.`,
        booking._id
      );
    }

    res.status(200).json({
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignProvider = async (req, res) => {
  try {
    const { providerId } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const provider = await User.findOne({
      _id: providerId,
      role: "Provider",
      isVerified: true,
      providerStatus: "Approved"
    });

    if (!provider) {
      return res.status(404).json({
        message: "Verified provider not found"
      });
    }

    if (booking.provider) {
      return res.status(400).json({
        message: "A provider is already assigned"
      });
    }

    booking.provider = provider._id;
    await booking.save();

    await sendNotification(
      req,
      provider._id,
      `New booking assigned: ${booking.trackingNumber}.`,
      booking._id
    );

    await sendNotification(
      req,
      booking.customer,
      `A provider has been assigned to booking ${booking.trackingNumber}.`,
      booking._id
    );

    res.status(200).json({
      message: "Provider assigned successfully",
      booking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  updateBookingStatus,
  assignProvider
};
