const Event = require("../models/Event");
const Registration = require("../models/Registration");
const Feedback = require("../models/Feedback");

exports.getAdminStats = async (req, res) => {
  try {
    // Total events
    const totalEvents = await Event.countDocuments();

    // Total registrations
    const totalRegistrations = await Registration.countDocuments();

    // Approved registrations
    const approvedRegistrations = await Registration.countDocuments({
      status: "approved",
    });

    // Pending registrations
    const pendingRegistrations = await Registration.countDocuments({
      status: "pending",
    });

    // Average rating
    const ratingData = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    const averageRating =
      ratingData.length > 0 ? ratingData[0].averageRating.toFixed(2) : 0;

    res.json({
      totalEvents,
      totalRegistrations,
      approvedRegistrations,
      pendingRegistrations,
      averageRating,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
