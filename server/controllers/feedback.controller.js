const Feedback = require("../models/Feedback");

exports.addFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.create({
      event_id: req.body.event_id,
      user_id: req.user.id,
      rating: req.body.rating,
      comments: req.body.comments,
    });

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFeedbackByEvent = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({
      event_id: req.params.eventId,
    }).populate("user_id", "name");

    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
