import { Router } from "express";
import bcrypt from "bcryptjs";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import Department from "../models/Department.js";
import Event from "../models/Event.js";
import Enquiry from "../models/Enquiry.js";
import Notice from "../models/Notice.js";
import ChatConversation from "../models/ChatConversation.js";
import Admin from "../models/Admin.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const uploadsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");

async function removeManagedUpload(value) {
  if (typeof value !== "string" || !value.trim()) return;
  try {
    const pathname = new URL(value, "http://localhost").pathname;
    if (!pathname.startsWith("/uploads/")) return;
    const filename = path.basename(pathname);
    if (!filename || filename !== pathname.slice("/uploads/".length)) return;
    const target = path.resolve(uploadsRoot, filename);
    if (!target.startsWith(uploadsRoot + path.sep)) return;
    await fs.unlink(target).catch(() => {});
  } catch { /* Ignore external or malformed attachment URLs. */ }
}
router.use(requireAuth);

router.get("/dashboard", requireRole("super_admin", "editor"), async (req, res, next) => {
  try {
    const [departments, events, enquiries, newEnquiries, notices, chatConversations] = await Promise.all([
      Department.countDocuments(),
      Event.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "new" }),
      Notice.countDocuments(),
      ChatConversation.countDocuments()
    ]);
    res.json({ counts: { departments, events, enquiries, newEnquiries, notices, chatConversations }, admin: req.admin });
  } catch (error) { next(error); }
});

router.get("/departments", requireRole("super_admin", "editor"), async (req, res, next) => {
  try { res.json({ items: await Department.find().sort({ order: 1, name: 1 }) }); }
  catch (error) { next(error); }
});
router.post("/departments", requireRole("super_admin", "editor"), async (req, res, next) => {
  try { res.status(201).json({ item: await Department.create(req.body) }); }
  catch (error) { next(error); }
});
router.put("/departments/:id", requireRole("super_admin", "editor"), async (req, res, next) => {
  try {
    const item = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Department not found" });
    res.json({ item });
  } catch (error) { next(error); }
});
router.delete("/departments/:id", requireRole("super_admin"), async (req, res, next) => {
  try {
    const item = await Department.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Department not found" });
    res.json({ message: "Department deleted" });
  } catch (error) { next(error); }
});

router.get("/events", requireRole("super_admin", "editor"), async (req, res, next) => {
  try { res.json({ items: await Event.find().sort({ createdAt: -1 }) }); }
  catch (error) { next(error); }
});
router.post("/events", requireRole("super_admin", "editor"), async (req, res, next) => {
  try { res.status(201).json({ item: await Event.create(req.body) }); }
  catch (error) { next(error); }
});
router.put("/events/:id", requireRole("super_admin", "editor"), async (req, res, next) => {
  try {
    const item = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Event not found" });
    res.json({ item });
  } catch (error) { next(error); }
});
router.delete("/events/:id", requireRole("super_admin"), async (req, res, next) => {
  try {
    const item = await Event.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted" });
  } catch (error) { next(error); }
});

router.get("/notices", requireRole("super_admin", "editor"), async (req, res, next) => {
  try { res.json({ items: await Notice.find().sort({ date: -1 }) }); }
  catch (error) { next(error); }
});
router.post("/notices", requireRole("super_admin", "editor"), async (req, res, next) => {
  try { res.status(201).json({ item: await Notice.create(req.body) }); }
  catch (error) { next(error); }
});
router.put("/notices/:id", requireRole("super_admin", "editor"), async (req, res, next) => {
  try {
    const previous = await Notice.findById(req.params.id);
    if (!previous) return res.status(404).json({ message: "Notice not found" });
    const item = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Notice not found" });
    if (previous.attachmentUrl && previous.attachmentUrl !== item.attachmentUrl) {
      await removeManagedUpload(previous.attachmentUrl);
    }
    res.json({ item });
  } catch (error) { next(error); }
});
router.delete("/notices/:id", requireRole("super_admin"), async (req, res, next) => {
  try {
    const item = await Notice.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Notice not found" });
    await removeManagedUpload(item.attachmentUrl);
    res.json({ message: "Notice deleted" });
  } catch (error) { next(error); }
});

router.get("/enquiries", requireRole("super_admin", "editor", "admissions_staff"), async (req, res, next) => {
  try {
    const requestedPage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
    const filter = req.admin.role === "admissions_staff" ? { assignedTo: req.admin._id } : {};
    const status = String(req.query.status || "all");
    if (["new", "contacted", "closed"].includes(status)) filter.status = status;
    const search = String(req.query.search || "").trim().slice(0, 100);
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { course: { $regex: escaped, $options: "i" } }
      ];
    }
    const [total, summary] = await Promise.all([
      Enquiry.countDocuments(filter),
      Enquiry.aggregate([
        ...(req.admin.role === "admissions_staff" ? [{ $match: { assignedTo: req.admin._id } }] : []),
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ])
    ]);
    const pages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(requestedPage, pages);
    const items = await Enquiry.find(filter).populate("assignedTo", "name email role").populate("notes.createdBy", "name role").sort({ followUpAt: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean();
    const counts = { total: summary.reduce((sum, row) => sum + row.count, 0), new: 0, contacted: 0, closed: 0 };
    for (const row of summary) if (Object.prototype.hasOwnProperty.call(counts, row._id)) counts[row._id] = row.count;
    res.json({ items, total, page, pages, limit, counts });
  } catch (error) { next(error); }
});
router.patch("/enquiries/:id", requireRole("super_admin", "editor", "admissions_staff"), async (req, res, next) => {
  try {
    const status = req.body?.status;
    const hasStatus = Object.prototype.hasOwnProperty.call(req.body || {}, "status");
    const hasAssignment = Object.prototype.hasOwnProperty.call(req.body || {}, "assignedTo");
    const hasFollowUp = Object.prototype.hasOwnProperty.call(req.body || {}, "followUpAt");
    const note = String(req.body?.note || "").trim().slice(0, 2000);
    if (hasStatus && !["new", "contacted", "closed"].includes(status)) return res.status(400).json({ message: "Choose a valid enquiry status." });
    if (req.admin.role === "admissions_staff" && hasAssignment) return res.status(403).json({ message: "Admissions staff cannot reassign enquiries." });
    if (hasAssignment && req.body.assignedTo) {
      const assignee = await Admin.findOne({ _id: req.body.assignedTo, active: true, role: "admissions_staff" }).select("_id");
      if (!assignee) return res.status(400).json({ message: "Choose an active admissions staff member." });
    }
    let followUpAt;
    if (hasFollowUp && req.body.followUpAt) {
      followUpAt = new Date(req.body.followUpAt);
      if (Number.isNaN(followUpAt.getTime())) return res.status(400).json({ message: "Enter a valid follow-up date." });
    }
    const scope = { _id: req.params.id };
    if (req.admin.role === "admissions_staff") scope.assignedTo = req.admin._id;
    const item = await Enquiry.findOne(scope);
    if (!item) return res.status(404).json({ message: "Enquiry not found or not assigned to your account." });
    if (hasStatus) item.status = status;
    if (hasAssignment) item.assignedTo = req.body.assignedTo || null;
    if (hasFollowUp) item.followUpAt = req.body.followUpAt ? followUpAt : null;
    if (note) item.notes.push({ text: note, createdBy: req.admin._id });
    await item.save();
    await item.populate("assignedTo", "name email role");
    await item.populate("notes.createdBy", "name role");
    res.json({ item });
  } catch (error) { next(error); }
});

router.delete("/enquiries/:id", requireRole("super_admin"), async (req, res, next) => {
  try {
    const item = await Enquiry.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Enquiry not found" });
    res.json({ message: "Enquiry deleted" });
  } catch (error) { next(error); }
});

router.delete("/enquiries", requireRole("super_admin"), async (req, res, next) => {
  try {
    const result = await Enquiry.deleteMany({});
    res.json({ message: "All enquiries deleted", deletedCount: result.deletedCount });
  } catch (error) { next(error); }
});


router.get("/assistant-staff", requireRole("super_admin", "editor"), async (req, res, next) => {
  try {
    const items = await Admin.find({ active: true, role: "admissions_staff" }).select("name email role").sort({ name: 1 }).lean();
    res.json({ items });
  } catch (error) { next(error); }
});

router.post("/assistant-staff", requireRole("super_admin"), async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 120);
    const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 160);
    const password = String(req.body?.password || "");
    if (!name || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/.test(email) || password.length < 10) {
      return res.status(400).json({ message: "Enter a name, valid email and password with at least 10 characters." });
    }
    if (await Admin.exists({ email })) return res.status(409).json({ message: "An admin or staff account already uses this email." });
    const passwordHash = await bcrypt.hash(password, 12);
    const item = await Admin.create({ name, email, passwordHash, role: "admissions_staff" });
    res.status(201).json({ item: { _id: item._id, name: item.name, email: item.email, role: item.role } });
  } catch (error) { next(error); }
});

router.get("/assistant-conversations", requireRole("super_admin", "editor", "admissions_staff"), async (req, res, next) => {
  try {
    const requestedPage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 30));
    const filter = req.admin.role === "admissions_staff"
      ? { channel: "admissions", $and: [{ $or: [{ assignedTo: null }, { assignedTo: req.admin._id }] }] }
      : {};
    if (req.query.channel) {
      const requestedChannel = String(req.query.channel).slice(0, 30);
      if (req.admin.role === "admissions_staff" && requestedChannel !== "admissions") {
        return res.status(403).json({ message: "Admissions staff can only access admissions conversations." });
      }
      filter.channel = requestedChannel;
    }
    if (["new", "in_progress", "resolved"].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.assignedTo === "unassigned") filter.assignedTo = null;
    else if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
    const search = String(req.query.search || "").trim().slice(0, 100);
    if (search) {
      const safe = [...search].map((char) => ".^$*+?()[]{}|\\ ".trim().includes(char) ? "\\" + char : char).join("");
      filter.$and = [
        ...(filter.$and || []),
        { $or: [
          { "visitor.name": { $regex: safe, $options: "i" } },
          { "visitor.email": { $regex: safe, $options: "i" } },
          { "visitor.phone": { $regex: safe, $options: "i" } },
          { "messages.content": { $regex: safe, $options: "i" } }
        ] }
      ];
    }
    const total = await ChatConversation.countDocuments(filter);
    const pages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(requestedPage, pages);
    const items = await ChatConversation.find(filter).populate("assignedTo", "name email role").sort({ lastMessageAt: -1 }).skip((page - 1) * limit).limit(limit).lean();
    res.json({ items, total, page, pages, limit });
  } catch (error) { next(error); }
});


router.post("/assistant-conversations/:id/messages", requireRole("super_admin", "editor", "admissions_staff"), async (req, res, next) => {
  try {
    const content = String(req.body?.message || "").trim().slice(0, 2000);
    if (!content) return res.status(400).json({ message: "Please enter a reply." });
    const conversation = await ChatConversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found." });
    if (req.admin.role === "admissions_staff" &&
      (conversation.channel !== "admissions" || (conversation.assignedTo && conversation.assignedTo.toString() !== req.admin._id.toString()))) {
      return res.status(403).json({ message: "This conversation is assigned to another staff member or is outside your access." });
    }
    const item = await ChatConversation.findOneAndUpdate(
      { _id: conversation._id, channel: "admissions" },
      {
        $push: { messages: { $each: [{ role: "staff", senderName: req.admin.name, content }], $slice: -100 } },
        $set: { lastMessageAt: new Date(), status: "in_progress" }
      },
      { new: true, runValidators: true }
    ).populate("assignedTo", "name email role");
    res.status(201).json({ item });
  } catch (error) { next(error); }
});

router.patch("/assistant-conversations/:id", requireRole("super_admin", "editor", "admissions_staff"), async (req, res, next) => {
  try {
    const status = req.body?.status;
    if (!["new", "in_progress", "resolved"].includes(status)) return res.status(400).json({ message: "Choose a valid conversation status." });
    const update = { status };
    if (req.admin.role === "admissions_staff" && Object.prototype.hasOwnProperty.call(req.body || {}, "assignedTo")) {
      return res.status(403).json({ message: "Admissions staff cannot reassign conversations." });
    }
    if (Object.prototype.hasOwnProperty.call(req.body || {}, "assignedTo")) {
      const assignedTo = req.body.assignedTo || null;
      if (assignedTo && !await Admin.exists({ _id: assignedTo, active: true, role: "admissions_staff" })) return res.status(400).json({ message: "Choose an active staff member." });
      update.assignedTo = assignedTo;
    }
    const conversation = await ChatConversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });
    if (req.admin.role === "admissions_staff" &&
      (conversation.channel !== "admissions" || (conversation.assignedTo && conversation.assignedTo.toString() !== req.admin._id.toString()))) {
      return res.status(403).json({ message: "This conversation is assigned to another staff member or is outside your access." });
    }
    Object.assign(conversation, update);
    const item = await conversation.save();
    await item.populate("assignedTo", "name email role");
    res.json({ item });
  } catch (error) { next(error); }
});

router.delete("/assistant-conversations/:id", requireRole("super_admin"), async (req, res, next) => {
  try {
    const item = await ChatConversation.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Conversation not found" });
    res.json({ message: "Conversation deleted" });
  } catch (error) { next(error); }
});

export default router;
