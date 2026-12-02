"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { apiRequest } from "../../lib/api";
import { Award, Building2, GraduationCap } from "lucide-react";

export default function PlacementsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPlacements() {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/public/placements");
      setItems(result.items || []);
    } catch (err) {
      setError(err.message || "Unable to load placement stories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadPlacements(); }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F6F0] text-[#14231F]">
      <section className="relative isolate overflow-hidden bg-[#10251E] py-20 text-white sm:py-24 md:py-32">
        <motion.div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 h-[440px] w-[440px] rounded-full border border-[#D8BD8A]/35" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }}><span className="absolute left-1/2 top-[-5px] h-3 w-3 -translate-x-1/2 rounded-full bg-[#D8BD8A] shadow-[0_0_18px_5px_rgba(216,189,138,.6)]" /></motion.div>
        <motion.div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 h-[310px] w-[310px] rounded-full border border-dashed border-white/25" animate={{ rotate: -360, scale: [1, 1.05, 1] }} transition={{ rotate: { duration: 14, repeat: Infinity, ease: "linear" }, scale: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}><span className="absolute right-[18%] top-[18%] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_14px_4px_rgba(255,255,255,.4)]" /></motion.div>
        <div className="container-wide relative z-10">
          <p className="eyebrow text-[#D8BD8A]">JITS · Career pathways</p>
          <h1 className="mt-7 max-w-4xl text-4xl leading-tight tracking-tight sm:text-5xl md:text-7xl">
            Talent meets <i className="font-serif font-normal text-[#D8BD8A]">opportunity.</i>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/65">
            Student placement achievements published by the Training & Placement Cell.
          </p>
        </div>
      </section>

      <section className="container-wide py-12 sm:py-16">
        <div className="flex flex-wrap items-center gap-3">
          <Award className="text-[#987C4E]" />
          <h2 className="text-2xl sm:text-3xl">Student achievements</h2>
        </div>

        {loading ? (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading placement stories">
            {[1, 2, 3].map(value => <div key={value} className="h-[360px] animate-pulse border bg-white"><div className="h-56 bg-[#E6E9E2]" /><div className="space-y-3 p-6"><div className="h-3 w-1/2 bg-[#E6E9E2]" /><div className="h-5 w-3/4 bg-[#E6E9E2]" /><div className="h-3 w-1/3 bg-[#E6E9E2]" /></div></div>)}
          </div>
        ) : error ? (
          <div className="mt-9 border border-red-200 bg-white p-8 text-center">
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <button type="button" onClick={loadPlacements} className="mt-4 border border-[#17372D] px-4 py-2.5 text-xs font-bold text-[#17372D]">Try again</button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-9 border border-dashed bg-white p-8 text-center sm:p-12">
            <GraduationCap className="mx-auto text-[#987C4E]" />
            <h3 className="mt-4 text-xl">Placement stories coming soon</h3>
            <p className="mt-2 text-sm leading-6 text-[#68746D]">
              Verified student placements published by the administration will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(placement => {
              const packageValue = Number(placement.packageLpa);
              return (
                <article key={placement._id} className="overflow-hidden border border-[#E4E6DE] bg-white shadow-[0_12px_32px_rgba(20,35,31,0.05)]">
                  <div className="h-56 bg-[#E6E9E2] sm:h-64">
                    {placement.photo ? (
                      <img src={placement.photo} alt={"Placement profile of " + placement.studentName} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center"><GraduationCap size={64} className="text-[#9BA69D]" /></div>
                    )}
                  </div>
                  <div className="p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="eyebrow text-[#987C4E]">{placement.batch} · {placement.department}</span>
                      <Building2 size={18} className="shrink-0 text-[#987C4E]" />
                    </div>
                    <h3 className="mt-4 break-words text-xl font-semibold">{placement.studentName}</h3>
                    <p className="mt-1 break-words text-sm text-[#68746D]">{placement.company}</p>
                    <p className="mt-6 text-3xl font-semibold text-[#17372D]">
                      {Number.isFinite(packageValue) && packageValue > 0 ? packageValue.toFixed(2) : "—"}
                      <span className="ml-1 text-sm font-normal">LPA</span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
