import mongoose from "mongoose";

const enquiryNoteSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 2000 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  course: { type: String, default: "" },
  message: { type: String, default: "", maxlength: 2000 },
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },
  followUpAt: { type: Date, default: null },
  notes: { type: [enquiryNoteSchema], default: [] }
}, { timestamps: true });

export default mongoose.model("Enquiry", enquirySchema);
