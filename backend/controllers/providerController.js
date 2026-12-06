const User = require("../models/User");

const applyProvider = async (req, res) => {
  try {
    const { providerDocuments } = req.body;

    if (!providerDocuments || providerDocuments.length === 0) {
      return res.status(400).json({
        message: "Please provide your documents"
      });
    }

    const user = await User.findById(req.user._id);

    if (user.providerStatus === "Pending") {
      return res.status(400).json({
        message: "Application already submitted"
      });
    }

    user.role = "Provider";
    user.providerDocuments = providerDocuments;
    user.providerStatus = "Pending";
    user.isVerified = false;

    await user.save();

    res.status(200).json({
      message: "Provider application submitted successfully",
      providerStatus: user.providerStatus
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reviewProvider = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected"
      });
    }

    const user = await User.findById(req.params.id);

    if (!user || user.role !== "Provider") {
      return res.status(404).json({
        message: "Provider not found"
      });
    }

    user.providerStatus = status;
    user.isVerified = status === "Approved";

    await user.save();

    res.status(200).json({
      message: `Provider ${status.toLowerCase()} successfully`,
      providerStatus: user.providerStatus,
      isVerified: user.isVerified
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProviders = async (req, res) => {
  try {
    const providers = await User.find({
      role: "Provider"
    }).select("name email providerStatus isVerified");

    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = { applyProvider, reviewProvider , getProviders };