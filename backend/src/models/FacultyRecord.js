import mongoose from "mongoose";
const schema=new mongoose.Schema({
 faculty:{type:mongoose.Schema.Types.ObjectId,ref:"PortalUser",required:true,index:true},
 module:{type:String,required:true,enum:["timetable","courses","mentees","attendance","assignments","research","leaves","notifications"],index:true},
 title:{type:String,required:true,trim:true,maxlength:180},
 details:{type:String,default:"",maxlength:5000},
 data:{type:mongoose.Schema.Types.Mixed,default:{}},
 status:{type:String,enum:["pending","approved","rejected"],default:"pending"}
},{timestamps:true});
export default mongoose.model("FacultyRecord",schema);
