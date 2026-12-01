"use client";
import {useCallback,useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {apiRequest} from "../../../lib/api";

export default function FacultyRecordReviewsPage(){
 const router=useRouter();
 const [items,setItems]=useState([]);
 const [filter,setFilter]=useState("pending");
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState("");
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const load=useCallback(async()=>{
  const token=localStorage.getItem("jits_admin_token");
  if(!token){router.replace("/admin/login");return;}
  setLoading(true);setError("");
  try{const result=await apiRequest("/admin/faculty-records?status="+filter,{headers:{Authorization:"Bearer "+token}});setItems(result.items||[]);}
  catch(e){setError(e.message);}
  finally{setLoading(false);}
 },[filter,router]);
 useEffect(()=>{load();},[load]);
 async function decide(id,decision){
  const token=localStorage.getItem("jits_admin_token");setBusy(id);setError("");setNotice("");
  try{const result=await apiRequest("/admin/faculty-records/"+id,{method:"PATCH",headers:{Authorization:"Bearer "+token},body:JSON.stringify({decision})});setItems(old=>old.filter(x=>x._id!==id));setNotice(result.message);}
  catch(e){setError(e.message);}
  finally{setBusy("");}
 }
 return <main className="min-h-screen bg-[#F4F5F0] px-5 pb-20 pt-28 text-[#172B23]"><div className="mx-auto max-w-6xl">
  <Link href="/admin" className="text-sm text-[#65736B]">← Back to Admin Studio</Link>
  <div className="mt-8"><p className="text-xs font-bold tracking-[.2em] text-[#987C4E]">JITS · ACADEMIC CONTENT REVIEW</p><h1 className="mt-3 text-4xl">Faculty submissions</h1><p className="mt-3 text-sm text-[#68746D]">Review faculty timetable, attendance, assignments, research, leave and notification records before approval.</p></div>
  <div className="mt-7 flex flex-wrap gap-2">{["pending","approved","rejected"].map(x=><button key={x} onClick={()=>setFilter(x)} className={`px-4 py-2 text-xs font-semibold capitalize ${filter===x?"bg-[#17372D] text-white":"border bg-white"}`}>{x}</button>)}</div>
  {error&&<p role="alert" className="mt-5 bg-red-50 p-4 text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="mt-5 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
  {loading?<p className="mt-8 text-sm">Loading submissions…</p>:items.length===0?<div className="mt-7 border bg-white p-10 text-center text-sm">No {filter} faculty submissions.</div>:<div className="mt-6 space-y-4">{items.map(item=><article key={item._id} className="border border-[#E2E6DE] bg-white p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-[#987C4E]">{item.module} · {item.status}</p><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-1 text-xs text-[#68746D]">{item.faculty?.name||"Faculty"} · {item.faculty?.email||""} · {item.faculty?.department||""}</p></div><p className="text-xs text-[#879188]">{new Date(item.createdAt).toLocaleString()}</p></div>{item.details&&<p className="mt-4 whitespace-pre-wrap text-sm text-[#536259]">{item.details}</p>}<pre className="mt-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-[#F7F8F4] p-4 text-xs text-[#536259]">{JSON.stringify(item.data||{},null,2)}</pre>{filter==="pending"&&<div className="mt-5 flex gap-2"><button disabled={!!busy} onClick={()=>decide(item._id,"approved")} className="bg-[#17372D] px-4 py-3 text-xs font-bold text-white disabled:opacity-50">{busy===item._id?"Saving…":"Approve"}</button><button disabled={!!busy} onClick={()=>decide(item._id,"rejected")} className="border border-red-200 px-4 py-3 text-xs font-bold text-red-700 disabled:opacity-50">Reject</button></div>}</article>)}</div>}
 </div></main>;
}
