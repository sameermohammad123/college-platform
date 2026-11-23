import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  course: { type: String, default: "" },
  message: { type: String, default: "", maxlength: 2000 },
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new" }
}, { timestamps: true });

export default mongoose.model("Enquiry", enquirySchema);
