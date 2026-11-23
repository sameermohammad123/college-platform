import { Router } from "express";
import Department from "../models/Department.js";
import Event from "../models/Event.js";
import Enquiry from "../models/Enquiry.js";
import Notice from "../models/Notice.js";

const router = Router();

router.get("/site", (req, res) => {
  res.json({
    name: "Jayamukhi Institute of Technological Sciences",
    shortName: "JITS",
    tagline: "Shaping Futures. Building Excellence.",
    description: "A campus community focused on learning, innovation and opportunity.",
    notice: "Official institutional details are being configured. Please verify all information with the college."
  });
});

router.get("/departments", async (req, res, next) => {
  try {
    const items = await Department.find({ active: true }).sort({ order: 1, name: 1 });
    res.json({ items });
  } catch (error) { next(error); }
});

router.get("/departments/:slug", async (req, res, next) => {
  try {
    const slug = req.params.slug.toLowerCase();
    const department = await Department.findOne({ slug, active: true });
    if (!department) {
      return res.status(404).json({ message: "Department not found" });
    }
    res.json({ department });
  } catch (error) { next(error); }
});

router.get("/events", async (req, res, next) => {
  try {
    const items = await Event.find({ published: true }).sort({ date: -1 }).limit(12);
    res.json({ items });
  } catch (error) { next(error); }
});

router.get("/notices", async (req, res, next) => {
  try {
    const filter = { active: true };
    if (req.query.category && req.query.category !== "all") {
      filter.category = req.query.category;
    }
    if (req.query.urgent === "true") {
      filter.isUrgent = true;
    }
    const items = await Notice.find(filter).sort({ isUrgent: -1, date: -1 }).limit(30);
    res.json({ items });
  } catch (error) { next(error); }
});

router.get("/notices/:slug", async (req, res, next) => {
  try {
    const slug = req.params.slug.toLowerCase();
    const notice = await Notice.findOne({ slug, active: true });
    if (!notice) {
      return res.status(404).json({ message: "Notice not found" });
    }
    res.json({ notice });
  } catch (error) { next(error); }
});

router.post("/enquiries", async (req, res, next) => {
  try {
    const { name, email, phone, course, message } = req.body;
    if (!name || !email || !phone) return res.status(400).json({ message: "Name, email and phone are required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email" });
    const item = await Enquiry.create({ name, email, phone, course, message });
    res.status(201).json({ message: "Your enquiry has been submitted", id: item._id });
  } catch (error) { next(error); }
});

export default router;
