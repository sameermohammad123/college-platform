import mongoose from "mongoose";

const facultySchema = new mongoose.Schema({
  college: { type: mongoose.Schema.Types.ObjectId, ref: "College", default: null },
  name: { type: String, required: true, trim: true },
  designation: { type: String, default: "" },
  department: { type: String, required: true, trim: true },
  qualification: { type: String, default: "" },
  experience: { type: String, default: "" },
  specialization: [{ type: String, trim: true }],
  professionalIntro: { type: String, default: "" },
  researchPapers: [{ type: String, trim: true }],
  email: { type: String, lowercase: true, trim: true, default: "" },
  photo: { type: String, default: "" },
  teachingVideo: { type: String, default: "" },
  status: { type: String, enum: ["active", "resigned", "archived"], default: "active" },
  approved: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Faculty", facultySchema);
