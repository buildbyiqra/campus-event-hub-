const Event = require("../models/Event");

// ✅ Create
exports.createEvent = async (req, res) => {
  try {
    const event = await Event.create({
      college_id: req.user.id,
      ...req.body,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get all
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().populate("college_id", "name college");
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get single by ID (for View)
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findById(id).populate("college_id", "name college");
    if (!event) return res.status(404).json({ message: "Event not found" });

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Update (for Edit)
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Event.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Event not found" });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Delete (for Delete)
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Event not found" });

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Open/Close registrations
// Requires Event schema field: registrationOpen: { type: Boolean, default: true }
exports.toggleRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const { isOpen } = req.body;

    const updated = await Event.findByIdAndUpdate(
      id,
      { registrationOpen: Boolean(isOpen) },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Event not found" });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
