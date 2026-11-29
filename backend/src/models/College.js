import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  category: { type: String, enum: ["engineering", "pharmacy", "management", "other"], default: "other" },
  description: { type: String, default: "" },
  courses: [{ type: String, trim: true }],
  image: { type: String, default: "" },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("College", collegeSchema);
