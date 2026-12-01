import { Router } from "express";
import Department from "../models/Department.js";
import Event from "../models/Event.js";
import Enquiry from "../models/Enquiry.js";
import Notice from "../models/Notice.js";
import ChatConversation from "../models/ChatConversation.js";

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



router.get("/assistant-conversations/:sessionId", async (req, res, next) => {
  try {
    const sessionId = String(req.params.sessionId || "").slice(0, 100);
    const item = await ChatConversation.findOne({ sessionId }).select("messages status lastMessageAt").lean();
    if (!item) return res.json({ messages: [], status: "new" });
    res.json({ messages: item.messages || [], status: item.status || "new", lastMessageAt: item.lastMessageAt });
  } catch (error) { next(error); }
});

router.post("/assistant-conversations/:sessionId/messages", async (req, res, next) => {
  try {
    const sessionId = String(req.params.sessionId || "").trim().slice(0, 100);
    const content = String(req.body?.message || "").trim().slice(0, 2000);
    const visitor = {
      name: String(req.body?.visitor?.name || "").trim().slice(0, 120),
      email: String(req.body?.visitor?.email || "").trim().toLowerCase().slice(0, 160),
      phone: String(req.body?.visitor?.phone || "").trim().slice(0, 30)
    };
    if (!sessionId || !content) return res.status(400).json({ message: "A chat session and message are required." });
    const item = await ChatConversation.findOneAndUpdate(
      { sessionId },
      {
        $push: { messages: { role: "user", content } },
        $set: { lastMessageAt: new Date(), ...(visitor.name || visitor.email || visitor.phone ? { visitor } : {}) },
        $setOnInsert: { source: "website", status: "new" }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ message: "Message sent to the admissions team.", conversationId: item._id });
  } catch (error) { next(error); }
});

router.post("/assistant", async (req, res, next) => {
  const message = String(req.body?.message || "").trim().slice(0, 1200);
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
  const sessionId = String(req.body?.sessionId || "").trim().slice(0, 100);
  const visitor = {
    name: String(req.body?.visitor?.name || "").trim().slice(0, 120),
    email: String(req.body?.visitor?.email || "").trim().toLowerCase().slice(0, 160),
    phone: String(req.body?.visitor?.phone || "").trim().slice(0, 30)
  };
  if (!message) return res.status(400).json({ message: "Please enter a question." });
  if (!sessionId) return res.status(400).json({ message: "Chat session is missing. Please refresh and try again." });

  const knowledge = `
JITS means Jayamukhi Institute of Technological Sciences.
The public website has sections for Colleges & Academics, Placements, Faculty, Campus Life, News & Notices, Student / Faculty Login and Admin.
The website's enquiry form collects a visitor's name, email, phone, preferred course and message.
The campus helpline displayed on the website is +91 8718-223456.
The campus address shown on the website footer is Chennaraopet Road, Narsampet.
The website showcases academic departments, faculty profiles, campus facilities, notices and placement information.
Do not invent course fees, admission deadlines, cutoffs, accreditation status, placement statistics, hostel availability, scholarships, transport details or policies. If the answer is not present in the supplied knowledge, say the admissions office must confirm it and offer the enquiry form or helpline.
`;

  const saveConversation = async (answer) => {
    await ChatConversation.findOneAndUpdate(
      { sessionId },
      {
        $push: { messages: { $each: [
          { role: "user", content: message },
          { role: "assistant", content: String(answer).slice(0, 2000) }
        ] } },
        $set: { lastMessageAt: new Date(), ...(visitor.name || visitor.email || visitor.phone ? { visitor } : {}) },
        $setOnInsert: { source: "website", status: "new" }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  };

  if (process.env.OPENAI_API_KEY) {
    try {
      const input = [
        ...history.filter((item) => ["user", "assistant"].includes(item?.role) && typeof item?.content === "string")
          .map((item) => ({ role: item.role, content: item.content.slice(0, 1200) })),
        { role: "user", content: message }
      ];
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
          instructions: `You are the official JITS website assistant for Jayamukhi Institute of Technological Sciences. Be warm, concise and professional. Answer only using this verified website knowledge: ${knowledge}. Never guess institutional facts. For unknown or time-sensitive information, clearly say the college team must confirm it and direct the visitor to submit a Quick Enquiry or call +91 8718-223456. Do not claim to be a human.`,
          input,
          max_output_tokens: 350
        })
      });
      const data = await response.json();
      if (!response.ok) {
        console.error("JITS assistant provider error:", data?.error?.message || response.status);
        const fallback = "The assistant is temporarily unavailable. Please use Quick Enquiry or call the campus helpline.";
        await saveConversation(fallback);
        return res.status(502).json({ message: fallback });
      }
      const answer = data.output_text || (data.output || [])
        .flatMap((item) => item.content || [])
        .filter((part) => part.type === "output_text")
        .map((part) => part.text)
        .join("\n");
      if (answer) {
        await saveConversation(answer);
        return res.json({ answer, mode: "ai" });
      }
    } catch (error) {
      console.error("JITS assistant request failed:", error.message);
      try { await saveConversation("The assistant is temporarily unavailable. Please use Quick Enquiry or call the campus helpline."); } catch (saveError) { return next(saveError); }
      return res.status(502).json({ message: "The assistant is temporarily unavailable. Please use Quick Enquiry or call the campus helpline." });
    }
  }

  const q = message.toLowerCase();
  let answer = "I can help with general JITS website information. For exact fees, eligibility, deadlines or other official details, please submit a Quick Enquiry or call +91 8718-223456 so the college team can confirm.";
  if (/hello|hi|hey|good morning|good evening/.test(q)) answer = "Hello! Welcome to JITS. I can guide you through academics, faculty, placements, campus life and admission enquiries. What would you like to know?";
  else if (/course|branch|department|program|programme|b.?tech|m.?tech|mba|jcpn|jips/.test(q)) answer = "You can explore the Colleges & Academics section for the programmes and departments listed on the JITS website. For current intake, eligibility and course availability, please confirm through Quick Enquiry or call +91 8718-223456.";
  else if (/admission|apply|application|join|seat|eligib|cut.?off/.test(q)) answer = "For admission guidance, use the Apply Now button or Quick Enquiry form. Share your name, phone number, email and preferred programme; the admissions team can confirm eligibility, seats and the current process.";
  else if (/fee|tuition|scholarship|payment/.test(q)) answer = "The website assistant does not have a verified current fee or scholarship schedule. Please submit a Quick Enquiry or call +91 8718-223456 for the official details.";
  else if (/placement|company|package|recruit/.test(q)) answer = "Visit the Placements section for the placement highlights published on the JITS website. For the latest verified company, package and drive information, please contact the college team.";
  else if (/faculty|teacher|professor|lecturer/.test(q)) answer = "You can browse faculty profiles in the Faculty section. For academic queries, use the Student / Faculty Login portal where available, or contact the college office.";
  else if (/campus|library|lab|laborator|hostel|transport|facility/.test(q)) answer = "Explore the Campus Life section for the facilities and campus information published on the website. For availability and timings of a specific facility, please confirm with the campus office.";
  else if (/notice|event|news|calendar/.test(q)) answer = "Please visit News & Notices for published college announcements and events.";
  else if (/contact|phone|call|number|address|location|where/.test(q)) answer = "You can call the campus helpline at +91 8718-223456. The website footer lists the campus location as Chennaraopet Road, Narsampet.";
  try { await saveConversation(answer); } catch (error) { return next(error); }
  res.json({ answer, mode: "guide" });
});

export default router;
