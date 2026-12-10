import {Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import PortalUser from "../models/PortalUser.js";
import FacultyRecord from "../models/FacultyRecord.js";
import {requireAuth,requireRole} from "../middleware/auth.js";
import {validateUploadedFile} from "../utils/fileValidation.js";
const router=Router();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const uploadRoot=path.resolve(__dirname,"../../uploads/faculty");
fs.mkdirSync(uploadRoot,{recursive:true});
const storage=multer.diskStorage({destination:(req,file,cb)=>cb(null,uploadRoot),filename:(req,file,cb)=>cb(null,Date.now()+"-"+file.originalname.toLowerCase().replace(/[^a-z0-9.-]+/g,"-"))});
const photoUpload=multer({storage,limits:{fileSize:5*1024*1024},fileFilter:(req,file,cb)=>{const ok=/^image\/(jpeg|png|webp)$/i.test(file.mimetype);cb(ok?null:new Error("Profile photo must be JPG, PNG or WEBP"),ok);}});
async function portalAuth(req,res,next){try{const header=req.headers.authorization||"";const token=header.startsWith("Bearer ")?header.slice(7):null;if(!token)return res.status(401).json({message:"Portal login required"});const payload=jwt.verify(token,process.env.JWT_SECRET);if(payload.kind!=="portal")return res.status(401).json({message:"Invalid portal token"});const user=await PortalUser.findById(payload.sub).select("-passwordHash");if(!user||!user.active)return res.status(401).json({message:"Portal account unavailable"});if(user.role==="faculty"&&user.facultyApproval!=="approved")return res.status(403).json({message:"Faculty account approval is required"});req.portalUser=user;next();}catch{return res.status(401).json({message:"Invalid or expired portal session"});}}
function requireFaculty(req,res,next){if(req.portalUser?.role!=="faculty")return res.status(403).json({message:"Faculty access only"});next();}
async function removeFacultyPhoto(value){if(typeof value!=="string"||!value.trim())return;try{const pathname=new URL(value,"http://localhost").pathname;if(!pathname.startsWith("/uploads/faculty/"))return;const filename=path.basename(pathname);if(!filename||filename!==pathname.slice("/uploads/faculty/".length))return;const target=path.resolve(uploadRoot,filename);if(!target.startsWith(uploadRoot+path.sep))return;await fs.promises.unlink(target).catch(()=>{});}catch{/* Ignore external or malformed photo URLs. */}}
const modules=["timetable","courses","mentees","attendance","assignments","research","leaves","notifications"];
const requiredByModule={timetable:["day","subject","section","startTime","endTime"],courses:["courseCode","semester"],mentees:["studentName","studentId","meetingDate"],attendance:["attendanceDate","subject","section","attendanceEntries"],assignments:["assignmentType","subject","section","dueDate","maxMarks"],research:["researchType","publicationDate"],leaves:["leaveType","fromDate","toDate","reason"],notifications:["message","targetAudience","publishDate"]};
function validateModule(module,data){const required=requiredByModule[module]||[];for(const key of required){const value=data?.[key];if(value===undefined||value===null||value===""||(Array.isArray(value)&&!value.length))return key;}return null;}
function validateAttendanceEntries(data){
 const entries=data?.attendanceEntries;
 if(!Array.isArray(entries)||entries.some(x=>!String(x.studentName||"").trim()||!String(x.rollNumber||"").trim()||!["present","absent","late"].includes(String(x.status||"").trim().toLowerCase())))return "Add valid student names, roll numbers and attendance statuses";
 const rollNumbers=entries.map(x=>String(x.rollNumber).trim().toUpperCase());
 if(new Set(rollNumbers).size!==rollNumbers.length)return "Each student can appear only once in an attendance record";
 return null;
}
function normalizeAttendanceEntries(data){
 if(!Array.isArray(data?.attendanceEntries))return data;
 return {...data,attendanceEntries:data.attendanceEntries.map(entry=>({...entry,studentName:String(entry.studentName).trim(),rollNumber:String(entry.rollNumber).trim().toUpperCase(),status:String(entry.status).trim().toLowerCase()}))};
}
router.get("/me",portalAuth,(req,res)=>res.json({user:req.portalUser}));
router.patch("/faculty/profile",portalAuth,requireFaculty,async(req,res,next)=>{try{const allowed=["designation","qualification","department","experience","specialization","bio","teachingVideo"];const patch={};for(const k of allowed)if(req.body[k]!==undefined)patch[k]=String(req.body[k]).slice(0,5000);const user=await PortalUser.findByIdAndUpdate(req.portalUser._id,patch,{new:true,runValidators:true}).select("-passwordHash");res.json({user});}catch(e){next(e);}});
router.post("/faculty/profile/photo",portalAuth,requireFaculty,photoUpload.single("photo"),validateUploadedFile,async(req,res,next)=>{try{const profilePhotoUrl="/uploads/faculty/"+req.file.filename;const user=await PortalUser.findByIdAndUpdate(req.portalUser._id,{profilePhotoUrl},{new:true}).select("-passwordHash");if(!user){await fs.promises.unlink(req.file.path).catch(()=>{});return res.status(404).json({message:"Faculty account not found"});}if(req.portalUser.profilePhotoUrl!==profilePhotoUrl)await removeFacultyPhoto(req.portalUser.profilePhotoUrl);res.json({user,profilePhotoUrl});}catch(e){if(req.file?.path)await fs.promises.unlink(req.file.path).catch(()=>{});next(e);}});
router.get("/faculty/attendance/roster",portalAuth,requireFaculty,async(req,res,next)=>{try{
 const subject=String(req.query.subject||"").trim(),section=String(req.query.section||"").trim(),semester=String(req.query.semester||"").trim();
 if(!subject||!section)return res.status(400).json({message:"Choose a subject and section."});
 const assigned=await FacultyRecord.findOne({faculty:req.portalUser._id,module:"timetable",status:"approved","data.subject":subject,"data.section":section}).select("_id").lean();
 if(!assigned)return res.status(403).json({message:"This subject and section are not in your approved faculty timetable. Contact the administrator to confirm your allocation."});
 const filter={role:"student",active:true,section:section};
 if(req.portalUser.department)filter.department=req.portalUser.department;
 if(semester)filter.semester=semester;
 const students=await PortalUser.find(filter).select("name rollNumber section department semester").sort({rollNumber:1,name:1}).lean();
 res.json({items:students.map(student=>({_id:student._id,name:student.name,rollNumber:student.rollNumber,section:student.section,department:student.department,semester:student.semester}))});
 }catch(e){next(e);}});
router.get("/faculty/:module",portalAuth,requireFaculty,async(req,res,next)=>");
 const filter={role:"student",active:true,section:new RegExp("^"+escapedSection+"$","i")};
 if(req.portalUser.department){const escapedDepartment=String(req.portalUser.department).replace(/[.*+?^${}()|[\]\\]/g,"\\router.get("/faculty/:module",portalAuth,requireFaculty,async(req,res,next)=>");filter.department=new RegExp("^"+escapedDepartment+"$","i");}
 if(semester)filter.semester=semester;
 const students=await PortalUser.find(filter).select("name rollNumber section department semester").sort({rollNumber:1,name:1}).lean();
 res.json({items:students.map(student=>({_id:student._id,name:student.name,rollNumber:student.rollNumber,section:student.section,department:student.department,semester:student.semester}))});
 }catch(e){next(e);}});
router.get("/faculty/:module",portalAuth,requireFaculty,async(req,res,next)=>{try{if(!modules.includes(req.params.module))return res.status(404).json({message:"Module not found"});const items=await FacultyRecord.find({faculty:req.portalUser._id,module:req.params.module}).sort({createdAt:-1});res.json({items});}catch(e){next(e);}});
router.post("/faculty/:module",portalAuth,requireFaculty,async(req,res,next)=>{try{const module=req.params.module;if(!modules.includes(module))return res.status(404).json({message:"Module not found"});const {title,details,data={}}=req.body;if(!title||!String(title).trim())return res.status(400).json({message:"A title is required"});const missing=validateModule(module,data);if(missing)return res.status(400).json({message:"Please complete the required field: "+missing});if(module==="attendance"){const attendanceError=validateAttendanceEntries(data);if(attendanceError)return res.status(400).json({message:attendanceError});}const normalizedData=module==="attendance"?normalizeAttendanceEntries(data):data;const item=await FacultyRecord.create({faculty:req.portalUser._id,module,title:String(title).trim().slice(0,180),details:String(details||"").slice(0,5000),data:normalizedData,status:"pending"});res.status(201).json({item});}catch(e){next(e);}});
router.patch("/faculty/:module/:id",portalAuth,requireFaculty,async(req,res,next)=>{try{const module=req.params.module;if(!modules.includes(module))return res.status(404).json({message:"Module not found"});const {title,details,data}=req.body;const patch={};if(title!==undefined)patch.title=String(title).trim().slice(0,180);if(details!==undefined)patch.details=String(details).slice(0,5000);if(data!==undefined){const missing=validateModule(module,data);if(missing)return res.status(400).json({message:"Please complete the required field: "+missing});if(module==="attendance"){const attendanceError=validateAttendanceEntries(data);if(attendanceError)return res.status(400).json({message:attendanceError});patch.data=normalizeAttendanceEntries(data);}else patch.data=data;}if(Object.keys(patch).length)patch.status="pending";const previous=await FacultyRecord.findOne({_id:req.params.id,faculty:req.portalUser._id,module});if(!previous)return res.status(404).json({message:"Record not found"});const item=await FacultyRecord.findOneAndUpdate({_id:req.params.id,faculty:req.portalUser._id,module},patch,{new:true,runValidators:true});if(!item)return res.status(404).json({message:"Record not found"});if(module==="attendance"&&Object.keys(patch).length){await syncApprovedAttendanceToStudents(previous);await syncApprovedAttendanceToStudents(item);}res.json({item});}catch(e){next(e);}});
router.delete("/faculty/:module/:id",portalAuth,requireFaculty,async(req,res,next)=>{try{const item=await FacultyRecord.findOneAndDelete({_id:req.params.id,faculty:req.portalUser._id,module:req.params.module});if(!item)return res.status(404).json({message:"Record not found"});if(item.module==="attendance"&&item.status==="approved")await syncApprovedAttendanceToStudents(item);res.json({message:"Record deleted"});}catch(e){next(e);}});
router.get("/students",requireAuth,requireRole("super_admin","editor"),async(req,res,next)=>{try{const items=await PortalUser.find({role:"student"}).select("-passwordHash").sort({name:1});res.json({items});}catch(e){next(e);}});
router.post("/students",requireAuth,requireRole("super_admin","editor"),async(req,res,next)=>{try{const {name,email,mobile,password,rollNumber,section,department,semester,hallTicketUrl,attendance,results}=req.body;if(!name||!email||!mobile||!password||String(password).length<8)return res.status(400).json({message:"Name, email, mobile and password (minimum 8 characters) are required"});if(await PortalUser.exists({email:String(email).toLowerCase().trim()}))return res.status(409).json({message:"Email already exists"});
 const normalizedRoll=String(rollNumber||"").trim().toUpperCase();
 if(normalizedRoll&&await PortalUser.exists({role:"student",rollNumber:normalizedRoll}))return res.status(409).json({message:"Another student already uses this roll number"});
 const item=await PortalUser.create({name,email,mobile,passwordHash:await bcrypt.hash(password,12),role:"student",rollNumber:normalizedRoll,section:String(section||"").trim(),department,semester,hallTicketUrl,attendance,results});res.status(201).json({item:{_id:item._id,name:item.name,email:item.email,rollNumber:item.rollNumber}});}catch(e){next(e);}});
router.patch("/students/:id",requireAuth,requireRole("super_admin","editor"),async(req,res,next)=>{try{
 const allowed=["name","email","mobile","rollNumber","section","department","semester","attendance","results","hallTicketUrl","active"];
 const patch={};
 for(const key of allowed)if(req.body[key]!==undefined)patch[key]=req.body[key];
 if(patch.name!==undefined){patch.name=String(patch.name).trim().slice(0,120);if(!patch.name)return res.status(400).json({message:"Student name is required"});}
 if(patch.email!==undefined){patch.email=String(patch.email).trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patch.email))return res.status(400).json({message:"Enter a valid student email"});const duplicate=await PortalUser.exists({email:patch.email,_id:{$ne:req.params.id}});if(duplicate)return res.status(409).json({message:"Another account already uses this email"});}
 if(patch.mobile!==undefined){patch.mobile=String(patch.mobile).trim();if(!/^[+\d][\d\s()-]{7,19}$/.test(patch.mobile))return res.status(400).json({message:"Enter a valid mobile number"});}
 if(patch.rollNumber!==undefined){patch.rollNumber=String(patch.rollNumber).trim().toUpperCase();if(patch.rollNumber){const duplicateRoll=await PortalUser.exists({role:"student",rollNumber:patch.rollNumber,_id:{$ne:req.params.id}});if(duplicateRoll)return res.status(409).json({message:"Another student already uses this roll number"});}}
 if(req.body.password!==undefined&&String(req.body.password).length){if(String(req.body.password).length<8)return res.status(400).json({message:"Password must contain at least 8 characters"});patch.passwordHash=await bcrypt.hash(String(req.body.password),12);}
 const item=await PortalUser.findOneAndUpdate({_id:req.params.id,role:"student"},patch,{new:true,runValidators:true}).select("-passwordHash");
 if(!item)return res.status(404).json({message:"Student not found"});
 res.json({item});
}catch(e){next(e);}});
router.delete("/students/:id",requireAuth,requireRole("super_admin"),async(req,res,next)=>{try{const item=await PortalUser.findOneAndDelete({_id:req.params.id,role:"student"});if(!item)return res.status(404).json({message:"Student not found"});res.json({message:"Student account deleted"});}catch(e){next(e);}});

// Faculty registrations are private until a super administrator approves them.
router.get("/faculty-applications",requireAuth,requireRole("super_admin"),async(req,res,next)=>{
 try{
  const items=await PortalUser.find({role:"faculty",facultyApproval:{$in:["pending","approved","rejected"]}})
   .select("-passwordHash").sort({facultyApproval:1,createdAt:-1}).limit(300).lean();
  res.json({items});
 }catch(e){next(e);}
});
router.patch("/faculty-applications/:id",requireAuth,requireRole("super_admin"),async(req,res,next)=>{
 try{
  const decision=req.body?.decision;
  if(!["approved","rejected"].includes(decision))return res.status(400).json({message:"Choose approve or reject."});
  const item=await PortalUser.findOneAndUpdate(
   {_id:req.params.id,role:"faculty"},
   {facultyApproval:decision,active:decision==="approved"},
   {new:true,runValidators:true}
  ).select("-passwordHash");
  if(!item)return res.status(404).json({message:"Faculty application not found."});
  res.json({item,message:decision==="approved"?"Faculty account approved. The faculty member can now sign in.":"Faculty application rejected."});
 }catch(e){next(e);}
});


async function syncApprovedAttendanceToStudents(changedRecord) {
 const subject=String(changedRecord.data?.subject||"").trim();
 const affectedRollNumbers=[...new Set((changedRecord.data?.attendanceEntries||[]).map(entry=>String(entry.rollNumber||"").trim().toUpperCase()).filter(Boolean))];
 if(!subject||!affectedRollNumbers.length)return;
 const approved=await FacultyRecord.find({module:"attendance",status:"approved"}).select("data").lean();
 const totals=new Map();
 for(const record of approved){
  const recordSubject=String(record.data?.subject||"").trim();
  if(recordSubject!==subject)continue;
  for(const entry of record.data?.attendanceEntries||[]){
   const rollNumber=String(entry.rollNumber||"").trim();
   if(!rollNumber)continue;
   const current=totals.get(rollNumber)||{total:0,attended:0};
   current.total+=1;
   if(["present","late"].includes(String(entry.status||"").toLowerCase()))current.attended+=1;
   totals.set(rollNumber,current);
  }
 }
 const students=await PortalUser.find({role:"student",rollNumber:{$in:affectedRollNumbers}});
 for(const student of students){
  const attendanceBySubject=new Map((student.attendance||[]).map(item=>[item.subject,{subject:item.subject,percentage:item.percentage}]));
  const current=totals.get(student.rollNumber);
  if(current)attendanceBySubject.set(subject,{subject,percentage:Math.round((current.attended/current.total)*100)});
  else attendanceBySubject.delete(subject);
  student.attendance=[...attendanceBySubject.values()];
  await student.save();
 }
}

// Faculty academic records remain unpublished until a super administrator reviews them.
router.get("/faculty-records",requireAuth,requireRole("super_admin"),async(req,res,next)=>{
 try{
  const status=["pending","approved","rejected"].includes(req.query.status)?req.query.status:"pending";
  const items=await FacultyRecord.find({status}).populate("faculty","name email department designation").sort({createdAt:-1}).limit(300).lean();
  res.json({items});
 }catch(e){next(e);}
});
router.patch("/faculty-records/:id",requireAuth,requireRole("super_admin"),async(req,res,next)=>{
 try{
  const decision=req.body?.decision;
  if(!["approved","rejected"].includes(decision))return res.status(400).json({message:"Choose approve or reject."});
  const item=await FacultyRecord.findByIdAndUpdate(req.params.id,{status:decision},{new:true,runValidators:true}).populate("faculty","name email department designation");
  if(!item)return res.status(404).json({message:"Faculty record not found."});
  if(item.module==="attendance")await syncApprovedAttendanceToStudents(item);
  res.json({item,message:decision==="approved"?"Faculty record approved.":"Faculty record rejected."});
 }catch(e){next(e);}
});

export default router;
