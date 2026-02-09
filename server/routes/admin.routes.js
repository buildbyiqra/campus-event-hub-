const express = require("express");
const router = express.Router();

const { getAdminStats } = require("../controllers/admin.controller");

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.get("/stats", auth, role("college_admin"), getAdminStats);

module.exports = router;
