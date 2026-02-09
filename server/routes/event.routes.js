const express = require("express");
const router = express.Router();

const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  toggleRegistration,
} = require("../controllers/event.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

// ✅ Create (admin)
router.post("/", auth, role("college_admin"), createEvent);

// ✅ List (public)
router.get("/", getAllEvents);

// ✅ Single event (public) -> used by "View"
router.get("/:id", getEventById);

// ✅ Update (admin) -> used by "Edit"
router.put("/:id", auth, role("college_admin"), updateEvent);

// ✅ Delete (admin) -> used by "Delete"
router.delete("/:id", auth, role("college_admin"), deleteEvent);

// ✅ Open/Close registrations (admin) -> used by "Close/Open Registrations"
router.patch("/:id/registration", auth, role("college_admin"), toggleRegistration);

module.exports = router;
