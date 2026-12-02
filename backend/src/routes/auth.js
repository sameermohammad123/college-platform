import { Router } from "express";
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

router.post("/portal/login",portalLoginLimiter,async(req,res,next)=>{
 try {
  const {email,password,role}=req.body;
  if(!email||!password||!["student","faculty"].includes(role)) return res.status(400).json({message:"Choose a portal and enter email and password"});
  const user=await PortalUser.findOne({email:String(email).toLowerCase().trim(),role});
  if(!user||!(await bcrypt.compare(password,user.passwordHash))) return res.status(401).json({message:"Invalid email or password"});
  if(role==="faculty"&&user.facultyApproval==="pending") return res.status(403).json({message:"Your faculty account is awaiting administrator approval."});
  if(role==="faculty"&&user.facultyApproval==="rejected") return res.status(403).json({message:"Your faculty registration was not approved. Please contact the college administrator."});
  if(!user.active) return res.status(403).json({message:"Your account is inactive. Please contact the college administration."});
  const token=jwt.sign({sub:user._id.toString(),role:user.role,kind:"portal"},process.env.JWT_SECRET,{expiresIn:"1d"});
  res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 } catch(error){next(error);}
});

router.get("/me", requireAuth, (req, res) => res.json({ admin: req.admin }));

export default router;
