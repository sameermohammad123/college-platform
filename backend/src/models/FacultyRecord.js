import mongoose from "mongoose";
const schema=new mongoose.Schema({
 faculty:{type:mongoose.Schema.Types.ObjectId,ref:"PortalUser",required:true,index:true},
 module:{type:String,required:true,enum:["timetable","courses","mentees","attendance","assignments","research","leaves","notifications"],index:true},
 title:{type:String,required:true,trim:true,maxlength:180},
 details:{type:String,default:"",maxlength:5000},
 date:{type:String,default:""},subject:{type:String,default:""},section:{type:String,default:""},room:{type:String,default:""},
 startTime:{type:String,default:""},endTime:{type:String,default:""},status:{type:String,default:"pending"},
 studentName:{type:String,default:""},studentId:{type:String,default:""},percentage:{type:Number,default:null}
},{timestamps:true});
export default mongoose.model("FacultyRecord",schema);
