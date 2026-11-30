"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { apiRequest, getApiUrl } from "../../lib/api";
import { Play, Search, UserRound, GraduationCap, BookOpen, ArrowUpRight } from "lucide-react";

function resolvePhoto(photo) {
  if (!photo || typeof photo !== "string") return "";
  if (/^https?:\/\//i.test(photo)) return photo;
  if (photo.startsWith("/uploads/")) return getApiUrl().replace(/\/api\/?$/, "") + photo;
  return "";
}

export default function FacultyPage() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [video, setVideo] = useState("");

  useEffect(() => {
    apiRequest("/public/faculty").then(r => setItems(r.items || [])).catch(() => setItems([]));
  }, []);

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
        <div className="absolute -right-24 -top-36 h-[440px] w-[440px] rounded-full border border-[#D8BD8A]/20" />
        <div className="absolute -right-8 -top-20 h-[310px] w-[310px] rounded-full border border-dashed border-white/15" />
        <div className="container-wide relative">
          <p className="eyebrow text-[#D8BD8A]">JITS · Academic community</p>
          <h1 className="mt-7 max-w-4xl text-5xl tracking-[-0.05em] md:text-7xl">People who <i className="font-serif font-normal text-[#D8BD8A]">inspire.</i></h1>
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

        {filtered.length === 0 ? <div className="mt-12 border border-dashed border-[#D6D9D0] bg-white p-14 text-center"><UserRound className="mx-auto text-[#987C4E]"/><h2 className="mt-4 text-xl font-semibold">Faculty profiles will appear here</h2><p className="mt-2 text-sm text-[#68746D]">Approved and active faculty profiles are published by the administration.</p></div> :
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
                  whileHover={{ y: -10, rotateX: 2, rotateY: -2, scale: 1.015 }}
                  style={{ transformPerspective: 1200, transformStyle: "preserve-3d" }}
                  className="group relative overflow-hidden rounded-[22px] border border-[#E2E4DC] bg-white shadow-[0_12px_30px_rgba(20,35,31,0.08)] transition-all duration-500 hover:border-[#C7A66A]/70 hover:shadow-[0_30px_65px_rgba(20,35,31,0.18)]"
                >
                  <div className="relative h-[250px] overflow-hidden bg-gradient-to-br from-[#E7E9E2] to-[#D6DCD3]">
                    {photo ? (
                      <img src={photo} alt={f.name} loading="lazy" className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="grid h-full place-items-center">
                        <div className="grid h-24 w-24 place-items-center rounded-full border border-[#B9C2B7] bg-white/60 text-[#7C8B7F]">
                          <UserRound size={46} strokeWidth={1.2} />
                        </div>
                        <span className="absolute bottom-4 text-[10px] font-bold uppercase tracking-[0.18em] text-[#738076]">Profile photograph pending</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10251E]/65 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 max-w-[75%] truncate rounded-full border border-white/35 bg-[#10251E]/70 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">{f.department}</span>
                    {f.teachingVideo && (
                      <button onClick={() => setVideo(f.teachingVideo)} className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#17372D] shadow-lg transition hover:bg-[#D8BD8A]">
                        <Play size={13} /> Watch demo
                      </button>
                    )}
                  </div>

                  <div className="p-6">
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#987C4E]">{f.designation || "Faculty member"}</p>
                    <h2 className="mt-2 truncate text-[21px] font-semibold tracking-[-0.035em] text-[#14231F]">{f.name}</h2>
                    <p className="mt-1.5 text-xs font-medium text-[#657168]">
                      {[f.qualification, f.experience ? f.experience + " years experience" : ""].filter(Boolean).join(" · ")}
                    </p>

                    {f.specialization?.length > 0 && (
                      <div className="mt-4 flex min-h-7 flex-wrap gap-1.5">
                        {f.specialization.slice(0, 3).map(tag => (
                          <span key={tag} className="rounded-full border border-[#E4E5DD] bg-[#F7F6F0] px-2.5 py-1 text-[10px] font-medium text-[#43534A]">{tag}</span>
                        ))}
                        {f.specialization.length > 3 && <span className="rounded-full bg-[#F0EBDD] px-2.5 py-1 text-[10px] text-[#80643A]">+{f.specialization.length - 3}</span>}
                      </div>
                    )}

                    {f.researchPapers?.length > 0 && (
                      <div className="mt-4 flex items-center gap-2 border-t border-[#ECEDE7] pt-3 text-[11px] text-[#59665E]">
                        <BookOpen size={14} className="shrink-0 text-[#B28D4F]" />
                        {(() => {
                          const paper = f.researchPapers[0];
                          const title = paper.includes("|") ? paper.split("|")[0].trim() : paper;
                          const url = paper.includes("|") ? paper.split("|").slice(1).join("|").trim() : "";
                          return url && /^https?:\/\//i.test(url)
                            ? <a href={url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate underline decoration-[#C7A66A] underline-offset-4 hover:text-[#987C4E]">{title}</a>
                            : <span className="min-w-0 flex-1 truncate">{title}</span>;
                        })()}
                        {f.researchPapers.length > 1 && <span className="shrink-0 text-[10px] text-[#987C4E]">+{f.researchPapers.length - 1} papers</span>}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-[#ECEDE7] pt-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#987C4E]">
                      <span>Jayamukhi Institute</span>
                      <ArrowUpRight size={15} />
                    </div>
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
