import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";\nimport PortalUser from "../models/PortalUser.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/login", async (req, res, next) => {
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


router.post("/faculty/register", async (req,res,next)=>{
 try {
  const {name,email,mobile,password}=req.body;
  if(!name||!email||!mobile||!password||String(password).length<8) return res.status(400).json({message:"Name, email, mobile and password (minimum 8 characters) are required"});
  if(await PortalUser.findOne({email:String(email).toLowerCase().trim()})) return res.status(409).json({message:"An account already exists for this email"});
  const user=await PortalUser.create({name,email,mobile,passwordHash:await bcrypt.hash(password,12),role:"faculty"});
  const token=jwt.sign({sub:user._id.toString(),role:user.role,kind:"portal"},process.env.JWT_SECRET,{expiresIn:"1d"});
  res.status(201).json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 } catch(error){next(error);}
});
router.post("/portal/login",async(req,res,next)=>{
 try {
  const {email,password,role}=req.body;
  if(!email||!password||!["student","faculty"].includes(role)) return res.status(400).json({message:"Choose a portal and enter email and password"});
  const user=await PortalUser.findOne({email:String(email).toLowerCase().trim(),role});
  if(!user||!user.active||!(await bcrypt.compare(password,user.passwordHash))) return res.status(401).json({message:"Invalid credentials or account is inactive"});
  const token=jwt.sign({sub:user._id.toString(),role:user.role,kind:"portal"},process.env.JWT_SECRET,{expiresIn:"1d"});
  res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 } catch(error){next(error);}
});
\nrouter.get("/me", requireAuth, (req, res) => res.json({ admin: req.admin }));

export default router;
