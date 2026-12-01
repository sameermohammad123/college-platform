import mongoose from "mongoose";

const facilitySchema = new mongoose.Schema({
  collegeCode: { type: String, default: "JITS", uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  department: { type: String, default: "", trim: true },
  description: { type: String, default: "" },
  images: [{ type: String }],
  videoUrl: { type: String, default: "" },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model("Facility", facilitySchema);
