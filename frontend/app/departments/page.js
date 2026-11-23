"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import SectionHeading from "../../components/SectionHeading";
import { apiRequest } from "../../lib/api";

const fallback = [
  { _id:"cse", name:"Computer Science & Engineering", shortName:"CSE", description:"Explore computing, software engineering, data and intelligent systems." },
  { _id:"aiml", name:"CSE – Artificial Intelligence & Machine Learning", shortName:"CSE (AI & ML)", description:"Study intelligent systems, machine learning and responsible AI." },
  { _id:"ds", name:"CSE – Data Science", shortName:"CSE (DS)", description:"Turn data into insight through statistics, computing and analytics." },
  { _id:"ece", name:"Electronics & Communication Engineering", shortName:"ECE", description:"Explore electronics, communication networks and embedded systems." },
  { _id:"eee", name:"Electrical & Electronics Engineering", shortName:"EEE", description:"Learn about electrical systems, energy and automation." },
  { _id:"me", name:"Mechanical Engineering", shortName:"ME", description:"Explore design, manufacturing and mechanical systems." },
  { _id:"ce", name:"Civil Engineering", shortName:"CE", description:"Shape infrastructure through engineering design and construction." }
];

export default function DepartmentsPage() {
  const [items, setItems] = useState(fallback);
  useEffect(() => { apiRequest("/public/departments").then(d => { if (d.items?.length) setItems(d.items); }).catch(() => {}); }, []);
  return <main className="container-wide min-h-screen pt-36 pb-24"><SectionHeading eyebrow="Academics at JITS" title="Find your field of possibility." description="Explore academic departments and discover the subjects, skills and opportunities within each discipline."/><div className="mt-16 grid gap-x-10 md:grid-cols-2">{items.map((item,i)=><article key={item._id} className="border-t border-[#C9CEC5] py-8"><div className="flex justify-between"><span className="eyebrow text-[#8A7047]">DEPARTMENT / 0{i+1}</span><span className="text-xs text-muted">{item.shortName}</span></div><h2 className="mt-8 text-2xl tracking-tight md:text-3xl">{item.name}</h2><p className="mt-4 text-sm leading-7 text-muted">{item.description}</p><Link href="/admissions" className="mt-7 inline-block border-b border-ink pb-2 text-xs font-bold uppercase tracking-widest">Enquire about programme ↗</Link></article>)}</div></main>;
}
