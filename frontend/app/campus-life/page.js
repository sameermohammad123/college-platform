"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../lib/api";
import { motion } from "framer-motion";
import { BookOpen, FlaskConical, MapPin, Play, SlidersHorizontal } from "lucide-react";

const groups = [
  { name: "Library", code: "LIBRARY", description: "Reading, reference and digital learning spaces." },
  { name: "Ground & Sports", code: "SPORTS", description: "Outdoor recreation and sports facilities." },
  { name: "Laboratories", code: "LAB", description: "Explore practical learning spaces by engineering department." }
];

export default function CampusLifePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("All");
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  const loadFacilities = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/public/facilities");
      setItems(result.items || []);
    } catch (err) {
      setError(err.message || "Unable to load campus facilities.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadFacilities(); }, [loadFacilities]);

  const departments = useMemo(() => [
    "All departments",
    ...new Set(items.filter(item => /lab/i.test(item.category || "") || /lab/i.test(item.name || "")).map(item => item.department).filter(Boolean).sort())
  ], [items]);

  const visible = items.filter(item => {
    const category = String(item.category || "").toLowerCase();
    const name = String(item.name || "").toLowerCase();
    const matchesArea = selected === "All" ||
      (selected === "LAB" && (category.includes("lab") || name.includes("lab"))) ||
      (selected === "LIBRARY" && (category.includes("library") || name.includes("library"))) ||
      (selected === "SPORTS" && (category.includes("sport") || category.includes("ground") || name.includes("ground") || name.includes("sport")));
    const matchesDepartment = selected !== "LAB" || selectedDepartment === "All" || item.department === selectedDepartment;
    return matchesArea && matchesDepartment;
  });

  function chooseArea(code) {
    setSelected(code);
    setSelectedDepartment("All");
  }

  return (
    <main className="min-h-screen bg-[#F7F6F0] text-[#14231F]">
      <section className="relative isolate overflow-hidden bg-[#10251E] py-24 text-white md:py-32">
        <motion.div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-36 h-[440px] w-[440px] rounded-full border border-[#D8BD8A]/35" animate={{ rotate: 360 }} transition={{ duration: 9, repeat: Infinity, ease: "linear" }}><span className="absolute left-1/2 top-[-5px] h-3 w-3 -translate-x-1/2 rounded-full bg-[#D8BD8A] shadow-[0_0_18px_5px_rgba(216,189,138,.7)]" /></motion.div>
        <motion.div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-20 h-[310px] w-[310px] rounded-full border border-dashed border-white/30" animate={{ rotate: -360, scale: [1, 1.06, 1] }} transition={{ rotate: { duration: 7, repeat: Infinity, ease: "linear" }, scale: { duration: 3.5, repeat: Infinity, ease: "easeInOut" } }}><span className="absolute right-[18%] top-[18%] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_14px_4px_rgba(255,255,255,.55)]" /></motion.div>
        <div className="container-wide relative z-10">
          <p className="eyebrow text-[#D8BD8A]">JITS · Campus experience</p>
          <h1 className="mt-7 max-w-4xl text-4xl leading-tight sm:text-5xl md:text-7xl">Explore the spaces <i className="font-serif font-normal text-[#D8BD8A]">that shape you.</i></h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/65">Choose a campus area to discover facilities and browse department-specific laboratories.</p>
        </div>
      </section>

      <section className="container-wide py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {groups.map((group, index) => (
            <button key={group.code} onClick={() => chooseArea(group.code)} aria-pressed={selected === group.code} className={`border bg-white p-7 text-left transition hover:-translate-y-1 hover:border-[#987C4E] ${selected === group.code ? "border-[#987C4E] ring-1 ring-[#987C4E]" : ""}`}>
              <span className="text-[#987C4E]">{index === 0 ? <BookOpen/> : index === 1 ? <MapPin/> : <FlaskConical/>}</span>
              <h2 className="mt-8 text-2xl">{group.name}</h2>
              <p className="mt-2 text-sm leading-6 text-[#68746D]">{group.description}</p>
            </button>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow text-[#987C4E]">Discover campus</p><h2 className="mt-2 text-3xl">Facilities & labs</h2></div>
          <div className="flex flex-wrap items-center gap-3">
            {selected === "LAB" && departments.length > 1 && (
              <label className="flex items-center gap-2 border bg-white px-3 py-2 text-xs text-[#526158]">
                <SlidersHorizontal size={14}/>
                <span className="sr-only">Filter laboratories by department</span>
                <select value={selectedDepartment} onChange={event => setSelectedDepartment(event.target.value === "All departments" ? "All" : event.target.value)} className="max-w-[190px] bg-transparent py-1 outline-none">
                  {departments.map(department => <option key={department} value={department === "All departments" ? "All" : department}>{department}</option>)}
                </select>
              </label>
            )}
            <button onClick={() => { setSelected("All"); setSelectedDepartment("All"); }} className="border bg-white px-4 py-2 text-xs">Show all areas</button>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading facilities">
            {[1, 2, 3].map(value => <div key={value} className="h-72 animate-pulse border bg-white"><div className="h-52 bg-[#E6E9E2]" /><div className="space-y-3 p-6"><div className="h-4 w-2/3 bg-[#E6E9E2]" /><div className="h-3 w-full bg-[#E6E9E2]" /></div></div>)}
          </div>
        ) : error ? (
          <div className="mt-8 border border-red-200 bg-white p-8 text-center">
            <p role="alert" className="text-sm text-red-700">{error}</p>
            <button type="button" onClick={loadFacilities} className="mt-4 border border-[#17372D] px-4 py-2.5 text-xs font-bold text-[#17372D]">Try again</button>
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-8 border border-dashed bg-white p-8 text-center sm:p-12">
            <h3 className="text-xl">Facility details will appear here</h3>
            <p className="mt-2 text-sm leading-6 text-[#68746D]">The administration can publish library, sports and department-specific lab records in the college content manager.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map(facility => (
              <article key={facility._id} className="overflow-hidden border bg-white">
                <div className="h-52 bg-[#E6E9E2]">{facility.images?.[0] && <img src={facility.images[0]} alt={facility.name} className="h-full w-full object-cover"/>}</div>
                <div className="p-6">
                  <p className="eyebrow text-[#987C4E]">{facility.collegeCode} · {facility.category}</p>
                  <h3 className="mt-3 text-xl">{facility.name}</h3>
                  {facility.department && <p className="mt-1 text-xs font-semibold text-[#987C4E]">{facility.department}</p>}
                  <p className="mt-3 text-sm leading-6 text-[#68746D]">{facility.description}</p>
                  {facility.videoUrl && <a href={facility.videoUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs font-bold"><Play size={14}/> View facility demo</a>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
