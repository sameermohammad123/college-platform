"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import SectionHeading from "../../components/SectionHeading";
import { apiRequest } from "../../lib/api";

const fallback = [
  { _id:"cse", slug:"cse", name:"Computer Science & Engineering", shortName:"CSE", description:"Explore computing, scalable software engineering, big data and intelligent systems." },
  { _id:"aiml", slug:"aiml", name:"CSE – Artificial Intelligence & Machine Learning", shortName:"CSE (AI & ML)", description:"Study intelligent systems, neural networks, machine learning and responsible AI." },
  { _id:"ds", slug:"cse", name:"CSE – Data Science", shortName:"CSE (DS)", description:"Turn data into insight through statistics, predictive modeling and analytics." },
  { _id:"ece", slug:"ece", name:"Electronics & Communication Engineering", shortName:"ECE", description:"Explore microelectronics, VLSI systems, wireless networks and embedded IoT." },
  { _id:"eee", slug:"eee", name:"Electrical & Electronics Engineering", shortName:"EEE", description:"Master electrical systems, renewable green energy, smart grids and electric mobility." },
  { _id:"me", slug:"me", name:"Mechanical Engineering", shortName:"ME", description:"Explore precision design, robotics, CNC manufacturing, and thermal dynamics." },
  { _id:"ce", slug:"ce", name:"Civil Engineering", shortName:"CE", description:"Shape sustainable infrastructure through structural analysis, GIS surveying and construction." }
];

export default function DepartmentsPage() {
  const [items, setItems] = useState(fallback);

  useEffect(() => { 
    apiRequest("/departments")
      .then(d => { 
        if (d.items?.length) setItems(d.items); 
      })
      .catch(() => {}); 
  }, []);

  return (
    <main className="container-wide min-h-screen pt-32 pb-24">
      <SectionHeading 
        eyebrow="Academics at JITS" 
        title="Find your field of possibility." 
        description="Explore academic departments and discover the subjects, skills, laboratory infrastructure and career pathways within each discipline."
      />

      <div className="mt-16 grid gap-8 md:grid-cols-2">
        {items.map((item, i) => {
          const deptSlug = item.slug || item._id;
          return (
            <article 
              key={item._id} 
              className="rounded-2xl bg-white p-8 border border-[#14231F]/10 shadow-soft hover:border-[#C7A66A]/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center">
                  <span className="eyebrow text-[#8A7047]">DEPARTMENT / 0{i+1}</span>
                  <span className="px-2.5 py-1 rounded bg-[#DCE8DF] text-[#183D32] text-[11px] font-bold tracking-wider uppercase">
                    {item.shortName}
                  </span>
                </div>
                <h2 className="mt-6 text-2xl tracking-tight md:text-3xl font-bold text-ink">
                  {item.name}
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {item.description}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#14231F]/10 flex flex-wrap items-center justify-between gap-4">
                <Link 
                  href={`/departments/${deptSlug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#183D32] hover:text-[#8A7047] transition-colors"
                >
                  Explore Department Overview <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link 
                  href="/admissions" 
                  className="text-xs text-muted hover:text-ink font-medium"
                >
                  Enquire Admission ↗
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
