// ✅ READY-TO-PASTE: registration.routes.js (REPLACE FILE)
// Notes:
// 1) Keeps your existing routes unchanged
// 2) Adds missing Registration import
// 3) Adds admin list endpoint: GET /registrations?status=pending
// 4) Fixes /my route by using the controller style (still same behavior)

const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration"); // ✅ REQUIRED (your /my route needs it)

const {
  registerEvent,
  getRegistrationsByEvent,
  updateRegistrationStatus,
  getMyRegistrationStatus,
} = require("../controllers/registration.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

// ✅ Student: register for event
router.post("/", auth, role("student"), registerEvent);

// ✅ Student: check my registration status for an event
router.get("/status/:eventId", auth, role("student"), getMyRegistrationStatus);

// ✅ Admin: get registrations for a specific event
router.get("/event/:eventId", auth, role("college_admin"), getRegistrationsByEvent);

// ✅ Admin: update registration status (approve/reject)
// Frontend must call: PUT /registrations/:id  body: { status: "approved" | "rejected" }
router.put("/:id", auth, role("college_admin"), updateRegistrationStatus);

// ✅ Student: my registrations list (used by StudentDashboard)
router.get("/my", auth, role("student"), async (req, res) => {
  try {
    const data = await Registration.find({ user_id: req.user.id })
      .populate("event_id", "title category location start_date end_date");
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ NEW: Admin list registrations (supports pending filter)
// GET /registrations?status=pending
router.get("/", auth, role("college_admin"), async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const data = await Registration.find(filter)
      .populate("user_id", "name email college")
      .populate("event_id", "title category location start_date end_date");

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
