"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { apiRequest, getApiUrl } from "../../lib/api";
import { Play, Search, UserRound, BookOpen, Mail } from "lucide-react";

function resolvePhoto(photo) {
  if (!photo || typeof photo !== "string") return "";
  if (/^https?:\/\//i.test(photo)) return photo;
  if (photo.startsWith("/uploads/")) return getApiUrl().replace(/\/api\/?$/, "") + photo;
  return "";
}

export default function FacultyPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [video, setVideo] = useState("");

  const loadFaculty = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/public/faculty");
      setItems(result.items || []);
    } catch (err) {
      setError(err.message || "Unable to load faculty profiles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadFaculty(); }, [loadFaculty]);

  const filtered = useMemo(() => items.filter(x =>
    (department === "All" || x.department === department) &&
    [x.name, x.department, x.designation, x.specialization, x.professionalIntro].join(" ").toLowerCase().includes(query.toLowerCase())
  ), [items, department, query]);
  const departments = ["All", ...new Set(items.map(x => x.department).filter(Boolean))];

  function videoUrl(value) {
    if (value.includes("youtu.be/")) return "https://www.youtube.com/embed/" + value.split("youtu.be/")[1].split(/[?&]/)[0];
    if (value.includes("youtube.com/watch?v=")) return value.replace("watch?v=", "embed/");
    if (value.includes("youtube.com/shorts/")) return value.replace("youtube.com/shorts/", "youtube.com/embed/");
    return value;
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F6F0] text-[#14231F]">
      <section className="relative isolate overflow-hidden bg-[#10251E] py-24 text-white md:py-32">
        <motion.div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 h-[440px] w-[440px] rounded-full border border-[#D8BD8A]/35" animate={{ rotate: 360 }} transition={{ duration: 9, repeat: Infinity, ease: "linear" }}><span className="absolute left-1/2 top-[-5px] h-3 w-3 -translate-x-1/2 rounded-full bg-[#D8BD8A] shadow-[0_0_18px_5px_rgba(216,189,138,.6)]" /></motion.div>
        <motion.div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 h-[310px] w-[310px] rounded-full border border-dashed border-white/25" animate={{ rotate: -360, scale: [1, 1.05, 1] }} transition={{ rotate: { duration: 7, repeat: Infinity, ease: "linear" }, scale: { duration: 3.5, repeat: Infinity, ease: "easeInOut" } }}><span className="absolute right-[18%] top-[18%] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_14px_4px_rgba(255,255,255,.4)]" /></motion.div>
        <div className="container-wide relative">
          <p className="eyebrow text-[#D8BD8A]">JITS · Academic community</p>
          <h1 className="mt-7 max-w-4xl text-4xl tracking-[-0.05em] sm:text-5xl md:text-7xl">People who <i className="font-serif font-normal text-[#D8BD8A]">inspire.</i></h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/65">Meet the educators, researchers and mentors who bring learning to life.</p>
          <div className="mt-10 flex flex-wrap gap-8 border-t border-white/15 pt-6 text-xs uppercase tracking-[0.18em] text-white/55">
            <span>Academic excellence</span><span>Research & innovation</span><span>Student mentorship</span>
          </div>
        </div>
      </section>

      <section className="container-wide py-14 md:py-20">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {departments.map(d => <button key={d} onClick={() => setDepartment(d)} className={`border px-4 py-2.5 text-xs font-semibold transition ${department === d ? "border-[#17372D] bg-[#17372D] text-white" : "border-[#E1E3DC] bg-white hover:border-[#B99A61]"}`}>{d}</button>)}
          </div>
          <label className="flex w-full items-center gap-3 border border-[#E1E3DC] bg-white px-4 py-3 md:w-64"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search faculty" className="w-full bg-transparent text-sm outline-none"/></label>
        </div>

        {loading ? <div className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading faculty profiles">{[1,2,3].map(value=><div key={value} className="h-[390px] animate-pulse rounded-[28px] border bg-white p-8"><div className="mx-auto h-32 w-32 rounded-full bg-[#E6E9E2]"/><div className="mx-auto mt-7 h-4 w-2/3 bg-[#E6E9E2]"/><div className="mx-auto mt-4 h-3 w-1/2 bg-[#E6E9E2]"/></div>)}</div> : error ? <div className="mt-12 border border-red-200 bg-white p-8 text-center"><p role="alert" className="text-sm text-red-700">{error}</p><button type="button" onClick={loadFaculty} className="mt-4 border border-[#17372D] px-4 py-2.5 text-xs font-bold">Try again</button></div> : filtered.length === 0 ? <div className="mt-12 border border-dashed border-[#D6D9D0] bg-white p-10 text-center sm:p-14"><UserRound className="mx-auto text-[#987C4E]"/><h2 className="mt-4 text-xl font-semibold">{items.length ? "No matching faculty profiles" : "Faculty profiles will appear here"}</h2><p className="mt-2 text-sm text-[#68746D]">{items.length ? "Try another name or department filter." : "Approved and active faculty profiles are published by the administration."}</p></div> :
          <div className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((f, index) => {
              const photo = resolvePhoto(f.photo);
              return (
                <motion.article
                  key={f._id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: (index % 3) * 0.07 }}
                  whileHover={{ y: -9, rotateX: 2, rotateY: -1, scale: 1.012 }}
                  style={{ transformPerspective: 1200, transformStyle: "preserve-3d" }}
                  className="group relative mx-auto w-full max-w-[360px] overflow-hidden rounded-[28px] border border-[#E4E5DD] bg-white px-7 pb-6 pt-8 text-center shadow-[0_16px_38px_rgba(20,35,31,0.08)] transition-all duration-500 hover:border-[#C7A66A]/70 hover:shadow-[0_28px_60px_rgba(20,35,31,0.16)]"
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#B28D4F] via-[#E3D1A8] to-[#B28D4F]" />
                  <span className="mx-auto inline-flex max-w-full items-center rounded-full border border-[#E7E4DA] bg-[#F8F7F2] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#66746A]">
                    <span className="truncate">{f.department || "Academic faculty"}</span>
                  </span>

                  <div className="relative mx-auto mt-6 h-[132px] w-[132px] rounded-full bg-gradient-to-br from-[#E7E9E2] to-[#D6DCD3] p-[5px] shadow-[0_10px_26px_rgba(20,35,31,0.14)] ring-1 ring-[#D8BD8A]/70">
                    <div className="h-full w-full overflow-hidden rounded-full border-[3px] border-white bg-[#E7E9E2]">
                      {photo ? (
                        <img src={photo} alt={f.name} loading="lazy" className="h-full w-full rounded-full object-cover object-center transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-[#7C8B7F]">
                          <UserRound size={54} strokeWidth={1.15} />
                        </div>
                      )}
                    </div>
                    <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-[3px] border-white bg-[#8AAB79]" />
                  </div>

                  <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#987C4E]">
                    {f.designation || "Faculty member"}
                  </p>
                  <h2 className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.035em] text-[#14231F]">
                    {f.name}
                  </h2>
                  <p className="mt-2 text-xs font-medium text-[#657168]">
                    {[f.qualification, f.experience ? f.experience + " years experience" : ""].filter(Boolean).join(" · ") || "Jayamukhi Institute"}
                  </p>

                  {f.email && (
                    <a
                      href={`mailto:${f.email}`}
                      className="mx-auto mt-3 inline-flex max-w-full items-center justify-center gap-2 text-xs font-medium text-[#53665A] transition hover:text-[#A27D3E]"
                    >
                      <Mail size={14} className="shrink-0 text-[#B28D4F]" />
                      <span className="truncate">{f.email}</span>
                    </a>
                  )}

                  {f.specialization?.length > 0 && (
                    <div className="mt-5 flex min-h-7 flex-wrap justify-center gap-1.5">
                      {f.specialization.slice(0, 3).map(tag => (
                        <span key={tag} className="rounded-full border border-[#E4E5DD] bg-[#F7F6F0] px-3 py-1.5 text-[10px] font-medium text-[#43534A]">{tag}</span>
                      ))}
                      {f.specialization.length > 3 && <span className="rounded-full bg-[#F0EBDD] px-3 py-1.5 text-[10px] text-[#80643A]">+{f.specialization.length - 3}</span>}
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-center gap-3 border-t border-[#ECEDE7] pt-4">
                    {f.researchPapers?.length > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F6F0] px-3 py-2 text-[10px] font-semibold text-[#59665E]">
                        <BookOpen size={13} className="text-[#B28D4F]" />
                        {f.researchPapers.length} {f.researchPapers.length === 1 ? "Publication" : "Publications"}
                      </span>
                    )}
                    {f.teachingVideo && (
                      <button onClick={() => setVideo(f.teachingVideo)} className="inline-flex items-center gap-2 rounded-full bg-[#17372D] px-4 py-2.5 text-[11px] font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#245442]">
                        <Play size={13} /> Watch demo
                      </button>
                    )}
                    {!f.researchPapers?.length && !f.teachingVideo && (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#987C4E]">Jayamukhi Institute</span>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        }
      </section>

      {video && <div className="fixed inset-0 z-[2000] grid place-items-center bg-black/85 p-5 backdrop-blur-sm" onClick={() => setVideo("")}><div className="w-full max-w-5xl border border-white/15 bg-[#10251E] p-3 shadow-2xl" onClick={e => e.stopPropagation()}><div className="mb-3 flex items-center justify-between px-2 text-sm font-semibold text-white"><span>Faculty teaching demonstration</span><button onClick={() => setVideo("")} className="px-3 py-1 text-white/75 hover:text-white">Close ✕</button></div>{/\.(mp4|webm|ogg)(\?.*)?$/i.test(video) ? <video controls autoPlay className="max-h-[75vh] w-full bg-black" src={video}/> : <iframe title="Faculty teaching demonstration" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="aspect-video w-full bg-black" src={videoUrl(video)}/>}</div></div>}
    </main>
  );
}
