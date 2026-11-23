import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  shortName: { type: String, default: "" },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
  programs: [{ type: String }],
  vision: { type: String, default: "" },
  mission: { type: String, default: "" },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Department", departmentSchema);
