
import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";

await connectDB();

const email = "admin@jits.example";
const newPassword = "JitsAdmin@2026";

try {
  const passwordHash = await bcrypt.hash(newPassword, 12);

  const admin = await Admin.findOneAndUpdate(
    { email },
    { passwordHash, active: true },
    { new: true }
  );

  if (!admin) {
    console.log("Admin account not found!");
  } else {
    console.log("Admin password updated successfully!");
    console.log("Email:", email);
    console.log("Password:", newPassword);
  }
} catch (error) {
  console.error("Password reset failed:", error);
} finally {
  process.exit(0);
}
