import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";

await connectDB();
const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  throw new Error("Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env");
}
const email = ADMIN_EMAIL.toLowerCase().trim();
const existing = await Admin.findOne({ email });
if (existing) {
  console.log(`Admin already exists: ${email}`);
} else {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await Admin.create({ name: ADMIN_NAME, email, passwordHash, role: "super_admin" });
  console.log(`Created super admin: ${email}`);
}
process.exit(0);
