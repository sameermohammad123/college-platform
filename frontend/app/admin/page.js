"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { LayoutDashboard, BookOpen, CalendarDays, Inbox, LogOut, Plus, Trash2, Settings2, Search, ChevronDown, ChevronLeft, ChevronRight, Users, ClipboardCheck, Clock3, CheckCircle2, X, MessageSquare } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [token,setToken] = useState("");
  const [tab,setTab] = useState("overview");
  const [stats,setStats] = useState(null);
  const [departments,setDepartments] = useState([]);
  const [events,setEvents] = useState([]);
  const [enquiries,setEnquiries] = useState([]);
  const [conversations,setConversations] = useState([]);
  const [assistantStaff,setAssistantStaff] = useState([]);
  const [chatSearch,setChatSearch] = useState("");
  const [chatStatusFilter,setChatStatusFilter] = useState("all");
  const [chatDrafts,setChatDrafts] = useState({});
  const [enquiryNoteDrafts,setEnquiryNoteDrafts] = useState({});
  const [sendingChat,setSendingChat] = useState({});
  const [staffDraft,setStaffDraft] = useState({name:"",email:"",password:""});
  const [staffSaving,setStaffSaving] = useState(false);
  const [isSuperAdmin,setIsSuperAdmin] = useState(false);
  const [isAdmissionsStaff,setIsAdmissionsStaff] = useState(false);
  const [conversationMeta,setConversationMeta] = useState({ total: 0, page: 1, pages: 1, limit: 30 });
  const [enquiryMeta,setEnquiryMeta] = useState({ total: 0, page: 1, pages: 1, limit: 50 });
  const [enquirySearch,setEnquirySearch] = useState("");
  const [enquiryStatusFilter,setEnquiryStatusFilter] = useState("all");
  const [enquiryCounts,setEnquiryCounts] = useState({total:0,new:0,contacted:0,closed:0});
  const [deletingAll,setDeletingAll] = useState(false);
  const [error,setError] = useState("");
  const [draft,setDraft] = useState({name:"",slug:"",shortName:"",description:""});
  const [eventDraft,setEventDraft] = useState({title:"",slug:"",category:"Campus",summary:"",published:false});

  useEffect(() => {
    const t = localStorage.getItem("jits_admin_token");
    if (!t) { router.replace("/admin/login"); return; }
    setToken(t);
    let role = "";
    try {
      role = JSON.parse(localStorage.getItem("jits_admin_user") || "{}").role || "";
    } catch {}
    setIsSuperAdmin(role === "super_admin");
    setIsAdmissionsStaff(role === "admissions_staff");
    const headers = { Authorization:`Bearer ${t}` };
    if (role === "admissions_staff") {
      setTab("enquiries");
      Promise.all([
        apiRequest("/admin/enquiries?page=1&limit=50&status=all",{headers}),
        apiRequest("/admin/assistant-conversations?channel=admissions&page=1&limit=30",{headers})
      ]).then(([q,ch])=>{
        setEnquiries(q.items||[]);
        setEnquiryMeta({total:q.total??0,page:q.page??1,pages:q.pages??1,limit:q.limit??50});
        setEnquiryCounts(q.counts||{total:q.total??0,new:0,contacted:0,closed:0});
        setConversations(ch.items||[]);
        setConversationMeta({total:ch.total??0,page:ch.page??1,pages:ch.pages??1,limit:ch.limit??30});
      }).catch(err=>{setError(err.message);if(err.message.includes("token")||err.message.includes("Authentication")){localStorage.removeItem("jits_admin_token");router.replace("/admin/login");}});
      return;
    }
    Promise.all([
      apiRequest("/admin/dashboard",{headers}),
      apiRequest("/admin/departments",{headers}),
      apiRequest("/admin/events",{headers}),
      apiRequest("/admin/enquiries?page=1&limit=50&status=all",{headers}),
      apiRequest("/admin/assistant-conversations?channel=admissions&page=1&limit=30",{headers}),
      apiRequest("/admin/assistant-staff",{headers})
    ]).then(([s,d,e,q,ch,staff])=>{setStats(s);setDepartments(d.items);setEvents(e.items);setEnquiries(q.items);setEnquiryMeta({total:q.total??q.items.length,page:q.page??1,pages:q.pages??1,limit:q.limit??50});setEnquiryCounts(q.counts||{total:q.total??0,new:0,contacted:0,closed:0});setConversations(ch.items||[]);setConversationMeta({total:ch.total??0,page:ch.page??1,pages:ch.pages??1,limit:ch.limit??30});setAssistantStaff(staff.items||[]);})
      .catch(err=>{setError(err.message);if(err.message.includes("token")||err.message.includes("Authentication")){localStorage.removeItem("jits_admin_token");router.replace("/admin/login");}});
  },[router]);

  async function refresh() {
    const headers={Authorization:`Bearer ${token}`};
    if (isAdmissionsStaff) {
      const [q,ch]=await Promise.all([
        apiRequest("/admin/enquiries?page="+enquiryMeta.page+"&limit=50&status="+enquiryStatusFilter+"&search="+encodeURIComponent(enquirySearch),{headers}),
        apiRequest("/admin/assistant-conversations?channel=admissions&page="+conversationMeta.page+"&limit=30&search="+encodeURIComponent(chatSearch)+(chatStatusFilter!=="all"?"&status="+chatStatusFilter:""),{headers})
      ]);
      setEnquiries(q.items||[]);
      setEnquiryMeta({total:q.total??q.items.length,page:q.page??1,pages:q.pages??1,limit:q.limit??50});
      setEnquiryCounts(q.counts||{total:q.total??0,new:0,contacted:0,closed:0});
      setConversations(ch.items||[]);
      setConversationMeta({total:ch.total??0,page:ch.page??1,pages:ch.pages??1,limit:ch.limit??30});
      return;
    }
    const [d,e,q,s,ch,staff]=await Promise.all([apiRequest("/admin/departments",{headers}),apiRequest("/admin/events",{headers}),apiRequest(`/admin/enquiries?page=${enquiryMeta.page}&limit=50&status=${enquiryStatusFilter}&search=${encodeURIComponent(enquirySearch)}`,{headers}),apiRequest("/admin/dashboard",{headers}),apiRequest(`/admin/assistant-conversations?channel=admissions&page=${conversationMeta.page}&limit=30&search=${encodeURIComponent(chatSearch)}${chatStatusFilter!=="all"?`&status=${chatStatusFilter}`:""}`,{headers}),apiRequest("/admin/assistant-staff",{headers})]);
    setDepartments(d.items);setEvents(e.items);setEnquiries(q.items);setEnquiryMeta({total:q.total??q.items.length,page:q.page??1,pages:q.pages??1,limit:q.limit??50});setEnquiryCounts(q.counts||{total:q.total??0,new:0,contacted:0,closed:0});setStats(s);setConversations(ch.items||[]);setConversationMeta({total:ch.total??0,page:ch.page??1,pages:ch.pages??1,limit:ch.limit??30});setAssistantStaff(staff.items||[]);
  }
  async function addDepartment(e){e.preventDefault();try{await apiRequest("/admin/departments",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(draft)});setDraft({name:"",slug:"",shortName:"",description:""});await refresh();}catch(err){setError(err.message);}}
  async function addEvent(e){e.preventDefault();try{await apiRequest("/admin/events",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(eventDraft)});setEventDraft({title:"",slug:"",category:"Campus",summary:"",published:false});await refresh();}catch(err){setError(err.message);}}
  async function removeDepartment(id){if(!confirm("Delete this department?"))return;try{await apiRequest(`/admin/departments/${id}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});await refresh();}catch(err){setError(err.message);}}
  async function removeEvent(id){if(!confirm("Delete this event?"))return;try{await apiRequest(`/admin/events/${id}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});await refresh();}catch(err){setError(err.message);}}
  async function updateEnquiry(id,status){try{await apiRequest(`/admin/enquiries/${id}`,{method:"PATCH",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({status})});await refresh();}catch(err){setError(err.message);}}
  async function updateEnquiryDetails(id,patch){try{await apiRequest("/admin/enquiries/"+id,{method:"PATCH",headers:{Authorization:"Bearer "+token},body:JSON.stringify(patch)});await refresh();}catch(err){setError(err.message);}}
  async function addEnquiryNote(id){const note=String(enquiryNoteDrafts[id]||"").trim();if(!note)return;await updateEnquiryDetails(id,{note});setEnquiryNoteDrafts(current=>({...current,[id]:""}));}
  async function loadEnquiryPage(page=1,search=enquirySearch,status=enquiryStatusFilter){try{const params=new URLSearchParams({page:String(page),limit:"50",status});if(search.trim())params.set("search",search.trim());const result=await apiRequest(`/admin/enquiries?${params.toString()}`,{headers:{Authorization:`Bearer ${token}`}});setEnquiries(result.items||[]);setEnquiryMeta({total:result.total??0,page:result.page??page,pages:result.pages??1,limit:result.limit??50});setEnquiryCounts(result.counts||{total:result.total??0,new:0,contacted:0,closed:0});}catch(err){setError(err.message);}}
  async function createSupportStaff(e){e.preventDefault();setStaffSaving(true);setError("");try{await apiRequest("/admin/assistant-staff",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(staffDraft)});setStaffDraft({name:"",email:"",password:""});await refresh();}catch(err){setError(err.message);}finally{setStaffSaving(false);}}
  async function loadChatPage(page=1,search=chatSearch,status=chatStatusFilter){try{const params=new URLSearchParams({page:String(page),limit:"30"});if(search.trim())params.set("search",search.trim());if(status!=="all")params.set("status",status);const result=await apiRequest(`/admin/assistant-conversations?channel=admissions&${params.toString()}`,{headers:{Authorization:`Bearer ${token}`}});setConversations(result.items||[]);setConversationMeta({total:result.total??0,page:result.page??page,pages:result.pages??1,limit:result.limit??30});}catch(err){setError(err.message);}}
  useEffect(() => {
    if (tab !== "admissions-chat" || !token) return;
    const timer = setInterval(() => { loadChatPage(conversationMeta.page, chatSearch, chatStatusFilter); }, 3000);
    return () => clearInterval(timer);
  }, [tab, token, conversationMeta.page, chatSearch, chatStatusFilter]);

  async function sendStaffReply(e, chatId) {
    e.preventDefault();
    const message = String(chatDrafts[chatId] || "").trim();
    if (!message || sendingChat[chatId]) return;
    setSendingChat(current => ({ ...current, [chatId]: true }));
    try {
      await apiRequest(`/admin/assistant-conversations/${chatId}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message })
      });
      setChatDrafts(current => ({ ...current, [chatId]: "" }));
      await loadChatPage(conversationMeta.page, chatSearch, chatStatusFilter);
    } catch (err) { setError(err.message); }
    finally { setSendingChat(current => ({ ...current, [chatId]: false })); }
  }

  async function removeEnquiry(id){if(!confirm("Delete this enquiry permanently?"))return;try{await apiRequest(`/admin/enquiries/${id}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});if(enquiries.length===1&&enquiryMeta.page>1)await loadEnquiryPage(enquiryMeta.page-1);else await refresh();}catch(err){setError(err.message);}}
  async function removeAllEnquiries(){if(!enquiryMeta.total)return;if(!confirm(`Permanently delete all ${enquiryMeta.total} enquiries? This cannot be undone.`))return;setDeletingAll(true);try{await apiRequest("/admin/enquiries",{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});await loadEnquiryPage(1);const s=await apiRequest("/admin/dashboard",{headers:{Authorization:`Bearer ${token}`}});setStats(s);}catch(err){setError(err.message);}finally{setDeletingAll(false);}}
  function logout(){localStorage.removeItem("jits_admin_token");localStorage.removeItem("jits_admin_user");router.push("/admin/login");}

  const allTabs=[["overview","Overview",LayoutDashboard],["departments","Departments",BookOpen],["events","Events",CalendarDays],["enquiries","Enquiries",Inbox],["admissions-chat","Admissions Live Chat",MessageSquare]];
  const tabs=isAdmissionsStaff?allTabs.filter(([id])=>id==="enquiries"||id==="admissions-chat"):allTabs;
  return <main className="min-h-screen bg-[#F1F2EC] pt-24"><div className="flex min-h-[calc(100vh-96px)]"><aside className="hidden w-64 shrink-0 bg-[#142D24] p-6 text-white md:block"><p className="eyebrow text-[#C7A66A]">JITS MANAGEMENT</p><p className="mt-2 text-xl">Admin Studio</p><nav className="mt-12 space-y-2">{tabs.map(([id,label,Icon])=><button onClick={()=>setTab(id)} key={id} className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm ${tab===id?"bg-white/15":"text-white/65 hover:bg-white/10"}`}><Icon size={16}/>{label}</button>)}</nav><button onClick={logout} className="mt-16 flex items-center gap-3 px-3 py-3 text-sm text-white/60"><LogOut size={16}/> Sign out</button></aside>
  <section className="min-w-0 flex-1 p-6 md:p-10"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="eyebrow text-[#8A7047]">JITS / CONTENT MANAGEMENT</p><h1 className="mt-3 text-4xl tracking-tight">{tabs.find(t=>t[0]===tab)?.[1]}</h1></div><div className="flex flex-wrap items-center gap-2">{!isAdmissionsStaff&&<><a href="/admin/college-content" className="border border-[#C9CEC5] bg-white px-4 py-3 text-xs font-semibold text-[#17372D] transition hover:bg-[#E9ECE5]">College content</a><a href="/admin/faculty-approvals" className="border border-[#C9CEC5] bg-white px-4 py-3 text-xs font-semibold text-[#17372D] transition hover:bg-[#E9ECE5]">Faculty approvals</a><a href="/admin/faculty-records" className="border border-[#C9CEC5] bg-white px-4 py-3 text-xs font-semibold text-[#17372D] transition hover:bg-[#E9ECE5]">Faculty records</a><a href="/admin/students" className="border border-[#C9CEC5] bg-white px-4 py-3 text-xs font-semibold text-[#17372D] transition hover:bg-[#E9ECE5]">Students</a></>}<button onClick={logout} className="flex items-center gap-2 border border-[#C9CEC5] px-4 py-3 text-xs md:hidden"><LogOut size={15}/> Sign out</button></div></div>
  <div className="mt-6 flex flex-wrap gap-2 md:hidden">{tabs.map(([id,label])=><button key={id} onClick={()=>setTab(id)} className={`px-3 py-2 text-xs ${tab===id?"bg-forest text-white":"bg-white"}`}>{label}</button>)}</div>
  {error&&<p className="mt-6 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
  {tab==="overview"&&<><div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{[["Departments",stats?.counts.departments??"—"],["Events",stats?.counts.events??"—"],["Enquiries",stats?.counts.enquiries??"—"],["New enquiries",stats?.counts.newEnquiries??"—"],["Chat conversations",stats?.counts.chatConversations??"—"]].map(([label,value])=><div key={label} className="bg-white p-6"><p className="text-sm text-muted">{label}</p><p className="mt-5 text-4xl">{value}</p></div>)}</div><div className="mt-8 bg-white p-7"><h2 className="text-xl">Welcome to your content studio</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Manage departments, events and admission enquiries. Use the expanded content manager for faculty, placements, colleges, campus facilities, student records and official notices.</p><a href="/admin/college-content" className="mt-6 inline-flex items-center gap-2 bg-[#17372D] px-5 py-3 text-xs font-bold text-white"><Settings2 size={15}/> Open college content manager</a>{isSuperAdmin&&<><a href="/admin/faculty-approvals" className="ml-3 mt-6 inline-flex items-center gap-2 border border-[#C9CEC5] px-5 py-3 text-xs font-bold text-[#17372D]"><Users size={15}/> Review faculty applications</a><a href="/admin/faculty-records" className="ml-3 mt-6 inline-flex items-center gap-2 border border-[#C9CEC5] px-5 py-3 text-xs font-bold text-[#17372D]"><ClipboardCheck size={15}/> Review faculty submissions</a></>}</div></>}
  {tab==="departments"&&<div className="mt-8 grid gap-8 xl:grid-cols-[.8fr_1.2fr]"><form onSubmit={addDepartment} className="h-fit bg-white p-6"><h2 className="text-xl">Add department</h2>{[["name","Department name"],["slug","URL slug (e.g. computer-science)"],["shortName","Short name"],["description","Description"]].map(([key,label])=><label key={key} className="mt-5 block text-xs font-semibold">{label}<input required={key!=="shortName"} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})} className="mt-2 w-full border-b border-[#C9CEC5] py-2 text-sm outline-none"/></label>)}<button className="mt-6 flex items-center gap-2 bg-forest px-5 py-3 text-xs font-bold text-white"><Plus size={15}/> Add department</button></form><div className="bg-white p-6"><h2 className="text-xl">Departments ({departments.length})</h2>{departments.map(d=><div key={d._id} className="flex items-center justify-between gap-4 border-b border-[#E5E7E1] py-4"><div><p className="font-semibold">{d.name}</p><p className="mt-1 text-xs text-muted">{d.slug}</p></div><button onClick={()=>removeDepartment(d._id)} title="Delete" className="p-2 text-red-700"><Trash2 size={16}/></button></div>)}</div></div>}
  {tab==="events"&&<div className="mt-8 grid gap-8 xl:grid-cols-[.8fr_1.2fr]"><form onSubmit={addEvent} className="h-fit bg-white p-6"><h2 className="text-xl">Add event</h2>{[["title","Event title"],["slug","URL slug"],["category","Category"],["summary","Summary"]].map(([key,label])=><label key={key} className="mt-5 block text-xs font-semibold">{label}<input required={key==="title"||key==="slug"} value={eventDraft[key]} onChange={e=>setEventDraft({...eventDraft,[key]:e.target.value})} className="mt-2 w-full border-b border-[#C9CEC5] py-2 text-sm outline-none"/></label>)}<label className="mt-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={eventDraft.published} onChange={e=>setEventDraft({...eventDraft,published:e.target.checked})}/> Publish event</label><button className="mt-6 flex items-center gap-2 bg-forest px-5 py-3 text-xs font-bold text-white"><Plus size={15}/> Add event</button></form><div className="bg-white p-6"><h2 className="text-xl">Events ({events.length})</h2>{events.map(ev=><div key={ev._id} className="flex items-center justify-between gap-4 border-b border-[#E5E7E1] py-4"><div><p className="font-semibold">{ev.title}</p><p className="mt-1 text-xs text-muted">{ev.published?"Published":"Draft"} · {ev.category}</p></div><button onClick={()=>removeEvent(ev._id)} className="p-2 text-red-700"><Trash2 size={16}/></button></div>)}</div></div>}
  {tab==="enquiries"&&(()=>{
    const filteredEnquiries=enquiries;
    const newCount=enquiryCounts.new;
    const contactedCount=enquiryCounts.contacted;
    const closedCount=enquiryCounts.closed;
    const statusStyles={new:"border-amber-200 bg-amber-50 text-amber-800",contacted:"border-sky-200 bg-sky-50 text-sky-800",closed:"border-emerald-200 bg-emerald-50 text-emerald-800"};
    return <div className="mt-8 space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E7E8E1] bg-white p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-[#68756D]"><span>Total enquiries</span><Users size={17}/></div><p className="mt-3 text-3xl font-semibold text-[#172D25]">{enquiryMeta.total}</p><p className="mt-1 text-xs text-[#879188]">All submissions received</p></div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-[#68756D]"><span>New</span><Clock3 size={17} className="text-amber-600"/></div><p className="mt-3 text-3xl font-semibold text-[#172D25]">{newCount}</p><p className="mt-1 text-xs text-[#879188]">Across all records</p></div>
        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-[#68756D]"><span>Contacted</span><CheckCircle2 size={17} className="text-sky-600"/></div><p className="mt-3 text-3xl font-semibold text-[#172D25]">{contactedCount}</p><p className="mt-1 text-xs text-[#879188]">Across all records</p></div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between text-sm text-[#68756D]"><span>Closed</span><CheckCircle2 size={17} className="text-emerald-600"/></div><p className="mt-3 text-3xl font-semibold text-[#172D25]">{closedCount}</p><p className="mt-1 text-xs text-[#879188]">Across all records</p></div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#E5E7E1] bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-[#E9EBE5] p-5 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-xl font-semibold text-[#172D25]">Admission enquiries</h2><p className="mt-1 text-xs text-[#78847B]">Review applications and track follow-ups · 50 records per page</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex min-w-[220px] items-center gap-2 rounded-xl border border-[#DDE2DA] bg-[#FAFBF8] px-3 py-2.5 focus-within:border-[#B9975B]"><Search size={16} className="text-[#78847B]"/><input value={enquirySearch} onChange={e=>{setEnquirySearch(e.target.value);loadEnquiryPage(1,e.target.value,enquiryStatusFilter);}} placeholder="Search all enquiries..." className="w-full bg-transparent text-sm outline-none placeholder:text-[#9AA39B]"/>{enquirySearch&&<button type="button" onClick={()=>{setEnquirySearch("");loadEnquiryPage(1,"",enquiryStatusFilter);}} aria-label="Clear search"><X size={14}/></button>}</label><select aria-label="Filter enquiries by status" value={enquiryStatusFilter} onChange={e=>{setEnquiryStatusFilter(e.target.value);loadEnquiryPage(1,enquirySearch,e.target.value);}} className="rounded-xl border border-[#DDE2DA] bg-white px-3 py-2.5 text-xs"><option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select>
            <button type="button" disabled={!enquiryMeta.total||deletingAll} onClick={removeAllEnquiries} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 size={15}/>{deletingAll?"Deleting...":"Delete all"}</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1280px] text-left text-sm">
            <thead className="bg-[#F8F9F5] text-[11px] uppercase tracking-[0.12em] text-[#7C887F]"><tr><th className="px-5 py-4">Applicant</th><th className="px-5 py-4">Contact details</th><th className="px-5 py-4">Programme</th><th className="px-5 py-4">Current status</th><th className="px-5 py-4">Update status</th><th className="px-5 py-4">Owner & follow-up</th><th className="px-5 py-4">Internal note</th><th className="px-5 py-4 text-right">Action</th></tr></thead>
            <tbody>{filteredEnquiries.map(q=><tr key={q._id} className="border-t border-[#EDF0EA] transition hover:bg-[#FBFCF9]">
              <td className="px-5 py-4"><p className="font-semibold text-[#1C3028]">{q.name}</p><p className="mt-1 text-[11px] text-[#8A958C]">Admission enquiry</p></td>
              <td className="px-5 py-4"><a href={`mailto:${q.email}`} className="block text-[#34483D] hover:text-[#A27D3E]">{q.email}</a><a href={`tel:${q.phone}`} className="mt-1 block text-xs text-[#7A877E]">{q.phone}</a></td>
              <td className="px-5 py-4 text-[#45564B]">{q.course||"—"}</td>
              <td className="px-5 py-4"><span className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold capitalize ${statusStyles[q.status]||"border-slate-200 bg-slate-50 text-slate-700"}`}>{q.status||"new"}</span></td>
              <td className="px-5 py-4"><div className="relative w-36"><select aria-label={`Update status for ${q.name}`} value={q.status||"new"} onChange={e=>updateEnquiry(q._id,e.target.value)} className={`w-full cursor-pointer appearance-none rounded-xl border px-3 py-2.5 pr-9 text-xs font-semibold capitalize outline-none transition focus:ring-2 focus:ring-[#C9AD78]/30 ${statusStyles[q.status]||"border-slate-200 bg-slate-50 text-slate-700"}`}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select><ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"/></div></td>
              <td className="min-w-[230px] px-5 py-4"><div className="space-y-2">{!isAdmissionsStaff&&<select aria-label={"Assign "+q.name} value={q.assignedTo?._id||""} onChange={e=>updateEnquiryDetails(q._id,{assignedTo:e.target.value||null})} className="w-full rounded-lg border px-2 py-2 text-xs"><option value="">Unassigned</option>{assistantStaff.filter(person=>person.role==="admissions_staff").map(person=><option key={person._id} value={person._id}>{person.name}</option>)}</select>}<input aria-label={"Follow-up date for "+q.name} type="date" value={q.followUpAt?new Date(q.followUpAt).toISOString().slice(0,10):""} onChange={e=>updateEnquiryDetails(q._id,{followUpAt:e.target.value?new Date(e.target.value).toISOString():null})} className="w-full rounded-lg border px-2 py-2 text-xs"/><p className="text-[10px] text-[#879188]">{q.assignedTo?.name||"Unassigned"}</p></div></td><td className="min-w-[220px] px-5 py-4"><div className="space-y-2"><input value={enquiryNoteDrafts[q._id]||""} onChange={e=>setEnquiryNoteDrafts(current=>({...current,[q._id]:e.target.value}))} placeholder="Add internal note" maxLength={2000} className="w-full rounded-lg border px-2 py-2 text-xs"/><button type="button" onClick={()=>addEnquiryNote(q._id)} disabled={!String(enquiryNoteDrafts[q._id]||"").trim()} className="rounded-lg border px-3 py-2 text-[10px] font-semibold disabled:opacity-40">Save note ({q.notes?.length||0})</button>{q.notes?.slice(-2).map(note=><p key={note._id} className="text-[10px] text-[#68756D]">{note.text}</p>)}</div></td><td className="px-5 py-4 text-right"><button type="button" onClick={()=>removeEnquiry(q._id)} title="Delete enquiry" aria-label={`Delete enquiry from ${q.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 text-red-600 transition hover:border-red-200 hover:bg-red-50"><Trash2 size={15}/></button></td>
            </tr>)}
            {filteredEnquiries.length===0&&<tr><td colSpan={8} className="px-5 py-14 text-center"><div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F3EE] text-[#718076]"><Inbox size={20}/></div><p className="mt-3 font-medium text-[#35473C]">{(enquirySearch||enquiryStatusFilter!=="all")?"No matching enquiries":"No enquiries yet"}</p><p className="mt-1 text-xs text-[#879188]">{(enquirySearch||enquiryStatusFilter!=="all")?"Try another search or status filter":"New admission submissions will appear here."}</p></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-[#E9EBE5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-[#7C887F]">Showing {enquiries.length?((enquiryMeta.page-1)*enquiryMeta.limit)+1:0}–{Math.min(enquiryMeta.page*enquiryMeta.limit,enquiryMeta.total)} of {enquiryMeta.total} enquiries</p><div className="flex items-center gap-2"><button type="button" onClick={()=>loadEnquiryPage(enquiryMeta.page-1)} disabled={enquiryMeta.page<=1} className="inline-flex items-center gap-1 rounded-lg border border-[#DDE2DA] px-3 py-2 text-xs font-semibold text-[#34483D] hover:bg-[#F7F8F4] disabled:opacity-35"><ChevronLeft size={14}/> Previous</button><span className="px-2 text-xs text-[#66746A]">Page {enquiryMeta.page} / {enquiryMeta.pages}</span><button type="button" onClick={()=>loadEnquiryPage(enquiryMeta.page+1)} disabled={enquiryMeta.page>=enquiryMeta.pages} className="inline-flex items-center gap-1 rounded-lg border border-[#DDE2DA] px-3 py-2 text-xs font-semibold text-[#34483D] hover:bg-[#F7F8F4] disabled:opacity-35">Next <ChevronRight size={14}/></button></div></div>
      </div>
    </div>;
  })()}
  {tab==="admissions-chat"&&<div className="mt-8 space-y-5">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-2xl border border-[#E7E8E1] bg-white p-5"><p className="text-sm text-[#68756D]">Total conversations</p><p className="mt-3 text-3xl font-semibold text-[#172D25]">{conversationMeta.total}</p></div>
      <div className="rounded-2xl border border-amber-100 bg-white p-5"><p className="text-sm text-[#68756D]">New conversations</p><p className="mt-3 text-3xl font-semibold text-[#172D25]">{conversations.filter(x=>x.status==="new").length}</p></div>
      <div className="rounded-2xl border border-rose-100 bg-white p-5"><p className="text-sm text-[#68756D]">Awaiting staff reply</p><p className="mt-3 text-3xl font-semibold text-[#172D25]">{conversations.filter(x=>{const m=x.messages||[];return m.length>0&&m[m.length-1].role==="user";}).length}</p></div>
      <div className="rounded-2xl border border-emerald-100 bg-white p-5"><p className="text-sm text-[#68756D]">Resolved on this page</p><p className="mt-3 text-3xl font-semibold text-[#172D25]">{conversations.filter(x=>x.status==="resolved").length}</p></div>
    </div>
    <div className="overflow-hidden rounded-2xl border border-[#E5E7E1] bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-[#E9EBE5] p-5 md:flex-row md:items-center md:justify-between">
        <div><h2 className="text-xl font-semibold text-[#172D25]">Admissions Live Chat Inbox</h2><p className="mt-1 text-xs text-[#78847B]">Messages sent from the website Admissions Live Chat appear here. Reply directly to visitors; replies sync back to their chat window.</p></div>
        <div className="flex flex-wrap gap-2">
          {isSuperAdmin&&<details className="relative">
            <summary className="cursor-pointer rounded-xl border border-[#DDE2DA] px-3 py-2 text-xs font-semibold text-[#34483D]">+ Add admissions staff</summary>
            <form onSubmit={createSupportStaff} className="absolute right-0 z-20 mt-2 w-[min(320px,calc(100vw-40px))] space-y-2 rounded-xl border border-[#E5E7E1] bg-white p-4 shadow-xl">
              <p className="text-sm font-semibold text-[#1C3028]">Create staff login</p>
              <input required value={staffDraft.name} onChange={e=>setStaffDraft({...staffDraft,name:e.target.value})} placeholder="Staff full name" className="w-full rounded-lg border px-3 py-2 text-xs"/>
              <input required type="email" value={staffDraft.email} onChange={e=>setStaffDraft({...staffDraft,email:e.target.value})} placeholder="Work email" className="w-full rounded-lg border px-3 py-2 text-xs"/>
              <input required minLength={10} type="password" value={staffDraft.password} onChange={e=>setStaffDraft({...staffDraft,password:e.target.value})} placeholder="Temporary password (10+ characters)" className="w-full rounded-lg border px-3 py-2 text-xs"/>
              <p className="text-[10px] leading-4 text-[#879188]">Creates an admissions-only login. Staff can view conversations, reply to visitors and update chat status.</p>
              <button disabled={staffSaving} className="w-full rounded-lg bg-[#17372D] px-3 py-2.5 text-xs font-semibold text-white disabled:opacity-50">{staffSaving?"Creating…":"Create staff account"}</button>
            </form>
          </details>}
          <label className="flex min-w-[210px] items-center gap-2 rounded-xl border border-[#DDE2DA] px-3 py-2"><Search size={15}/><input value={chatSearch} onChange={e=>{setChatSearch(e.target.value);loadChatPage(1,e.target.value,chatStatusFilter);}} placeholder="Search chats or contact..." className="w-full text-xs outline-none"/></label>
          <select value={chatStatusFilter} onChange={e=>{setChatStatusFilter(e.target.value);loadChatPage(1,chatSearch,e.target.value);}} className="rounded-xl border border-[#DDE2DA] bg-white px-3 py-2 text-xs"><option value="all">All statuses</option><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select>
        </div>
      </div>
      {conversations.length===0?<div className="px-5 py-16 text-center"><MessageSquare className="mx-auto text-[#9AA39B]" size={26}/><p className="mt-3 font-medium text-[#35473C]">No chat conversations yet</p><p className="mt-1 text-xs text-[#879188]">Visitor messages sent through Admissions Live Chat will appear here.</p></div>:<div className="divide-y divide-[#EDF0EA]">
        {conversations.map(chat=><details key={chat._id} className="group p-5">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EFF3EE] text-[#24483A]"><MessageSquare size={17}/></span>
            <span className="min-w-0 flex-1"><strong className="block text-sm text-[#1C3028]">{chat.visitor?.name||chat.messages?.find(m=>m.role==="user")?.content||"Website visitor"}</strong><small className="mt-1 block text-xs text-[#879188]">{chat.visitor?.email||"No email shared"} · {chat.visitor?.phone||"No phone shared"} · {chat.messages?.filter(m=>m.role==="user").length||0} messages · {new Date(chat.lastMessageAt||chat.updatedAt).toLocaleString()}</small></span>
            <span className="rounded-full border border-[#E5E7E1] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#68756D]">{chat.status?.replace("_"," ")||"new"}</span><ChevronDown size={16} className="text-[#879188] transition group-open:rotate-180"/>
          </summary>
          <div className="ml-0 mt-4 space-y-3 rounded-xl bg-[#F8F9F5] p-4 md:ml-[52px]">
            <div className="grid gap-2 rounded-xl border border-[#E5E7E1] bg-white p-3 text-xs sm:grid-cols-3"><p><span className="block text-[10px] uppercase text-[#879188]">Visitor</span><strong>{chat.visitor?.name||"Not provided"}</strong></p><p><span className="block text-[10px] uppercase text-[#879188]">Email</span>{chat.visitor?.email?<a className="font-semibold text-[#8A7047]" href={`mailto:${chat.visitor.email}`}>{chat.visitor.email}</a>:"Not provided"}</p><p><span className="block text-[10px] uppercase text-[#879188]">Phone</span>{chat.visitor?.phone?<a className="font-semibold text-[#8A7047]" href={`tel:${chat.visitor.phone}`}>{chat.visitor.phone}</a>:"Not provided"}</p></div>
            {(chat.messages||[]).map((m,i)=><div key={i} className={m.role==="user"?"ml-auto max-w-[88%] rounded-xl bg-[#17372D] p-3 text-white":m.role==="staff"?"max-w-[88%] rounded-xl border border-[#D8C49A] bg-[#FFF9EA] p-3 text-[#26352D]":"max-w-[88%] rounded-xl border border-[#E5E7E1] bg-white p-3 text-[#26352D]"}><p className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-65">{m.role==="user"?"Visitor":m.role==="staff"?(m.senderName||"Admissions Staff"):"JITS Assistant"}</p>{i===((chat.messages||[]).length-1)&&m.role==="user"?<span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[9px] font-bold text-rose-700">Needs reply</span>:null}<p className="whitespace-pre-wrap text-xs leading-5">{m.content}</p><p className="mt-1 text-right text-[9px] opacity-50">{m.createdAt?new Date(m.createdAt).toLocaleString():""}</p></div>)}
            <form onSubmit={e=>sendStaffReply(e,chat._id)} className="flex gap-2 border-t border-[#E2E6DE] pt-3">
              <input value={chatDrafts[chat._id]||""} onChange={e=>setChatDrafts(current=>({...current,[chat._id]:e.target.value}))} placeholder="Reply directly to this visitor…" maxLength={2000} className="min-w-0 flex-1 rounded-xl border border-[#DDE2DA] bg-white px-4 py-3 text-xs outline-none focus:border-[#B9975B]"/>
              <button disabled={!String(chatDrafts[chat._id]||"").trim()||sendingChat[chat._id]} className="rounded-xl bg-[#17372D] px-5 py-3 text-xs font-semibold text-white disabled:opacity-40">{sendingChat[chat._id]?"Sending…":"Send reply"}</button>
            </form>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6DE] pt-3">
              <div className="flex flex-wrap gap-2"><label className="text-xs font-semibold text-[#53675B]">Status <select value={chat.status||"new"} onChange={async e=>{try{await apiRequest(`/admin/assistant-conversations/${chat._id}`,{method:"PATCH",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({status:e.target.value})});await refresh();}catch(err){setError(err.message);}}} className="ml-2 rounded-lg border border-[#DDE2DA] bg-white px-3 py-2 text-xs"><option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></label>
              {!isAdmissionsStaff&&<label className="text-xs font-semibold text-[#53675B]">Assign to <select value={chat.assignedTo?._id||chat.assignedTo||""} onChange={async e=>{try{await apiRequest(`/admin/assistant-conversations/${chat._id}`,{method:"PATCH",headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({status:chat.status||"new",assignedTo:e.target.value||null})});await refresh();}catch(err){setError(err.message);}}} className="ml-2 max-w-[190px] rounded-lg border border-[#DDE2DA] bg-white px-3 py-2 text-xs"><option value="">Unassigned</option>{assistantStaff.map(person=><option key={person._id} value={person._id}>{person.name} · {person.role}</option>)}</select></label>}</div>
              {!isAdmissionsStaff&&<button type="button" onClick={async()=>{if(!confirm("Permanently delete this chat conversation?"))return;try{await apiRequest(`/admin/assistant-conversations/${chat._id}`,{method:"DELETE",headers:{Authorization:`Bearer ${token}`}});await refresh();}catch(err){setError(err.message);}}} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 size={14}/> Delete conversation</button>}
            </div>
          </div>
        </details>)}
      </div>}
      <div className="flex items-center justify-between border-t border-[#E9EBE5] px-5 py-4"><p className="text-xs text-[#7C887F]">Page {conversationMeta.page} of {conversationMeta.pages}</p><div className="flex gap-2"><button type="button" disabled={conversationMeta.page<=1} onClick={()=>loadChatPage(conversationMeta.page-1)} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40">Previous</button><button type="button" disabled={conversationMeta.page>=conversationMeta.pages} onClick={()=>loadChatPage(conversationMeta.page+1)} className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40">Next</button></div></div>
    </div>
  </div>}
  </section></div></main>;
}
