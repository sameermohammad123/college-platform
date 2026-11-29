import mongoose from "mongoose";

const placementSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  batch: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  companyLogo: { type: String, default: "" },
  packageLpa: { type: Number, required: true, min: 0 },
  photo: { type: String, default: "" },
  published: { type: Boolean, default: false },
  verified: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Placement", placementSchema);
