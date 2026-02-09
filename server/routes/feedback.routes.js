const express = require("express");
const router = express.Router();

const {
  addFeedback,
  getFeedbackByEvent,
} = require("../controllers/feedback.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.post("/", auth, role("student"), addFeedback);
router.get(
  "/event/:eventId",
  auth,
  role("college_admin"),
  getFeedbackByEvent
);

module.exports = router;
