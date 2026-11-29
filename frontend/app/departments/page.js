"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, BookOpen, GraduationCap, Sparkles } from "lucide-react";

const groups = [
  {
    code: "01",
    short: "B.TECH",
    name: "Bachelor of Technology",
    intro: "Build the knowledge, practical skills and confidence to shape tomorrow through engineering.",
    type: "Engineering & technology",
    courses: [
      "Computer Science & Engineering (CSE)",
      "CSE – Artificial Intelligence & Machine Learning",
      "CSE – Data Science",
      "Electronics & Communication Engineering (ECE)",
      "Electrical & Electronics Engineering (EEE)",
      "Mechanical Engineering",
      "Civil Engineering",
      "M.Tech",
      "MBA"
    ]
  },
  {
    code: "02",
    short: "JCPN",
    name: "JCPN",
    intro: "Discover the academic pathways and learning facilities offered by JCPN.",
    type: "College & academics",
    courses: ["Academic programmes", "Department facilities", "Practical learning"]
  },
  {
    code: "03",
    short: "JIPS",
    name: "JIPS",
    intro: "Explore the academic environment, programmes and facilities at JIPS.",
    type: "College & academics",
    courses: ["Academic programmes", "Department facilities", "Practical learning"]
  }
];

export default function DepartmentsPage() {
  const [expanded, setExpanded] = useState("01");

  return (
    <main className="overflow-hidden bg-[#F7F6F0]">
      <section className="relative isolate overflow-hidden bg-[#10251E] py-24 text-white md:py-32">
        <div className="pointer-events-none absolute -right-36 -top-64 h-[620px] w-[620px] rounded-full border border-[#D8BD8A]/20" />
        <div className="pointer-events-none absolute -right-12 -top-40 h-[370px] w-[370px] rounded-full border border-[#D8BD8A]/15" />
        <motion.div className="pointer-events-none absolute right-[18%] top-[27%] h-2.5 w-2.5 rounded-full bg-[#D8BD8A]" animate={{ y: [0, -14, 0], opacity: [.45, 1, .45] }} transition={{ duration: 4, repeat: Infinity }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_35%,rgba(199,166,106,.2),transparent_48%)]" />
        <div className="container-wide relative z-10">
          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }} className="eyebrow text-[#D8BD8A]">JITS · Colleges & academics</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 42, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} className="mt-8 max-w-5xl text-5xl leading-[.98] tracking-[-.055em] md:text-7xl lg:text-[6.2rem]">
            Find your direction.<br /><span className="font-serif italic font-normal text-[#D8BD8A]">Make it matter.</span>
          </motion.h1>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .55, duration: .8 }} className="mt-10 flex flex-col justify-between gap-6 border-t border-white/20 pt-6 md:flex-row md:items-end">
            <p className="max-w-xl text-sm leading-7 text-white/65 md:text-base">Three college pathways. Different opportunities. Explore the programmes and choose where your next chapter begins.</p>
            <a href="#college-groups" className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em] text-[#D8BD8A]">Explore colleges <ArrowDownRight size={17} /></a>
          </motion.div>
        </div>
      </section>

      <section id="college-groups" className="container-wide py-20 md:py-28">
        <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-[#987C4E]">Explore your options</p>
            <h2 className="mt-4 max-w-2xl text-4xl leading-tight tracking-[-.045em] text-[#172720] md:text-5xl">One institution.<br /><span className="font-serif italic text-[#987C4E]">Three pathways.</span></h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-[#68746D]">Select a college block to explore its academic areas. Programme details can be expanded as official information is confirmed.</p>
        </div>

        <div className="border-y border-[#C9CEC5]">
          {groups.map((g, i) => {
            const isOpen = expanded === g.code;
            return (
              <motion.article key={g.code} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .65, delay: i * .1 }} className="border-b border-[#C9CEC5] last:border-b-0">
                <div className="grid gap-7 py-9 md:grid-cols-[100px_1fr_1fr_auto] md:items-center md:gap-10 md:py-12">
                  <span className="font-serif text-4xl italic text-[#B2945E]">{g.code}</span>
                  <div>
                    <p className="eyebrow text-[#987C4E]">{g.short} · {g.type}</p>
                    <h3 className="mt-3 text-3xl tracking-[-.04em] text-[#172720] md:text-4xl">{g.name}</h3>
                  </div>
                  <p className="max-w-md text-sm leading-7 text-[#68746D]">{g.intro}</p>
                  <button type="button" onClick={() => setExpanded(isOpen ? "" : g.code)} aria-expanded={isOpen} className="inline-flex min-w-[180px] items-center justify-center gap-3 border border-[#A88A57] px-5 py-4 text-xs font-bold uppercase tracking-[.12em] text-[#244638] transition-colors hover:bg-[#17372D] hover:text-white">
                    {isOpen ? "Close programmes" : "Explore programmes"}
                    <ArrowUpRight size={16} className={isOpen ? "rotate-45 transition-transform" : "transition-transform"} />
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .4, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                      <div className="mb-9 grid gap-7 border-t border-[#D9DCD2] bg-[#F0EFE7] p-6 md:grid-cols-[.7fr_1.3fr] md:p-9">
                        <div>
                          <div className="flex items-center gap-2 text-[#987C4E]"><Sparkles size={16} /><span className="eyebrow">Academic pathways</span></div>
                          <p className="mt-4 max-w-xs text-sm leading-7 text-[#68746D]">Explore the academic areas listed for {g.short}. Contact admissions for confirmed eligibility, intake and programme details.</p>
                          <Link href="/admissions" className="mt-6 inline-flex items-center gap-2 bg-[#C7A66A] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#14231F] transition hover:bg-[#D8BD8A]">Admissions enquiry <ArrowUpRight size={15} /></Link>
                        </div>
                        <div className="grid gap-x-8 sm:grid-cols-2">
                          {g.courses.map((course, index) => (
                            <div key={course} className="flex items-start gap-3 border-b border-[#D4D6CD] py-4 text-sm text-[#263A31]">
                              <span className="mt-0.5 font-serif italic text-[#A88A57]">{String(index + 1).padStart(2, "0")}</span>
                              <span>{course}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="bg-[#17372D] py-16 text-white md:py-20">
        <div className="container-wide flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div><p className="eyebrow text-[#D8BD8A]">Your next chapter starts here</p><h2 className="mt-3 max-w-2xl text-3xl tracking-tight md:text-4xl">Have questions about a programme?</h2><p className="mt-3 max-w-xl text-sm leading-7 text-white/65">Reach out to admissions for official programme, eligibility and application information.</p></div>
          <Link href="/admissions" className="inline-flex shrink-0 items-center justify-center gap-3 bg-[#C7A66A] px-7 py-4 text-xs font-bold uppercase tracking-widest text-[#14231F] transition hover:bg-[#D8BD8A]">Contact admissions <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
