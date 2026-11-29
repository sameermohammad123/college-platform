import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import collegeContentRoutes from "./routes/collegeContent.js";
import uploadRoutes from "./routes/uploads.js";\nimport portalRoutes from "./routes/portal.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "JITS API" }));
app.use("/api/auth", authRoutes);\napp.use("/api/portal", portalRoutes);\napp.use("/api/admin", portalRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/uploads", uploadRoutes);
app.use("/api", collegeContentRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5001;
connectDB().then(() => app.listen(port, () => console.log(`JITS API running on ${port}`)))
  .catch((error) => { console.error("Startup failed", error); process.exit(1); });
