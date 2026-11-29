"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { apiRequest } from "../../lib/api";

const fallback = [
  { _id:"cse", slug:"cse", name:"Computer Science & Engineering", shortName:"CSE", description:"Explore computing, scalable software engineering, big data and intelligent systems." },
  { _id:"aiml", slug:"aiml", name:"CSE – Artificial Intelligence & Machine Learning", shortName:"CSE (AI & ML)", description:"Study intelligent systems, neural networks, machine learning and responsible AI." },
  { _id:"ds", slug:"ds", name:"CSE – Data Science", shortName:"CSE (DS)", description:"Turn data into insight through statistics, predictive modeling and analytics." },
  { _id:"ece", slug:"ece", name:"Electronics & Communication Engineering", shortName:"ECE", description:"Explore microelectronics, VLSI systems, wireless networks and embedded IoT." },
  { _id:"eee", slug:"eee", name:"Electrical & Electronics Engineering", shortName:"EEE", description:"Master electrical systems, renewable green energy, smart grids and electric mobility." },
  { _id:"me", slug:"me", name:"Mechanical Engineering", shortName:"ME", description:"Explore precision design, robotics, CNC manufacturing, and thermal dynamics." },
  { _id:"ce", slug:"ce", name:"Civil Engineering", shortName:"CE", description:"Shape sustainable infrastructure through structural analysis, GIS surveying and construction." }
];

const rise = { hidden: { opacity:  0, y: 34 }, visible: { opacity: 1, y: 0 } };

export default function DepartmentsPage() {
  const [items, setItems] = useState(fallback);
  useEffect(() => {
    apiRequest("/departments").then(d => { if (d.items?.length) setItems(d.items); }).catch(() => {});
  }, []);

  return (
    <main className="overflow-hidden bg-[#F7F6F0]">
      <section className="relative isolate overflow-hidden bg-[#14231F] py-24 text-white md:py-32">
        <div className="absolute -right-28 -top-32 h-[520px] w-[520px] rounded-full border border-[#D8BD8A]/20" />
        <div className="absolute -right-12 -top-16 h-[360px] w-[360px] rounded-full border border-[#D8BD8A]/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(199,166,106,.18),transparent_48%)]" />
        <div className="container-wide relative z-10">
          <motion.div initial="hidden" animate="visible" variants={rise} transition={{ duration: .75, ease: "easeOut" }}>
            <div className="mb-8 inline-flex items-center gap-3 text-[#D8BD8A]"><Sparkles size={15}/><span className="eyebrow">Academics at JITS</span></div>
            <h1 className="max-w-4xl text-5xl leading-[.98] tracking-[-.065em] md:text-7xl lg:text-[6.5rem]">Find your field<br/><span className="font-serif italic font-normal text-[#D8BD8A]">of possibility.</span></h1>
            <div className="mt-10 flex flex-col justify-between gap-8 border-t border-white/20 pt-7 md:flex-row md:items-end">
              <p className="max-w-xl text-sm leading-7 text-white/65 md:text-base">Explore academic departments and discover the subjects, skills, laboratory experiences and opportunities that can shape your next chapter.</p>
              <div className="flex items-center gap-3 text-xs uppercase tracking-[.18em] text-[#D8BD8A]"><BookOpen size={17}/> {String(items.length).padStart(2,"0")} academic pathways</div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container-wide py-16 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div><p className="eyebrow text-[#987C4E]">Explore your options</p><h2 className="mt-3 text-3xl tracking-tight md:text-4xl">Where will curiosity take you?</h2></div>
          <p className="max-w-sm text-sm leading-6 text-muted">Choose a discipline to learn more about its focus, opportunities and academic journey.</p>
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once:true, amount:.12 }} transition={{ staggerChildren:.09 }} className="grid gap-5 md:grid-cols-2">
          {items.map((item, i) => {
            const deptSlug = item.slug || item._id;
            return (
              <motion.article key={item._id || item.slug || i} variants={rise} transition={{ duration:.55, ease:"easeOut" }} whileHover={{ y:-7 }} className="group relative flex min-h-[290px] flex-col justify-between overflow-hidden border border-[#D9DCD2] bg-white p-7 shadow-[0_10px_35px_rgba(20,35,31,.035)] transition-shadow duration-300 hover:shadow-[0_22px_55px_rgba(20,35,31,.12)] md:p-9">
                <div className="absolute right-0 top-0 h-32 w-32 translate-x-12 -translate-y-12 rounded-full bg-[#F4EBD8] transition-transform duration-500 group-hover:scale-[2.8]" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow text-[#987C4E]">DEPARTMENT / {String(i+1).padStart(2,"0")}</span>
                    <span className="rounded-full bg-[#E8EEE8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#244638]">{item.shortName}</span>
                  </div>
                  <h3 className="mt-10 max-w-xl text-2xl leading-tight tracking-[-.035em] text-[#14231F] md:text-[2rem]">{item.name}</h3>
                  <p className="mt-4 max-w-lg text-sm leading-7 text-[#68746D]">{item.description}</p>
                </div>
                <div className="relative z-10 mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E7E0] pt-5">
                  <Link href={`/departments/${deptSlug}`} className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.12em] text-[#244638] transition-colors hover:text-[#987C4E]">Explore department <ArrowRight size={14}/></Link>
                  <Link href="/admissions" className="inline-flex items-center gap-1 text-xs text-[#68746D] hover:text-[#14231F]">Enquire <ArrowUpRight size={13}/></Link>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </section>
      <section className="bg-[#E9E8DF] py-16 md:py-20"><div className="container-wide flex flex-col justify-between gap-7 md:flex-row md:items-center"><div><p className="eyebrow text-[#987C4E]">Your next step</p><h2 className="mt-3 max-w-2xl text-3xl tracking-tight md:text-4xl">A future starts with a question.</h2></div><Link href="/admissions" className="inline-flex items-center gap-3 bg-[#C7A66A] px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#14231F] transition-transform hover:-translate-y-1">Explore admissions <ArrowUpRight size={16}/></Link></div></section>
    </main>
  );
}
