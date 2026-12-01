"use client";
import {useCallback,useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {apiRequest} from "../../../lib/api";
import {ArrowLeft,CheckCircle2,Clock3,RefreshCw,XCircle} from "lucide-react";

export default function FacultyApprovalsPage(){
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
  try{const result=await apiRequest("/admin/faculty-applications",{headers:{Authorization:"Bearer "+token}});setItems(result.items||[]);}
  catch(e){setError(e.message);if(e.message.toLowerCase().includes("permission")||e.message.toLowerCase().includes("authentication"))router.replace("/admin");}
  finally{setLoading(false);}
 },[router]);
 useEffect(()=>{load();},[load]);
 async function decide(id,decision){
  const token=localStorage.getItem("jits_admin_token");
  setBusy(id);setError("");setNotice("");
  try{const result=await apiRequest("/admin/faculty-applications/"+id,{method:"PATCH",headers:{Authorization:"Bearer "+token},body:JSON.stringify({decision})});setItems(old=>old.map(x=>x._id===id?result.item:x));setNotice(result.message);}
  catch(e){setError(e.message);}
  finally{setBusy("");}
 }
 const visible=items.filter(x=>filter==="all"||x.facultyApproval===filter);
 return <main className="min-h-screen bg-[#F4F5F0] px-5 pb-20 pt-28 text-[#172B23]"><div className="mx-auto max-w-6xl">
  <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/admin" className="inline-flex items-center gap-2 text-sm text-[#65736B]"><ArrowLeft size={16}/> Back to Admin Studio</Link><Link href="/admin/faculty-records" className="border border-[#DDE2DA] bg-white px-4 py-2.5 text-xs font-semibold text-[#34483D]">Review faculty submissions →</Link></div>
  <div className="mt-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.2em] text-[#987C4E]">JITS · ACCESS CONTROL</p><h1 className="mt-3 text-4xl">Faculty applications</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#68746D]">Review faculty self-registrations before allowing access to the faculty portal.</p></div><button onClick={load} className="inline-flex items-center gap-2 border bg-white px-4 py-3 text-sm"><RefreshCw size={15}/> Refresh</button></div>
  <div className="mt-8 flex flex-wrap gap-2">{[["pending","Pending"],["approved","Approved"],["rejected","Rejected"],["all","All applications"]].map(([key,label])=><button key={key} onClick={()=>setFilter(key)} className={`px-4 py-2 text-xs font-semibold ${filter===key?"bg-[#17372D] text-white":"border bg-white"}`}>{label} ({items.filter(x=>key==="all"||x.facultyApproval===key).length})</button>)}</div>
  {error&&<p role="alert" className="mt-5 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
  {notice&&<p role="status" className="mt-5 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
  {loading?<p className="mt-10 text-sm text-[#68746D]">Loading applications…</p>:visible.length===0?<div className="mt-8 border bg-white p-10 text-center"><Clock3 className="mx-auto text-[#987C4E]"/><p className="mt-4 text-lg">No {filter==="all"?"":filter+" "}applications</p><p className="mt-2 text-sm text-[#68746D]">New faculty registrations will appear here.</p></div>:<div className="mt-6 grid gap-4 md:grid-cols-2">{visible.map(item=><article key={item._id} className="border border-[#E2E6DE] bg-white p-6"><div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">{item.name}</h2><p className="mt-1 text-sm text-[#68746D]">{item.email}</p><p className="mt-1 text-sm text-[#68746D]">{item.mobile}</p></div><span className="bg-[#F4F2EA] px-3 py-1 text-[11px] font-bold uppercase">{item.facultyApproval}</span></div><p className="mt-4 text-xs text-[#68746D]">Submitted {new Date(item.createdAt).toLocaleDateString()}</p>{item.facultyApproval==="pending"&&<div className="mt-5 flex gap-2"><button disabled={!!busy} onClick={()=>decide(item._id,"approved")} className="inline-flex items-center gap-2 bg-[#17372D] px-4 py-3 text-xs font-bold text-white disabled:opacity-50"><CheckCircle2 size={15}/>{busy===item._id?"Saving…":"Approve account"}</button><button disabled={!!busy} onClick={()=>decide(item._id,"rejected")} className="inline-flex items-center gap-2 border border-red-200 px-4 py-3 text-xs font-bold text-red-700 disabled:opacity-50"><XCircle size={15}/> Reject</button></div>}</article>)}</div>}
 </div></main>;
}
