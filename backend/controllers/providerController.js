const User = require("../models/User");

const applyProvider = async (req, res) => {
  try {
    const { providerDocuments } = req.body;

    if (
      !Array.isArray(providerDocuments) ||
      providerDocuments.length === 0 ||
      providerDocuments.some((doc) => typeof doc !== "string" || !doc.trim())
    ) {
      return res.status(400).json({
        message: "Please provide valid provider documents",
      });
    }

    const user = await User.findById(req.user._id);

    if (user.role === "Admin") {
      return res.status(400).json({
        message: "Admin cannot apply as a provider",
      });
    }

    if (user.providerStatus === "Pending") {
      return res.status(400).json({
        message: "Application already submitted",
      });
    }

    if (user.providerStatus === "Approved") {
      return res.status(400).json({
        message: "Provider account is already approved",
      });
    }

    user.role = "Provider";
    user.providerDocuments = providerDocuments;
    user.providerStatus = "Pending";
    user.isVerified = false;

    await user.save();

    res.status(200).json({
      message: "Provider application submitted successfully",
      providerStatus: user.providerStatus,
    });
  } catch (error) {
    res.status(500).json({ message: "Provider application failed" });
  }
};

const reviewProvider = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    const user = await User.findOne({
      _id: req.params.id,
      role: "Provider",
    });

    if (!user) {
      return res.status(404).json({
        message: "Provider not found",
      });
    }

    if (user.providerStatus !== "Pending") {
      return res.status(400).json({
        message: "Only pending applications can be reviewed",
      });
    }

    user.providerStatus = status;
    user.isVerified = status === "Approved";

    await user.save();

    res.json({
      message: `Provider ${status.toLowerCase()} successfully`,
      providerStatus: user.providerStatus,
      isVerified: user.isVerified,
    });
  } catch (error) {
    res.status(500).json({ message: "Provider review failed" });
  }
};

const getProviders = async (req, res) => {
  try {
    const providers = await User.find({
      role: "Provider",
    }).select("name email phone area providerStatus isVerified");

    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch providers" });
  }
};

module.exports = { applyProvider, reviewProvider, getProviders };
