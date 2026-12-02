import { Router } from "express";
import rateLimit from "express-rate-limit";
import Department from "../models/Department.js";
import Event from "../models/Event.js";
import Enquiry from "../models/Enquiry.js";
import Notice from "../models/Notice.js";
import ChatConversation from "../models/ChatConversation.js";
import College from "../models/College.js";
import Faculty from "../models/Faculty.js";
import Placement from "../models/Placement.js";
import Facility from "../models/Facility.js";

const router = Router();

const enquirySubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many enquiry submissions. Please try again later." }
});

const liveChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "You're sending messages too quickly. Please wait a little before trying again." }
});

const assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "The JITS assistant is receiving too many requests. Please try again shortly." }
});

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

router.post("/enquiries", enquirySubmissionLimiter, async (req, res, next) => {
  try {
    const { name, email, phone, course, message } = req.body;
    if (!name || !email || !phone) return res.status(400).json({ message: "Name, email and phone are required" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email" });
    const item = await Enquiry.create({ name, email, phone, course, message });
    res.status(201).json({ message: "Your enquiry has been submitted", id: item._id });
  } catch (error) { next(error); }
});



router.get("/assistant-conversations/:sessionId", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  try {
    const sessionId = String(req.params.sessionId || "").trim();
    if (!/^[A-Za-z0-9_-]{16,100}$/.test(sessionId)) {
      return res.status(400).json({ message: "Invalid chat session. Please refresh the page and start again." });
    }
    const item = await ChatConversation.findOne({ sessionId, channel: "admissions" })
      .select("messages status lastMessageAt")
      .lean();
    if (!item) return res.json({ messages: [], status: "new" });
    res.json({ messages: item.messages || [], status: item.status || "new", lastMessageAt: item.lastMessageAt });
  } catch (error) { next(error); }
});

router.post("/assistant-conversations/:sessionId/messages", liveChatLimiter, async (req, res, next) => {
  try {
    const sessionId = String(req.params.sessionId || "").trim();
    const content = String(req.body?.message || "").trim().slice(0, 2000);
    if (!/^[A-Za-z0-9_-]{16,100}$/.test(sessionId)) {
      return res.status(400).json({ message: "Invalid chat session. Please refresh the page and start again." });
    }
    const visitor = {
      name: String(req.body?.visitor?.name || "").trim().slice(0, 120),
      email: String(req.body?.visitor?.email || "").trim().toLowerCase().slice(0, 160),
      phone: String(req.body?.visitor?.phone || "").trim().slice(0, 30)
    };
    if (!sessionId || !content) return res.status(400).json({ message: "A chat session and message are required." });
    if (visitor.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitor.email) || !/^[+0-9() -]{8,18}$/.test(visitor.phone)) {
      return res.status(400).json({ message: "Please provide a valid name, email address and phone number before chatting." });
    }
    const item = await ChatConversation.findOneAndUpdate(
      { sessionId },
      {
        $push: { messages: { $each: [{ role: "user", content }], $slice: -100 } },
        $set: { channel: "admissions", source: "website", lastMessageAt: new Date(), ...(visitor.name || visitor.email || visitor.phone ? { visitor } : {}) },
        $setOnInsert: { status: "new" }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ message: "Message sent to the admissions team.", conversationId: item._id });
  } catch (error) { next(error); }
});

router.post("/assistant", assistantLimiter, async (req, res) => {
  const message = String(req.body?.message || "").trim().slice(0, 1200);
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
  const visitor = req.body?.visitor || {};
  const visitorName = String(visitor.name || "").trim();
  const visitorEmail = String(visitor.email || "").trim().toLowerCase();
  const visitorPhone = String(visitor.phone || "").trim();
  if (!message) return res.status(400).json({ message: "Please enter a question." });
  if (visitorName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail) || !/^[+0-9() -]{8,18}$/.test(visitorPhone)) {
    return res.status(400).json({ message: "Please provide a valid name, email address and phone number before using the JITS assistant." });
  }

  const q = message.toLowerCase();
  // These decisions require official, current answers from a person, not an AI guess.
  if (/fee|tuition|scholarship|payment|admission|apply|application|seat|eligib|cut.?off|course|branch|department|program|programme|b.?tech|m.?tech|mba|jcpn|jips|hostel|transport/.test(q)) {
    return res.json({ answer: "This question needs an official answer from our admissions team. Please choose Live Admissions Chat from the support menu. They can help with programmes, admission process, eligibility, fees, scholarships and seat availability.", mode: "handoff" });
  }

  let records = [];
  try {
    const [colleges, departments, faculty, placements, facilities, notices, events] = await Promise.all([
      College.find({ active: true }).select("name code category description courses").limit(30).lean(),
      Department.find({ active: true }).select("name shortName description programs vision mission").limit(40).lean(),
      Faculty.find({ status: "active", approved: true }).select("name designation department qualification experience specialization professionalIntro").limit(50).lean(),
      Placement.find({ published: true, verified: true }).select("studentName department batch company packageLpa").limit(50).lean(),
      Facility.find({ active: true }).select("name category description").limit(50).lean(),
      Notice.find({ active: true }).select("title category summary content date").sort({ date: -1 }).limit(30).lean(),
      Event.find({ published: true }).select("title category summary date").sort({ date: -1 }).limit(20).lean()
    ]);
    records = [
      ...colleges.map(x => ({ type: "College", title: x.name, text: [x.code, x.category, x.description, ...(x.courses || [])].filter(Boolean).join(" | ") })),
      ...departments.map(x => ({ type: "Academic department", title: x.name, text: [x.shortName, x.description, ...(x.programs || []), x.vision, x.mission].filter(Boolean).join(" | ") })),
      ...faculty.map(x => ({ type: "Faculty", title: x.name, text: [x.designation, x.department, x.qualification, x.experience, ...(x.specialization || []), x.professionalIntro].filter(Boolean).join(" | ") })),
      ...placements.map(x => ({ type: "Verified placement", title: x.studentName, text: [x.department, x.batch, x.company, x.packageLpa ? x.packageLpa + " LPA" : ""].filter(Boolean).join(" | ") })),
      ...facilities.map(x => ({ type: "Campus facility", title: x.name, text: [x.category, x.description].filter(Boolean).join(" | ") })),
      ...notices.map(x => ({ type: "Notice", title: x.title, text: [x.category, x.summary, x.content, x.date ? new Date(x.date).toLocaleDateString("en-IN") : ""].filter(Boolean).join(" | ") })),
      ...events.map(x => ({ type: "Event", title: x.title, text: [x.category, x.summary, x.date ? new Date(x.date).toLocaleDateString("en-IN") : ""].filter(Boolean).join(" | ") }))
    ];
  } catch (error) {
    console.error("JITS assistant knowledge lookup failed:", error.message);
  }

  const websiteKnowledge = [
    "Institution: Jayamukhi Institute of Technological Sciences (JITS).",
    "Website sections: About, Colleges & Academics, Placements, Faculty, Campus Life, News & Notices, Student / Faculty Login, Admin.",
    "Website help: guide visitors to the relevant page; never claim a feature or policy that is not listed below.",
    "Contact shown on the website: +91 8718-223456. Location shown on the website: Chennaraopet Road, Narsampet.",
    "Live admissions questions, course-specific doubts, fees, eligibility, scholarships and seat availability must be handled by human admissions staff.",
    "Current published website records (only use facts present here):",
    ...records.map(x => `[${x.type}] ${x.title}: ${x.text}`)
  ].join("\n").slice(0, 24000);

  const fallbackAnswer = () => {
    if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(q)) return "Hello! Welcome to JITS. I’m the JITS website assistant. You can ask me about our website, campus facilities, faculty profiles, published notices, events and placement highlights.";
    if (/placement|company|package|recruit/.test(q)) {
      const items = records.filter(x => x.type === "Verified placement");
      return items.length ? "Here are the verified placement highlights currently published on the website:\n" + items.slice(0, 6).map(x => "• " + x.title + " — " + x.text).join("\n") : "Please open the Placements page to view the information currently published by JITS. For the latest drive updates, contact the college office.";
    }
    if (/faculty|teacher|professor|lecturer|speciali[sz]ation/.test(q)) {
      const items = records.filter(x => x.type === "Faculty" && (x.title + " " + x.text).toLowerCase().includes(q.split(/\s+/).find(w => w.length > 3) || ""));
      return items.length ? "I found these matching faculty profiles:\n" + items.slice(0, 5).map(x => "• " + x.title + " — " + x.text).join("\n") : "You can browse approved faculty profiles on the Faculty page. Ask me about a faculty member or department to narrow it down.";
    }
    if (/campus|library|lab|laborator|facility|facilities|ground|sports/.test(q)) {
      const items = records.filter(x => x.type === "Campus facility");
      return items.length ? "Campus facilities listed on the JITS website:\n" + items.slice(0, 8).map(x => "• " + x.title + (x.text ? " — " + x.text : "")).join("\n") : "Please open Campus Life to explore the facilities currently published on the website.";
    }
    if (/notice|event|news|calendar/.test(q)) {
      const items = records.filter(x => ["Notice", "Event"].includes(x.type));
      return items.length ? "Here is the latest information published on the website:\n" + items.slice(0, 8).map(x => "• " + x.type + ": " + x.title + (x.text ? " — " + x.text : "")).join("\n") : "Please open News & Notices to view the latest announcements and events.";
    }
    if (/contact|phone|call|number|address|location|where/.test(q)) return "The JITS website lists the campus location as Chennaraopet Road, Narsampet. The displayed campus helpline is +91 8718-223456.";
    const words = q.split(/\W+/).filter(w => w.length > 2);
    const matched = records.map(x => ({ ...x, score: words.reduce((n, w) => n + ((x.title + " " + x.text).toLowerCase().includes(w) ? 1 : 0), 0) })).filter(x => x.score > 0).sort((a,b) => b.score-a.score).slice(0,5);
    if (matched.length) return "I found this information on the JITS website:\n" + matched.map(x => "• " + x.type + " — " + x.title + (x.text ? ": " + x.text : "")).join("\n") + "\n\nWould you like to know more about one of these?";
    return "I’m the JITS website assistant. I can help you explore the About page, colleges and academics, faculty, placements, campus facilities, published notices and events. Tell me which page or topic you want to know about. For admission, course or fee questions, choose Live Admissions Chat.";
  };

  if (process.env.OPENAI_API_KEY) {
    try {
      const input = [
        ...history.filter(item => ["user", "assistant"].includes(item?.role) && typeof item?.content === "string")
          .map(item => ({ role: item.role, content: item.content.slice(0, 1000) })),
        { role: "user", content: message }
      ];
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        signal: AbortSignal.timeout(7000),
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
          instructions: `You are the friendly, helpful JITS website AI assistant. Answer questions about the JITS website and the institution using ONLY this current website knowledge: ${websiteKnowledge}. You may explain, summarize and guide users to relevant website pages. Do not invent names, facilities, policies, statistics, dates, fees or institutional facts. If the answer is not in the website knowledge, say it is not currently published and guide the visitor to the relevant page or college office. Never pretend to be a human. Admission, course, fee, eligibility, scholarship and seat questions are routed to human staff separately.`,
          input,
          max_output_tokens: 450
        })
      });
      const data = await response.json();
      if (response.ok) {
        const answer = data.output_text || (data.output || []).flatMap(item => item.content || []).filter(part => part.type === "output_text").map(part => part.text).join("\n");
        if (answer) return res.json({ answer, mode: "ai" });
      }
      console.error("JITS AI provider error; using website knowledge fallback:", data?.error?.message || response.status);
    } catch (error) {
      console.error("JITS AI request failed; using website knowledge fallback:", error.message);
    }
  }

  return res.json({ answer: fallbackAnswer(), mode: "website-guide" });
});

export default router;
