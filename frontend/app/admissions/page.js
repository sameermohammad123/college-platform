"use client";
import { useState } from "react";
import SectionHeading from "../../components/SectionHeading";
import { apiRequest } from "../../lib/api";

export default function AdmissionsPage() {
  const [form, setForm] = useState({ name:"", email:"", phone:"", course:"", message:"" });
  const [state, setState] = useState({ loading:false, message:"", error:false });
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setState({ loading:true, message:"", error:false });
    try { const result = await apiRequest("/public/enquiries", { method:"POST", body:JSON.stringify(form) }); setState({ loading:false, message:result.message, error:false }); setForm({ name:"", email:"", phone:"", course:"", message:"" }); }
    catch (err) { setState({ loading:false, message:err.message + ". Check that the backend is running.", error:true }); }
  }
  return <main className="container-wide min-h-screen pt-36 pb-24"><div className="grid gap-16 lg:grid-cols-[.9fr_1.1fr]"><div><SectionHeading eyebrow="Admissions" title="Begin your next chapter." description="Connect with the JITS admissions team. Complete the enquiry form and the institution can follow up with verified programme and eligibility information."/><div className="mt-14 border-t border-[#C9CEC5] pt-6"><p className="eyebrow text-[#8A7047]">Before you apply</p><ul className="mt-5 space-y-4 text-sm leading-6 text-muted"><li>01 / Review the official programme information.</li><li>02 / Confirm eligibility and current admission rules.</li><li>03 / Contact the college for approved fee details and deadlines.</li></ul></div></div>
  <form onSubmit={submit} className="bg-white p-7 shadow-soft md:p-10"><p className="eyebrow text-[#8A7047]">Admission enquiry</p><h2 className="mt-4 text-3xl tracking-tight">Tell us about yourself.</h2><div className="mt-8 grid gap-5 sm:grid-cols-2">{[["name","Full name","text"],["email","Email address","email"],["phone","Phone number","tel"]].map(([name,label,type])=><label key={name} className="text-xs font-semibold">{label}<input required name={name} type={type} value={form[name]} onChange={update} className="mt-2 w-full border-b border-[#C9CEC5] bg-transparent px-0 py-3 text-sm outline-none focus:border-[#987C4E]" /></label>)}
  <label className="text-xs font-semibold sm:col-span-2">Programme of interest<select name="course" value={form.course} onChange={update} className="mt-2 w-full border-b border-[#C9CEC5] bg-transparent py-3 text-sm outline-none"><option value="">Select a programme</option>{["Computer Science & Engineering","CSE – AI & ML","CSE – Data Science","ECE","EEE","Mechanical Engineering","Civil Engineering","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
  <label className="text-xs font-semibold sm:col-span-2">Message<textarea name="message" rows="4" value={form.message} onChange={update} className="mt-2 w-full resize-y border-b border-[#C9CEC5] bg-transparent py-3 text-sm outline-none focus:border-[#987C4E]" placeholder="Tell us what you would like to know..."/></label></div>
  {state.message && <p className={`mt-5 text-sm ${state.error ? "text-red-700" : "text-green-700"}`}>{state.message}</p>}
  <button disabled={state.loading} className="mt-8 bg-forest px-7 py-4 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-50">{state.loading ? "Submitting..." : "Submit enquiry ↗"}</button><p className="mt-5 text-[11px] leading-5 text-muted">By submitting, you agree that the college may contact you about your enquiry. Add the institution&apos;s approved privacy notice before launch.</p></form></div></main>;
}
