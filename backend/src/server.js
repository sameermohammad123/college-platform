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
import uploadRoutes from "./routes/uploads.js";
import portalRoutes from "./routes/portal.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const trustProxyHops = process.env.TRUST_PROXY ?? "0";
if (!/^[0-9]+$/.test(trustProxyHops)) {
  throw new Error("TRUST_PROXY must be a non-negative integer (use 1 only behind one trusted proxy)");
}
app.set("trust proxy", Number(trustProxyHops));

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV === "production") {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === "replace_with_a_long_random_secret") {
    throw new Error("Production requires a unique JWT_SECRET of at least 32 characters");
  }
  if (allowedOrigins.length === 0 || allowedOrigins.some((origin) => origin.includes("localhost"))) {
    throw new Error("Production CLIENT_ORIGIN must contain the deployed frontend origin(s), not localhost");
  }
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "JITS API" }));
app.use("/api/auth", authRoutes);
app.use("/api/portal", portalRoutes);
app.use("/api/admin", portalRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/uploads", uploadRoutes);
app.use("/api", collegeContentRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5001;
connectDB().then(() => app.listen(port, () => console.log(`JITS API running on ${port}`)))
  .catch((error) => { console.error("Startup failed", error); process.exit(1); });
