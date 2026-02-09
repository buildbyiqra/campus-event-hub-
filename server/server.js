const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/auth.routes");
app.use("/api/auth", authRoutes);
const eventRoutes = require("./routes/event.routes");
app.use("/api/events", eventRoutes);
const registrationRoutes = require("./routes/registration.routes");
app.use("/api/registrations", registrationRoutes);
const feedbackRoutes = require("./routes/feedback.routes");
app.use("/api/feedback", feedbackRoutes);
const adminRoutes = require("./routes/admin.routes");
app.use("/api/admin", adminRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
