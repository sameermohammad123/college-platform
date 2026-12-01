import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema({
  role: { type: String, enum: ["user", "assistant", "staff"], required: true },
  content: { type: String, required: true, maxlength: 2000 },
  senderName: { type: String, trim: true, maxlength: 120, default: "" },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const chatConversationSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  messages: { type: [chatMessageSchema], default: [] },
  status: { type: String, enum: ["new", "in_progress", "resolved"], default: "new", index: true },
  visitor: {
    name: { type: String, trim: true, maxlength: 120, default: "" },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
    phone: { type: String, trim: true, maxlength: 30, default: "" }
  },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null, index: true },
  lastMessageAt: { type: Date, default: Date.now, index: true },
  channel: { type: String, enum: ["admissions"], default: "admissions", index: true },
  source: { type: String, default: "website" }
}, { timestamps: true });

export default mongoose.model("ChatConversation", chatConversationSchema);
