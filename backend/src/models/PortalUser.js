import mongoose from "mongoose";
const portalUserSchema=new mongoose.Schema({
 name:{type:String,required:true,trim:true},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 mobile:{type:String,required:true,trim:true},
 passwordHash:{type:String,required:true},
 resetOtpHash:{type:String,default:undefined,select:false},
 resetOtpExpiresAt:{type:Date,default:undefined,select:false},
 resetOtpRequestedAt:{type:Date,default:undefined,select:false},
 resetOtpAttempts:{type:Number,default:0,select:false},
 role:{type:String,enum:["student","faculty"],required:true},
 facultyApproval:{type:String,enum:["pending","approved","rejected"],default:"approved"},
 rollNumber:{type:String,default:"",trim:true},
 section:{type:String,default:"",trim:true},
 department:{type:String,default:""},
 semester:{type:String,default:""},
 attendance:[{subject:String,percentage:Number}],
 results:[{subject:String,internal:Number,external:Number,total:Number,grade:String,status:String}],
 hallTicketUrl:{type:String,default:""},
 profilePhotoUrl:{type:String,default:""},
 designation:{type:String,default:""},
 qualification:{type:String,default:""},
 experience:{type:String,default:""},
 specialization:{type:String,default:""},
 bio:{type:String,default:""},
 teachingVideo:{type:String,default:""},
 active:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model("PortalUser",portalUserSchema);
