const Registration = require("../models/Registration");

exports.registerEvent = async (req, res) => {
  try {
    const existing = await Registration.findOne({
      event_id: req.body.event_id,
      user_id: req.user.id,
    });

    if (existing) {
      return res.status(400).json({ message: "Already registered" });
    }

    const registration = await Registration.create({
      event_id: req.body.event_id,
      user_id: req.user.id,
    });

    res.status(201).json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRegistrationsByEvent = async (req, res) => {
  try {
    const registrations = await Registration.find({
      event_id: req.params.eventId,
    })
      .populate("user_id", "name email college")
      .populate("event_id", "title");

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateRegistrationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const registration = await Registration.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyRegistrationStatus = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      event_id: req.params.eventId,
      user_id: req.user.id,
    });

    // if not registered → null
    res.json(registration);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

