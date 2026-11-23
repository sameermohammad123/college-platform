import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  category: { type: String, default: "Campus" },
  summary: { type: String, default: "" },
  date: { type: Date },
  image: { type: String, default: "" },
  published: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
