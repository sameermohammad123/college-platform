import mongoose from "mongoose";

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  category: { 
    type: String, 
    enum: ["academic", "examination", "placements", "events", "general"], 
    default: "general" 
  },
  summary: { type: String, default: "" },
  content: { type: String, default: "" },
  date: { type: Date, default: Date.now },
  refNumber: { type: String, default: "" },
  isUrgent: { type: Boolean, default: false },
  attachmentUrl: { type: String, default: "" },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("Notice", noticeSchema);
