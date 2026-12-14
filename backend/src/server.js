import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import consignmentRoutes from "./routes/consignmentRoutes.js";
import pricingRoutes from "./routes/pricingRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

const normalizeOrigin = (url = "") => url.trim().replace(/\/+$/, "");
const allowedOrigin = normalizeOrigin(
  process.env.CLIENT_ORIGIN || "http://localhost:5173",
);

// 1. CORS FIRST — before all routes so preflight OPTIONS and headers work
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || normalizeOrigin(origin) === allowedOrigin) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

// 2. Body parser SECOND — so req.body works in controllers
app.use(express.json());

// 3. Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "SwiftEx API" });
});

// 4. Routes (each mounted ONCE)
app.use("/api/auth", authRoutes);
app.use("/api/consignments", consignmentRoutes);
app.use("/api/pricing", pricingRoutes);

// 5. 404 for unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API route not found." });
});

// 6. Centralized error handler (must be LAST)
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) {
    return res.status(409).json({ message: "Duplicate tracking ID conflict." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  return res.status(500).json({ message: "Internal server error." });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftEx backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
