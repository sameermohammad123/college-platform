import { Router } from "express";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import Admin from "../models/Admin.js";
import PortalUser from "../models/PortalUser.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: "Too many unsuccessful admin sign-in attempts. Please try again in 15 minutes." }
});

const facultyRegistrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many faculty registration attempts. Please try again later." }
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many password reset requests. Please try again later." }
});

const portalLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: "Too many unsuccessful portal sign-in attempts. Please try again in 15 minutes." }
});

router.post("/login", adminLoginLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    if (!admin || !admin.active || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    });
    res.json({ token, admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role } });
  } catch (error) { next(error); }
});

router.post("/faculty/register", facultyRegistrationLimiter, async (req,res,next)=>{
 try {
  const name=String(req.body?.name||"").trim().slice(0,120);
  const email=String(req.body?.email||"").trim().toLowerCase();
  const mobile=String(req.body?.mobile||"").trim();
  const password=String(req.body?.password||"");
  if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/^[+\d][\d\s()-]{7,19}$/.test(mobile)||password.length<8) {
    return res.status(400).json({message:"Enter your name, a valid email, mobile number and password (minimum 8 characters)."});
  }
  if(await PortalUser.findOne({email})) return res.status(409).json({message:"An account already exists for this email"});
  await PortalUser.create({name,email,mobile,passwordHash:await bcrypt.hash(password,12),role:"faculty",facultyApproval:"pending",active:false});
  res.status(201).json({message:"Your faculty registration has been submitted. The JITS administrator must approve your account before you can sign in.",pendingApproval:true});
 } catch(error){next(error);}
});


function otpDigest(email, role, otp) {
  return createHash("sha256").update(`${process.env.JWT_SECRET}:${email}:${role}:${otp}`).digest();
}

router.post("/portal/forgot-password", passwordResetLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const role = String(req.body?.role || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["student", "faculty"].includes(role)) {
      return res.status(400).json({ message: "Enter a valid email and choose Student or Faculty." });
    }
    if (!process.env.BREVO_API_KEY || !process.env.MAIL_FROM) {
      return res.status(503).json({ message: "Password reset email is not configured yet. Please contact the JITS administrator." });
    }
    const user = await PortalUser.findOne({ email, role, active: true }).select("+resetOtpHash +resetOtpExpiresAt +resetOtpRequestedAt +resetOtpAttempts");
    const genericMessage = "If an active account matches these details, a one-time password has been sent to its registered email.";
    if (!user) return res.json({ message: genericMessage });
    const now = Date.now();
    if (user.resetOtpRequestedAt && now - user.resetOtpRequestedAt.getTime() < 60 * 1000) {
      return res.json({ message: genericMessage });
    }
    const otp = String(randomInt(0, 1000000)).padStart(6, "0");
    user.resetOtpHash = otpDigest(email, role, otp).toString("hex");
    user.resetOtpExpiresAt = new Date(now + 10 * 60 * 1000);
    user.resetOtpRequestedAt = new Date(now);
    user.resetOtpAttempts = 0;
    await user.save();
    const mailResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        sender: {
          name: "JITS Portal",
          email: process.env.MAIL_FROM
        },
        to: [{ email }],
        subject: "Your JITS Portal password reset code",
        textContent: `Your JITS Portal verification code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`
      })
    });
    if (!mailResponse.ok) {
      user.resetOtpHash = undefined;
      user.resetOtpExpiresAt = undefined;
      user.resetOtpRequestedAt = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      console.error("Brevo password reset email request failed:", await mailResponse.text());
      return res.status(502).json({ message: "We could not send the verification email. Please try again later." });
    }
    return res.json({ message: genericMessage });
  } catch (error) { next(error); }
});

router.post("/portal/reset-password", passwordResetLimiter, async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const role = String(req.body?.role || "");
    const otp = String(req.body?.otp || "").trim();
    const password = String(req.body?.password || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["student", "faculty"].includes(role) || !/^\d{6}$/.test(otp) || password.length < 8) {
      return res.status(400).json({ message: "Enter the 6-digit OTP and a new password with at least 8 characters." });
    }
    const user = await PortalUser.findOne({ email, role, active: true }).select("+resetOtpHash +resetOtpExpiresAt +resetOtpRequestedAt +resetOtpAttempts");
    if (!user || !user.resetOtpHash || !user.resetOtpExpiresAt) {
      return res.status(400).json({ message: "The code is invalid or expired. Request a new code." });
    }
    if (user.resetOtpExpiresAt.getTime() < Date.now()) {
      user.resetOtpHash = undefined;
      user.resetOtpExpiresAt = undefined;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ message: "The code has expired. Request a new code." });
    }
    const expected = Buffer.from(user.resetOtpHash, "hex");
    const actual = otpDigest(email, role, otp);
    const valid = expected.length === actual.length && timingSafeEqual(expected, actual);
    if (!valid) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      if (user.resetOtpAttempts >= 5) {
        user.resetOtpHash = undefined;
        user.resetOtpExpiresAt = undefined;
        user.resetOtpAttempts = 0;
      }
      await user.save();
      return res.status(400).json({ message: "The code is incorrect or expired. Check it and try again." });
    }
    user.passwordHash = await bcrypt.hash(password, 12);
    user.resetOtpHash = undefined;
    user.resetOtpExpiresAt = undefined;
    user.resetOtpRequestedAt = undefined;
    user.resetOtpAttempts = 0;
    await user.save();
    return res.json({ message: "Password reset successful. You can now sign in with your new password." });
  } catch (error) { next(error); }
});

router.post("/portal/login",portalLoginLimiter,async(req,res,next)=>{
 try {
  const {email,password,role}=req.body;
  if(!email||!password||!["student","faculty"].includes(role)) return res.status(400).json({message:"Choose a portal and enter email and password"});
  const user=await PortalUser.findOne({email:String(email).toLowerCase().trim(),role});
  if(!user||!(await bcrypt.compare(password,user.passwordHash))) return res.status(401).json({message:"Invalid email or password"});
  if(role==="faculty"&&user.facultyApproval!=="approved") return res.status(403).json({message:user.facultyApproval==="rejected"?"Your faculty registration was not approved. Please contact the college administrator.":"Your faculty account is awaiting administrator approval."});
  if(!user.active) return res.status(403).json({message:"Your account is inactive. Please contact the college administration."});
  const token=jwt.sign({sub:user._id.toString(),role:user.role,kind:"portal"},process.env.JWT_SECRET,{expiresIn:"1d"});
  res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 } catch(error){next(error);}
});

router.get("/me", requireAuth, (req, res) => res.json({ admin: req.admin }));

export default router;
