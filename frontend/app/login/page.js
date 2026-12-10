"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {apiRequest} from "../../lib/api";
export default function PortalLogin(){
 const router=useRouter();
 const [mode,setMode]=useState("student");
 const [register,setRegister]=useState(false);
 const [forgot,setForgot]=useState(false);
 const [resetStep,setResetStep]=useState("email");
 const [form,setForm]=useState({name:"",email:"",mobile:"",password:""});
 const [otp,setOtp]=useState("");
 const [newPassword,setNewPassword]=useState("");
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 function changeMode(next){setMode(next);setRegister(false);setForgot(false);setResetStep("email");setError("");setNotice("");}
 async function submit(e){
  e.preventDefault();setBusy(true);setError("");setNotice("");
  try{
   if(forgot&&resetStep==="email"){
    const data=await apiRequest("/auth/portal/forgot-password",{method:"POST",body:JSON.stringify({email:form.email,role:mode})});
    setNotice(data.message||"If an active account matches, an OTP has been sent to its registered email.");setResetStep("otp");return;
   }
   if(forgot&&resetStep==="otp"){
    const data=await apiRequest("/auth/portal/reset-password",{method:"POST",body:JSON.stringify({email:form.email,role:mode,otp,password:newPassword})});
    setNotice(data.message||"Password reset successful. Please sign in.");setForgot(false);setResetStep("email");setOtp("");setNewPassword("");return;
   }
   const endpoint=register?"/auth/faculty/register":"/auth/portal/login";
   const body=register?form:{email:form.email,password:form.password,role:mode};
   const data=await apiRequest(endpoint,{method:"POST",body:JSON.stringify(body)});
   if(register){setNotice(data.message||"Registration submitted for administrator approval.");setRegister(false);setForm({...form,name:"",mobile:"",password:""});return;}
   localStorage.setItem("jits_portal_token",data.token);localStorage.setItem("jits_portal_user",JSON.stringify(data.user));router.push(data.user?.role==="faculty"?"/faculty/dashboard":"/portal");
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 async function resendOtp(){
  setBusy(true);setError("");setNotice("");
  try{const data=await apiRequest("/auth/portal/forgot-password",{method:"POST",body:JSON.stringify({email:form.email,role:mode})});setNotice(data.message||"If an active account matches, a new OTP has been sent.");}
  catch(e){setError(e.message);}finally{setBusy(false);}
 }
 return <main className="grid min-h-[85vh] place-items-center bg-[#F7F6F0] px-5 py-20"><div className="w-full max-w-lg border bg-white p-8 md:p-10">
  <Link href="/" className="eyebrow text-[#987C4E]">← JITS website</Link>
  <p className="eyebrow mt-10 text-[#987C4E]">Secure access</p>
  <h1 className="mt-3 text-4xl">{forgot?"Reset password":"Portal sign in"}</h1>
  {!forgot&&<><div className="mt-7 grid grid-cols-2 gap-2"><button type="button" onClick={()=>changeMode("student")} className={`py-3 text-xs font-bold ${mode==="student"?"bg-[#17372D] text-white":"border"}`}>Student</button><button type="button" onClick={()=>changeMode("faculty")} className={`py-3 text-xs font-bold ${mode==="faculty"?"bg-[#17372D] text-white":"border"}`}>Faculty</button></div>{mode==="faculty"&&<button type="button" onClick={()=>setRegister(!register)} className="mt-4 text-xs font-semibold text-[#987C4E]">{register?"Already registered? Sign in":"New faculty? Create account"}</button>}</>}
  {forgot&&<p className="mt-4 text-sm leading-6 text-[#68746D]">{resetStep==="email"?"Enter your registered portal email. We will send a one-time verification code.":"Enter the 6-digit code sent to your registered email and choose a new password."}</p>}
  <form onSubmit={submit} className="mt-6 space-y-5">
   {register&&<><label className="block text-xs font-semibold">Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-2 w-full border p-3 text-sm"/></label><label className="block text-xs font-semibold">Mobile number<input required value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})} className="mt-2 w-full border p-3 text-sm"/></label></>}
   <label className="block text-xs font-semibold">Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="mt-2 w-full border p-3 text-sm" autoComplete="email"/></label>
   {!forgot&&!register&&<label className="block text-xs font-semibold">Password<input type="password" minLength={8} required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} className="mt-2 w-full border p-3 text-sm" autoComplete="current-password"/></label>}
   {forgot&&resetStep==="otp"&&<><label className="block text-xs font-semibold">6-digit OTP<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,"").slice(0,6))} className="mt-2 w-full border p-3 text-sm tracking-[0.35em]" autoComplete="one-time-code"/></label><label className="block text-xs font-semibold">New password<input type="password" minLength={8} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="mt-2 w-full border p-3 text-sm" autoComplete="new-password"/></label></>}
   {notice&&<p role="status" className="border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
   {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
   <button disabled={busy} className="w-full bg-[#17372D] py-4 text-xs font-bold uppercase tracking-widest text-white">{busy?"Please wait…":forgot?(resetStep==="email"?"Send OTP":"Reset password"):register?"Create faculty account":"Sign in"}</button>
  </form>
  {forgot&&resetStep==="otp"&&<button type="button" disabled={busy} onClick={resendOtp} className="mt-4 text-xs font-semibold text-[#987C4E] disabled:opacity-50">Resend OTP</button>}
  {!forgot&&!register&&<button type="button" onClick={()=>{setForgot(true);setResetStep("email");setError("");setNotice("");}} className="mt-5 text-xs font-semibold text-[#987C4E] hover:underline">Forgot password?</button>}
  {forgot&&<button type="button" onClick={()=>{setForgot(false);setResetStep("email");setOtp("");setNewPassword("");setError("");setNotice("");}} className="mt-5 block text-xs font-semibold text-[#987C4E] hover:underline">← Back to sign in</button>}
  {!forgot&&mode==="student"&&!register&&<p className="mt-5 text-xs leading-5 text-[#68746D]">Student accounts and initial passwords must be issued by the college administration.</p>}
 </div></main>;
}
