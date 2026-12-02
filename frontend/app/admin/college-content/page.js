"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, getApiUrl } from "../../../lib/api";
import { RefreshCw, Plus, Trash2, Save } from "lucide-react";

const resources = {
  colleges: { label: "Colleges", fields: ["name", "code", "category", "description", "courses"] },
  faculty: { label: "Faculty", fields: ["name", "designation", "department", "qualification", "experience", "email", "specialization", "professionalIntro", "researchPapers", "teachingVideo", "status", "approved"] },
  placements: { label: "Placements", fields: ["studentName", "department", "batch", "company", "companyLogo", "packageLpa", "photo", "published", "verified"] },
  facilities: { label: "Facilities", fields: ["collegeCode", "name", "category", "department", "description", "images", "videoUrl", "active"] },
  students: { label: "Students", fields: ["name", "email", "mobile", "password", "rollNumber", "department", "semester", "hallTicketUrl", "attendance", "results", "active"] },
  notices: { label: "Notices", fields: ["title", "slug", "category", "summary", "content", "attachmentUrl", "isUrgent", "active"] }
};

const emptyDraft = {
  colleges: { name: "", code: "", category: "engineering", description: "", courses: "" },
  faculty: { name: "", designation: "", department: "", qualification: "", experience: "", email: "", photo: "", specialization: "", professionalIntro: "", researchPapers: "", teachingVideo: "", status: "active", approved: false },
  placements: { studentName: "", department: "", batch: "", company: "", companyLogo: "", packageLpa: "", photo: "", published: false, verified: false },
  facilities: { collegeCode: "JITS", name: "", category: "", department: "", description: "", images: "", videoUrl: "", active: true },
  students: { name: "", email: "", mobile: "", password: "", rollNumber: "", department: "", semester: "", hallTicketUrl: "", attendance: "[]", results: "[]", active: true },
  notices: { title: "", slug: "", category: "general", summary: "", content: "", attachmentUrl: "", isUrgent: false, active: true }
};

function preparePayload(resource, draft) {
  const payload = { ...draft };
  if (resource === "colleges") payload.courses = draft.courses.split(",").map(x => x.trim()).filter(Boolean);
  if (resource === "facilities") payload.images = draft.images.split(",").map(x => x.trim()).filter(Boolean);
  if (resource === "placements") payload.packageLpa = Number(draft.packageLpa);
  if (resource === "notices" && !payload.slug) payload.slug = draft.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now();
  if (resource === "faculty") { payload.specialization = draft.specialization.split(",").map(x => x.trim()).filter(Boolean); payload.researchPapers = draft.researchPapers.split(String.fromCharCode(10)).map(x => x.trim()).filter(Boolean); }
  if (resource === "students") { payload.attendance = typeof draft.attendance === "string" ? JSON.parse(draft.attendance || "[]") : draft.attendance; payload.results = typeof draft.results === "string" ? JSON.parse(draft.results || "[]") : draft.results; }
  if (resource === "notices" && !payload.slug) payload.slug = draft.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now();
  return payload;
}

export default function CollegeContentAdminPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [resource, setResource] = useState("colleges");
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(emptyDraft.colleges);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  useEffect(() => {
    const saved = localStorage.getItem("jits_admin_token");
    if (!saved) { router.replace("/admin/login"); return; }
    setToken(saved);
  }, [router]);

  useEffect(() => {
    setDraft(emptyDraft[resource]);
    setEditingId("");
  }, [resource]);

  async function load() {
    if (!token) return;
    setBusy(true); setError("");
    try {
      const data = await apiRequest(`/admin/${resource}`, { headers });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
      if (/token|authentication/i.test(err.message)) {
        localStorage.removeItem("jits_admin_token");
        router.replace("/admin/login");
      }
    } finally { setBusy(false); }
  }

  useEffect(() => { load(); }, [token, resource]);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const payload = preparePayload(resource, draft);
      await apiRequest(editingId ? `/admin/${resource}/${editingId}` : `/admin/${resource}`, {
        method: editingId ? (resource === "students" ? "PATCH" : "PUT") : "POST",
        headers,
        body: JSON.stringify(payload)
      });
      setDraft(emptyDraft[resource]); setEditingId("");
      await load();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  function edit(item) {
    setEditingId(item._id);
    const next = { ...emptyDraft[resource] };
    for (const key of Object.keys(next)) {
      if (key === "courses" || key === "images" || key === "specialization") next[key] = (item[key] || []).join(", ");
      else if (key === "researchPapers") next[key] = (item[key] || []).join(String.fromCharCode(10));
      else if (key === "attendance" || key === "results") next[key] = JSON.stringify(item[key] || [], null, 2);
      else if (key === "password") next[key] = "";
      else if (item[key] !== undefined) next[key] = item[key];
    }
    setDraft(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id) {
    if (!confirm("Permanently delete this record?")) return;
    setBusy(true); setError("");
    try {
      await apiRequest(`/admin/${resource}/${id}`, { method: "DELETE", headers });
      await load();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  const fields = resources[resource].fields;
  return (
    <main className="min-h-screen bg-[#F1F2EC] px-4 pb-20 pt-28 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow text-[#8A7047]">JITS / ADMIN STUDIO</p><h1 className="mt-3 text-4xl">College content manager</h1><p className="mt-2 text-sm text-muted">Manage colleges, faculty, placements and campus facilities.</p></div>
          <button onClick={load} disabled={busy} className="inline-flex items-center gap-2 border border-[#C9CEC5] bg-white px-4 py-3 text-xs font-bold"><RefreshCw size={15}/> Refresh</button>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {Object.entries(resources).map(([key, value]) => <button key={key} onClick={() => setResource(key)} className={`px-4 py-3 text-xs font-bold ${resource === key ? "bg-[#17372D] text-white" : "bg-white text-[#17372D]"}`}>{value.label}</button>)}
        </div>

        {error && <p role="alert" className="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        <div className="mt-8 grid items-start gap-8 xl:grid-cols-[380px_1fr]">
          <form onSubmit={submit} className="bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">{editingId ? "Edit" : "Add"} {resources[resource].label.slice(0, -1)}</h2>
            {fields.map((key) => {
              const value = draft[key] ?? "";
              const booleanField = typeof value === "boolean";
              const longField = ["description", "courses", "images", "attendance", "results", "content", "professionalIntro", "researchPapers", "specialization"].includes(key);
              return <label key={key} className="mt-4 block text-xs font-semibold capitalize">{key.replace(/([A-Z])/g, " $1")}
                {booleanField ? <input type="checkbox" checked={value} onChange={e => setDraft({ ...draft, [key]: e.target.checked })} className="ml-3"/> :
                  longField ? <textarea value={value} onChange={e => setDraft({ ...draft, [key]: e.target.value })} placeholder={key === "specialization" ? "AI & ML, Full Stack Development, Data Science" : key === "researchPapers" ? "Paper title | https://publication-link (one per line)" : ""} rows={key === "description" || key === "professionalIntro" ? 4 : 3} className="mt-2 w-full border border-[#D9DDD5] p-3 text-sm outline-none focus:border-[#8A7047]"/> :
                  <input required={key === "password" ? !editingId : ["name","code","department","studentName","batch","company","packageLpa","category","email","mobile","rollNumber","title"].includes(key)} type={key === "packageLpa" ? "number" : key === "password" ? "password" : "text"} step={key === "packageLpa" ? "0.01" : undefined} value={value} onChange={e => setDraft({ ...draft, [key]: e.target.value })} className="mt-2 w-full border border-[#D9DDD5] p-3 text-sm outline-none focus:border-[#8A7047]"/>}
              </label>;
            })}
            {resource === "faculty" && <div className="mt-5 border border-dashed border-[#C9CEC5] p-4">
              <label className="block text-xs font-semibold">Faculty profile photograph
                <input type="file" accept="image/png,image/jpeg,image/webp" className="mt-3 block w-full text-xs" onChange={async e => {
                  const file=e.target.files?.[0]; if(!file)return;
                  if(file.size>12*1024*1024){setError("Photo must be smaller than 12 MB.");return;}
                  const body=new FormData(); body.append("file",file); setUploading(true); setError("");
                  try { const response=await fetch(getApiUrl()+"/admin/uploads",{method:"POST",headers:{Authorization:"Bearer "+token},body}); const data=await response.json(); if(!response.ok)throw new Error(data.message||"Photo upload failed"); setDraft(prev=>({...prev,photo:data.url})); }
                  catch(err){setError(err.message);} finally{setUploading(false);e.target.value="";}
                }}/>
              </label>
              {draft.photo?.startsWith("http") ? <div className="mt-4 flex items-center gap-4"><img src={draft.photo} alt="Faculty profile preview" className="h-24 w-24 rounded-xl object-cover"/><span className="text-xs text-[#68746D]">Photo uploaded and ready to publish</span></div> : <p className="mt-3 text-xs text-[#68746D]">{uploading?"Uploading photograph…":"Choose a JPG, PNG or WEBP photo. The selected image will be uploaded and previewed here."}</p>}
            </div>}
            {resource === "notices" && <label className="mt-5 block border border-dashed border-[#C9CEC5] p-4 text-xs font-semibold">Upload notice PDF / A4 image<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" className="mt-3 block w-full text-xs" onChange={async e => { const file=e.target.files?.[0]; if(!file)return; const body=new FormData(); body.append("file",file); setUploading(true); setError(""); try { const response=await fetch(getApiUrl()+"/admin/uploads",{method:"POST",headers:{Authorization:"Bearer "+token},body}); const data=await response.json(); if(!response.ok)throw new Error(data.message||"Upload failed"); setDraft(prev=>({...prev,attachmentUrl:data.url})); } catch(err){setError(err.message);} finally{setUploading(false);} }}/><span className="mt-2 block font-normal text-[#68746D]">{uploading?"Uploading…":draft.attachmentUrl?"Uploaded: "+draft.attachmentUrl:"Select a PDF or image up to 12 MB."}</span></label>}
            <div className="mt-6 flex gap-2"><button disabled={busy} className="inline-flex items-center gap-2 bg-[#17372D] px-5 py-3 text-xs font-bold text-white disabled:opacity-50"><Save size={15}/>{editingId ? "Save changes" : "Create record"}</button>{editingId && <button type="button" onClick={() => { setEditingId(""); setDraft(emptyDraft[resource]); }} className="border px-4 py-3 text-xs">Cancel</button>}</div>
            {resource === "placements" && <p className="mt-4 text-xs leading-5 text-amber-800">Only publish placement records after verifying the student, company and package details.</p>}
          </form>

          <section className="bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{resources[resource].label} ({items.length})</h2><span className="text-xs text-muted">{busy ? "Loading…" : "Latest records"}</span></div>
            <div className="mt-5 divide-y divide-[#E5E7E1]">
              {items.map(item => <div key={item._id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0"><p className="font-semibold">{item.name || item.studentName || item.title || "Untitled record"}</p><p className="mt-1 break-words text-xs text-muted">{item.department || item.code || item.category || item.company || item.collegeCode || ""}{item.packageLpa !== undefined ? ` · ${item.packageLpa} LPA` : ""}</p><p className="mt-1 text-[11px] text-muted">{item.status || (item.published ? "Published" : "Draft")}{item.verified === false && resource === "placements" ? " · Unverified" : ""}</p></div>
                <div className="flex gap-2"><button onClick={() => edit(item)} className="border px-3 py-2 text-xs font-semibold">Edit</button><button onClick={() => remove(item._id)} title="Delete record" className="border border-red-100 p-2 text-red-700"><Trash2 size={15}/></button></div>
              </div>)}
              {!items.length && <p className="py-12 text-center text-sm text-muted">No records yet. Add the first record using the form.</p>}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
