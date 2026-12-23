const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const errorHandler = require("./middleware/error.middleware");

const app = express();

app.use(helmet());

app.use(cors({ origin: process.env.CLIENT_URL || true }));

app.use(express.json());

if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/api/health", (req, res) =>
  res.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
  }),
);

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/services", require("./routes/service.routes"));
app.use("/api/incidents", require("./routes/incident.routes"));
app.use((req, res) =>
  res
    .status(404)
    .json({ success: false, message: "Route not found", errors: [] }),
);

app.use(errorHandler);

module.exports = app;
