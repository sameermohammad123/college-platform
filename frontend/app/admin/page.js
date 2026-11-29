"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { LayoutDashboard, BookOpen, CalendarDays, Inbox, LogOut, Plus, Trash2, Settings2 } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [token,setToken] = useState("");
  const [tab,setTab] = useState("overview");
  const [stats,setStats] = useState(null);
  const [departments,setDepartments] = useState([]);
  const [events,setEvents] = useState([]);
  const [enquiries,setEnquiries] = useState([]);
  const [error,setError] = useState("");
  const [draft,setDraft] = useState({name:"",slug:"",shortName:"",description:""});
  const [eventDraft,setEventDraft] = useState({title:"",slug:"",category:"Campus",summary:"",published:false});

  useEffect(() => {
    const t = localStorage.getItem("jits_admin_token");
    if (!t) { router.replace("/admin/login"); return; }
    setToken(t);
    const headers = { Authorization:`Bearer ${t}` };
    Promise.all([
      apiRequest("/admin/dashboard",{headers}),
      apiRequest("/admin/departments",{headers}),
      apiRequest("/admin/events",{headers}),
      apiRequest("/admin/enquiries",{headers})
    ]).then(([s,d,e,q])=>{setStats(s);setDepartments(d.items);setEvents(e.items);setEnquiries(q.items);})
      .catch(err=>{setError(err.message);if(err.message.includes("token")||err.message.includes("Authentication")){localStorage.removeItem("jits_admin_token");router.replace("/admin/login");}});
  },[router]);

  async function refresh() {
    const headers={Authorization:`Bearer ${token}`};
    const [d,e,q,s]=await Promise.all([apiRequest("/admin/departments",{headers}),apiRequest("/admin/events",{headers}),apiRequest("/admin/enquiries",{headers}),apiRequest("/admin/dashboard",{headers})]);
    setDepartments(d.items);setEvents(e.items);setEnquiries(q.items);setStats(s);
  }
  async function addDepartment(e){e.preventDefault();try{await apiRequest("/admin/departments",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(draft)});setDraft({name:"",slug:"",shortName:"",description:""});await refresh();}catch(err){setError(err.message);}}
  async function addEvent(e){e.preventDefault();try{await apiRequest("/admin/events",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(eventDraft)});setEventDraft({title:"",slug:"",category:"Campus",summary:"",published:false});await refresh();}catch(err){setError(err.message);}}
  async function removeDepartment(id){if(!confirm("Delete this department?"))return;try{await apiRequest(`/admin/departments/${id}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});await refresh();}catch(err){setError(err.message);}}
  async function removeEvent(id){if(!confirm("Delete this event?"))return;try{await apiRequest(`/admin/events/${id}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});await refresh();}catch(err){setError(err.message);}}
  async function updateEnquiry(id,status){try{await apiRequest(`/admin/enquiries/${id}`,{method:"PATCH",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({status})});await refresh();}catch(err){setError(err.message);}}
  function logout(){localStorage.removeItem("jits_admin_token");localStorage.removeItem("jits_admin_user");router.push("/admin/login");}

  const tabs=[["overview","Overview",LayoutDashboard],["departments","Departments",BookOpen],["events","Events",CalendarDays],["enquiries","Enquiries",Inbox]];
  return <main className="min-h-screen bg-[#F1F2EC] pt-24"><div className="flex min-h-[calc(100vh-96px)]"><aside className="hidden w-64 shrink-0 bg-[#142D24] p-6 text-white md:block"><p className="eyebrow text-[#C7A66A]">JITS MANAGEMENT</p><p className="mt-2 text-xl">Admin Studio</p><nav className="mt-12 space-y-2">{tabs.map(([id,label,Icon])=><button onClick={()=>setTab(id)} key={id} className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm ${tab===id?"bg-white/15":"text-white/65 hover:bg-white/10"}`}><Icon size={16}/>{label}</button>)}</nav><button onClick={logout} className="mt-16 flex items-center gap-3 px-3 py-3 text-sm text-white/60"><LogOut size={16}/> Sign out</button></aside>
  <section className="min-w-0 flex-1 p-6 md:p-10"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="eyebrow text-[#8A7047]">JITS / CONTENT MANAGEMENT</p><h1 className="mt-3 text-4xl tracking-tight">{tabs.find(t=>t[0]===tab)?.[1]}</h1></div><button onClick={logout} className="flex items-center gap-2 border border-[#C9CEC5] px-4 py-3 text-xs md:hidden"><LogOut size={15}/> Sign out</button></div>
  <div className="mt-6 flex flex-wrap gap-2 md:hidden">{tabs.map(([id,label])=><button key={id} onClick={()=>setTab(id)} className={`px-3 py-2 text-xs ${tab===id?"bg-forest text-white":"bg-white"}`}>{label}</button>)}</div>
  {error&&<p className="mt-6 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
  {tab==="overview"&&<><div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Departments",stats?.counts.departments??"—"],["Events",stats?.counts.events??"—"],["Enquiries",stats?.counts.enquiries??"—"],["New enquiries",stats?.counts.newEnquiries??"—"]].map(([label,value])=><div key={label} className="bg-white p-6"><p className="text-sm text-muted">{label}</p><p className="mt-5 text-4xl">{value}</p></div>)}</div><div className="mt-8 bg-white p-7"><h2 className="text-xl">Welcome to your content studio</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Manage departments, events and admission enquiries. Use the expanded content manager for faculty, placements, colleges, campus facilities, student records and official notices.</p><a href="/admin/college-content" className="mt-6 inline-flex items-center gap-2 bg-[#17372D] px-5 py-3 text-xs font-bold text-white"><Settings2 size={15}/> Open college content manager</a></div></>}
  {tab==="departments"&&<div className="mt-8 grid gap-8 xl:grid-cols-[.8fr_1.2fr]"><form onSubmit={addDepartment} className="h-fit bg-white p-6"><h2 className="text-xl">Add department</h2>{[["name","Department name"],["slug","URL slug (e.g. computer-science)"],["shortName","Short name"],["description","Description"]].map(([key,label])=><label key={key} className="mt-5 block text-xs font-semibold">{label}<input required={key!=="shortName"} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})} className="mt-2 w-full border-b border-[#C9CEC5] py-2 text-sm outline-none"/></label>)}<button className="mt-6 flex items-center gap-2 bg-forest px-5 py-3 text-xs font-bold text-white"><Plus size={15}/> Add department</button></form><div className="bg-white p-6"><h2 className="text-xl">Departments ({departments.length})</h2>{departments.map(d=><div key={d._id} className="flex items-center justify-between gap-4 border-b border-[#E5E7E1] py-4"><div><p className="font-semibold">{d.name}</p><p className="mt-1 text-xs text-muted">{d.slug}</p></div><button onClick={()=>removeDepartment(d._id)} title="Delete" className="p-2 text-red-700"><Trash2 size={16}/></button></div>)}</div></div>}
  {tab==="events"&&<div className="mt-8 grid gap-8 xl:grid-cols-[.8fr_1.2fr]"><form onSubmit={addEvent} className="h-fit bg-white p-6"><h2 className="text-xl">Add event</h2>{[["title","Event title"],["slug","URL slug"],["category","Category"],["summary","Summary"]].map(([key,label])=><label key={key} className="mt-5 block text-xs font-semibold">{label}<input required={key==="title"||key==="slug"} value={eventDraft[key]} onChange={e=>setEventDraft({...eventDraft,[key]:e.target.value})} className="mt-2 w-full border-b border-[#C9CEC5] py-2 text-sm outline-none"/></label>)}<label className="mt-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={eventDraft.published} onChange={e=>setEventDraft({...eventDraft,published:e.target.checked})}/> Publish event</label><button className="mt-6 flex items-center gap-2 bg-forest px-5 py-3 text-xs font-bold text-white"><Plus size={15}/> Add event</button></form><div className="bg-white p-6"><h2 className="text-xl">Events ({events.length})</h2>{events.map(ev=><div key={ev._id} className="flex items-center justify-between gap-4 border-b border-[#E5E7E1] py-4"><div><p className="font-semibold">{ev.title}</p><p className="mt-1 text-xs text-muted">{ev.published?"Published":"Draft"} · {ev.category}</p></div><button onClick={()=>removeEvent(ev._id)} className="p-2 text-red-700"><Trash2 size={16}/></button></div>)}</div></div>}
  {tab==="enquiries"&&<div className="mt-8 overflow-x-auto bg-white p-6"><h2 className="text-xl">Admission enquiries ({enquiries.length})</h2><table className="mt-6 w-full min-w-[700px] text-left text-sm"><thead><tr className="border-b text-xs text-muted"><th className="py-3">Name</th><th>Email / Phone</th><th>Programme</th><th>Status</th><th>Update</th></tr></thead><tbody>{enquiries.map(q=><tr key={q._id} className="border-b border-[#E5E7E1]"><td className="py-4">{q.name}</td><td>{q.email}<br/>{q.phone}</td><td>{q.course||"—"}</td><td>{q.status}</td><td><select value={q.status} onChange={e=>updateEnquiry(q._id,e.target.value)} className="border p-2 text-xs"><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></td></tr>)}</tbody></table></div>}
  </section></div></main>;
}
