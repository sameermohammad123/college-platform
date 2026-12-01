import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";

const email = String(process.env.ADMIN_EMAIL || "").toLowerCase().trim();
const newPassword = process.env.ADMIN_PASSWORD || "";

if (!email || !newPassword || newPassword === "SET_YOUR_OWN_STRONG_PASSWORD") {
  throw new Error("Set your real ADMIN_EMAIL and a new strong ADMIN_PASSWORD in backend/.env first.");
}
if (newPassword.length < 12) {
  throw new Error("Use an ADMIN_PASSWORD with at least 12 characters.");
}

try {
  await connectDB();
  const passwordHash = await bcrypt.hash(newPassword, 12);
  const admin = await Admin.findOneAndUpdate(
    { email },
    { passwordHash, active: true },
    { new: true }
  );

  if (!admin) {
    console.error("No admin account found for", email, ". Check ADMIN_EMAIL in backend/.env.");
    process.exitCode = 1;
  } else {
    console.log("Admin password updated successfully for:", admin.email);
  }
} catch (error) {
  console.error("Password reset failed:", error.message);
  process.exitCode = 1;
} finally {
  await import("mongoose").then(({ default: mongoose }) => mongoose.disconnect()).catch(() => {});
}
